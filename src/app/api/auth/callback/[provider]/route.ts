import { NextRequest, NextResponse } from "next/server";
import { cleanupExpiredSessions, ensureAuthTables, getDbPool } from "@/lib/db";
import {
  checkRateLimit,
  generateSessionToken,
  getAppOrigin,
  getClientIp,
  hashSha256,
  logSecurityEvent,
  verifyCsrfToken,
} from "@/lib/security";

function cleanRedirect(origin: string, query?: string) {
  const res = NextResponse.redirect(`${origin}/${query || ""}`);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.delete("viagra_oauth_state");
  res.cookies.delete("viagra_oauth_pkce");
  return res;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = getAppOrigin(req);
  const ip = getClientIp(req);

  if (!checkRateLimit(`oauth_cb:${ip}`, 20, 60_000)) {
    logSecurityEvent("oauth_rate_limited", { provider, ip });
    return cleanRedirect(origin);
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const stateCookie = req.cookies.get("viagra_oauth_state")?.value;
  const pkceVerifier = req.cookies.get("viagra_oauth_pkce")?.value;

  if (!code || !pkceVerifier || !verifyCsrfToken(state, stateCookie)) {
    logSecurityEvent("oauth_state_invalid", { provider, ip });
    return cleanRedirect(origin);
  }

  try {
    let providerUserId = "";
    let accountIdentifier = "";
    let displayName = "";
    let avatarUrl = "";
    let dbProvider: "discord" | "gmail" = "discord";

    if (provider === "discord") {
      const clientId = process.env.DISCORD_CLIENT_ID;
      const clientSecret = process.env.DISCORD_CLIENT_SECRET;
      if (!clientId || !clientSecret) {
        return cleanRedirect(origin);
      }

      dbProvider = "discord";
      const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "authorization_code",
          code,
          redirect_uri: `${origin}/api/auth/callback/discord`,
          code_verifier: pkceVerifier,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData?.access_token) {
        logSecurityEvent("oauth_token_exchange_failed", { provider: "discord", ip });
        return cleanRedirect(origin);
      }

      const userRes = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const user = await userRes.json();
      if (!userRes.ok || !user?.id || !/^\d{15,22}$/.test(String(user.id))) {
        logSecurityEvent("oauth_userinfo_invalid", { provider: "discord", ip });
        return cleanRedirect(origin);
      }

      providerUserId = String(user.id);
      const verifiedEmail =
        user.verified === true && typeof user.email === "string" && user.email.includes("@")
          ? user.email.toLowerCase()
          : "";
      accountIdentifier = verifiedEmail || `${String(user.username || "user").slice(0, 64)}#${providerUserId}`;
      displayName = String(user.global_name || user.username || "Discord User").slice(0, 120);
      const safeAvatar =
        typeof user.avatar === "string" && /^[a-zA-Z0-9_]{1,64}$/.test(user.avatar)
          ? `https://cdn.discordapp.com/avatars/${providerUserId}/${user.avatar}.png?size=128`
          : "";
      avatarUrl = safeAvatar;
    } else if (provider === "google") {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      if (!clientId || !clientSecret) {
        return cleanRedirect(origin);
      }

      dbProvider = "gmail";
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "authorization_code",
          code,
          redirect_uri: `${origin}/api/auth/callback/google`,
          code_verifier: pkceVerifier,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData?.access_token) {
        logSecurityEvent("oauth_token_exchange_failed", { provider: "google", ip });
        return cleanRedirect(origin);
      }

      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const user = await userRes.json();
      if (
        !userRes.ok ||
        !user?.id ||
        user.verified_email !== true ||
        typeof user.email !== "string" ||
        !user.email.includes("@")
      ) {
        logSecurityEvent("oauth_unverified_email", { provider: "google", ip });
        return cleanRedirect(origin);
      }

      providerUserId = String(user.id).slice(0, 128);
      accountIdentifier = user.email.toLowerCase().slice(0, 255);
      displayName = String(user.name || accountIdentifier.split("@")[0] || "Google User").slice(0, 120);
      avatarUrl =
        typeof user.picture === "string" && user.picture.startsWith("https://")
          ? user.picture.slice(0, 512)
          : "";
    } else {
      return cleanRedirect(origin);
    }

    const userAgent = (req.headers.get("user-agent") || "Unknown").slice(0, 500);
    const deviceFingerprint = hashSha256(`${ip}|${userAgent}`);
    const rawSessionToken = generateSessionToken();
    const sessionHash = hashSha256(rawSessionToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await ensureAuthTables();
    const pool = getDbPool();

    // Match by immutable provider_user_id first, then fallback to existing account_identifier
    let userId: number | undefined;
    const [byUid] = await pool.execute(
      `SELECT id FROM users WHERE provider = ? AND provider_user_id = ? LIMIT 1`,
      [dbProvider, providerUserId]
    );
    userId = (byUid as { id: number }[])[0]?.id;

    if (userId) {
      await pool.execute(
        `UPDATE users SET display_name = ?, avatar_url = ?, last_login = CURRENT_TIMESTAMP WHERE id = ?`,
        [displayName, avatarUrl, userId]
      );
    } else {
      await pool.execute(
        `INSERT INTO users (provider, account_identifier, provider_user_id, display_name, avatar_url)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           provider_user_id = COALESCE(provider_user_id, VALUES(provider_user_id)),
           display_name = VALUES(display_name),
           avatar_url = VALUES(avatar_url),
           last_login = CURRENT_TIMESTAMP`,
        [dbProvider, accountIdentifier, providerUserId, displayName, avatarUrl]
      );

      const [rows] = await pool.execute(
        `SELECT id FROM users WHERE provider = ? AND account_identifier = ? LIMIT 1`,
        [dbProvider, accountIdentifier]
      );
      userId = (rows as { id: number }[])[0]?.id;
    }

    if (!userId) {
      logSecurityEvent("oauth_user_persist_failed", { provider: dbProvider, ip });
      return cleanRedirect(origin);
    }

    await pool.execute(
      `INSERT INTO login_sessions
        (user_id, session_token_hash, ip_address, user_agent, device_fingerprint, network_info, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, sessionHash, ip, userAgent, deviceFingerprint, "OAuth2-PKCE", expiresAt]
    );

    cleanupExpiredSessions().catch(() => {});
    logSecurityEvent("oauth_login_success", { provider: dbProvider, userId, ip });

    const res = cleanRedirect(origin);
    res.cookies.set("viagra_session", rawSessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("OAuth callback error:", err);
    logSecurityEvent("oauth_callback_exception", { provider, ip });
    return cleanRedirect(origin);
  }
}
