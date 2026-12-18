import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import {
  checkRateLimit,
  generateSessionToken,
  hashSha256,
  verifyCsrfToken,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "127.0.0.1";

    if (!checkRateLimit(`login:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const csrfHeader = req.headers.get("x-csrf-token");
    const csrfCookie = req.cookies.get("viagra_csrf")?.value;
    if (!verifyCsrfToken(csrfHeader, csrfCookie)) {
      return NextResponse.json(
        { error: "Invalid or expired CSRF token." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const provider = body?.provider;
    const identifier = String(body?.identifier || "").trim().slice(0, 180);
    const networkInfo = String(body?.networkInfo || "Unknown").trim().slice(0, 200);
    const screenInfo = String(body?.screenInfo || "Unknown").trim().slice(0, 100);

    if (provider !== "discord" && provider !== "gmail") {
      return NextResponse.json({ error: "Invalid provider." }, { status: 400 });
    }

    if (!identifier || identifier.length < 3) {
      return NextResponse.json(
        { error: "Please enter a valid account identifier." },
        { status: 400 }
      );
    }

    if (provider === "gmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      return NextResponse.json(
        { error: "Please enter a valid Gmail address." },
        { status: 400 }
      );
    }

    const userAgent = (req.headers.get("user-agent") || "Unknown").slice(0, 500);
    const deviceFingerprint = hashSha256(`${ip}|${userAgent}|${screenInfo}`);
    const rawSessionToken = generateSessionToken();
    const sessionHash = hashSha256(rawSessionToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await ensureAuthTables();
    const pool = getDbPool();

    await pool.execute(
      `INSERT INTO users (provider, account_identifier, display_name)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE last_login = CURRENT_TIMESTAMP`,
      [provider, identifier, identifier.split("@")[0]]
    );

    const [rows] = await pool.execute(
      `SELECT id FROM users WHERE provider = ? AND account_identifier = ? LIMIT 1`,
      [provider, identifier]
    );
    const userId = (rows as { id: number }[])[0]?.id;

    if (userId) {
      await pool.execute(
        `INSERT INTO login_sessions
          (user_id, session_token_hash, ip_address, user_agent, device_fingerprint, network_info, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, sessionHash, ip, userAgent, deviceFingerprint, networkInfo, expiresAt]
      );
    }

    const res = NextResponse.json({
      ok: true,
      user: {
        provider,
        identifier,
      },
    });

    res.cookies.set("viagra_session", rawSessionToken, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Authentication service unavailable." },
      { status: 500 }
    );
  }
}
