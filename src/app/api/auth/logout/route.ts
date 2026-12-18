import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  getClientIp,
  hashSha256,
  logSecurityEvent,
  verifyCsrfRequest,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`logout:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  if (!verifyCsrfRequest(req, typeof body?.csrfToken === "string" ? body.csrfToken : null)) {
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const allDevices = body?.allDevices === true;
  const token = req.cookies.get("viagra_session")?.value;

  if (allDevices) {
    const user = await getSessionUser(req);
    if (user) {
      try {
        const pool = getDbPool();
        await pool.execute(`DELETE FROM login_sessions WHERE user_id = ?`, [user.id]);
        logSecurityEvent("auth_logout_all_devices", { userId: user.id, ip });
      } catch {
        // still clear cookies
      }
    }
  } else if (token && /^[a-f0-9]{64}$/.test(token)) {
    try {
      const sessionHash = hashSha256(token);
      const pool = getDbPool();
      await pool.execute(
        `DELETE FROM login_sessions WHERE session_token_hash = ?`,
        [sessionHash]
      );
      logSecurityEvent("auth_logout", { ip });
    } catch {
      // ignore DB errors on logout so cookie is still cleared
    }
  }

  const res = NextResponse.json(
    { ok: true, allDevices },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.delete("viagra_session");
  res.cookies.delete("viagra_csrf");
  return res;
}
