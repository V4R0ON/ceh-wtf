import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import {
  generateSessionToken,
  hashSha256,
  verifyCsrfToken,
} from "@/lib/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const stateCookie = req.cookies.get("viagra_oauth_state")?.value;

  if (!code || !verifyCsrfToken(state, stateCookie)) {
    return NextResponse.redirect(`${origin}/?login=error_state`);
  }

  try {
    let accountIdentifier = "";
    let displayName = "";
    let dbProvider: "discord" | "gmail" = "discord";

    if (provider === "discord") {
      dbProvider = "discord";
      const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID || "",
          client_secret: process.env.DISCORD_CLIENT_SECRET || "",
          grant_type: "authorization_code",
          code,
          redirect_uri: `${origin}/api/auth/callback/discord`,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        return NextResponse.redirect(`${origin}/?login=error_token`);
      }

      const userRes = await fetch("https://discord.com/api/users/@me", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const user = await userRes.json();
      accountIdentifier = user.email || `${user.username}#${user.id}`;
      displayName = user.global_name || user.username || "Discord User";
    } else if (provider === "google") {
      dbProvider = "gmail";
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID || "",
          client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
          grant_type: "authorization_code",
          code,
          redirect_uri: `${origin}/api/auth/callback/google`,
        }),
      });
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        return NextResponse.redirect(`${origin}/?login=error_token`);
      }

      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const user = await userRes.json();
      accountIdentifier = user.email || user.id;
      displayName = user.name || user.email || "Google User";
    } else {
      return NextResponse.redirect(`${origin}/?login=error_provider`);
    }

    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";
    const userAgent = (req.headers.get("user-agent") || "Unknown").slice(0, 500);
    const deviceFingerprint = hashSha256(`${ip}|${userAgent}`);
    const rawSessionToken = generateSessionToken();
    const sessionHash = hashSha256(rawSessionToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    try {
      await ensureAuthTables();
      const pool = getDbPool();
      await pool.execute(
        `INSERT INTO users (provider, account_identifier, display_name)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), last_login = CURRENT_TIMESTAMP`,
        [dbProvider, accountIdentifier, displayName]
      );

      const [rows] = await pool.execute(
        `SELECT id FROM users WHERE provider = ? AND account_identifier = ? LIMIT 1`,
        [dbProvider, accountIdentifier]
      );
      const userId = (rows as { id: number }[])[0]?.id;

      if (userId) {
        await pool.execute(
          `INSERT INTO login_sessions
            (user_id, session_token_hash, ip_address, user_agent, device_fingerprint, network_info, expires_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [userId, sessionHash, ip, userAgent, deviceFingerprint, "OAuth2", expiresAt]
        );
      }
    } catch (dbErr) {
      console.error("OAuth DB log error:", dbErr);
    }

    const res = NextResponse.redirect(`${origin}/?login=success`);
    res.cookies.delete("viagra_oauth_state");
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
    return NextResponse.redirect(`${origin}/?login=error_server`);
  }
}
