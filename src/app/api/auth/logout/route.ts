import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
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

  if (!verifyCsrfRequest(req)) {
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const token = req.cookies.get("viagra_session")?.value;
  if (token && /^[a-f0-9]{64}$/.test(token)) {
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
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.delete("viagra_session");
  return res;
}
