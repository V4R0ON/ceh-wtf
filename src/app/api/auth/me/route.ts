import { NextRequest, NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { hashSha256 } from "@/lib/security";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("viagra_session")?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }

  try {
    const sessionHash = hashSha256(token);
    const pool = getDbPool();
    const [rows] = await pool.execute(
      `SELECT u.provider, u.account_identifier, u.display_name, u.avatar_url
       FROM login_sessions ls
       JOIN users u ON u.id = ls.user_id
       WHERE ls.session_token_hash = ? AND ls.expires_at > NOW()
       LIMIT 1`,
      [sessionHash]
    );

    const row = (rows as {
      provider: string;
      account_identifier: string;
      display_name: string | null;
      avatar_url: string | null;
    }[])[0];

    if (!row) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        provider: row.provider,
        identifier: row.account_identifier,
        displayName: row.display_name || row.account_identifier,
        avatarUrl: row.avatar_url || "",
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
