import { NextRequest } from "next/server";
import { ensureAuthTables, getDbPool, resolveUserRole, UserRole } from "@/lib/db";
import { hashSha256 } from "@/lib/security";

export interface SessionUser {
  id: number;
  provider: "discord" | "gmail";
  identifier: string;
  displayName: string;
  avatarUrl: string;
  role: UserRole;
}

export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get("viagra_session")?.value;
  if (!token) return null;

  try {
    await ensureAuthTables();
    const sessionHash = hashSha256(token);
    const pool = getDbPool();
    const [rows] = await pool.execute(
      `SELECT u.id, u.provider, u.account_identifier, u.display_name, u.avatar_url, u.role
       FROM login_sessions ls
       JOIN users u ON u.id = ls.user_id
       WHERE ls.session_token_hash = ? AND ls.expires_at > NOW()
       LIMIT 1`,
      [sessionHash]
    );

    const row = (rows as {
      id: number;
      provider: "discord" | "gmail";
      account_identifier: string;
      display_name: string | null;
      avatar_url: string | null;
      role: string | null;
    }[])[0];

    if (!row) return null;

    return {
      id: row.id,
      provider: row.provider,
      identifier: row.account_identifier,
      displayName: row.display_name || row.account_identifier,
      avatarUrl: row.avatar_url || "",
      role: resolveUserRole(row.account_identifier, row.role),
    };
  } catch {
    return null;
  }
}
