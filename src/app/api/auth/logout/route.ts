import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { hashSha256 } from "@/lib/security";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("viagra_session")?.value;
  if (token) {
    try {
      const sessionHash = hashSha256(token);
      const pool = getDbPool();
      await pool.execute(
        `DELETE FROM login_sessions WHERE session_token_hash = ?`,
        [sessionHash]
      );
    } catch {
      // ignore DB errors on logout
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete("viagra_session");
  return res;
}
