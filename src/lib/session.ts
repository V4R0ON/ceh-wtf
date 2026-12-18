import { NextRequest } from "next/server";
import { ensureAuthTables, getDbPool, resolveUserRole, UserRole } from "@/lib/db";
import { hashSha256 } from "@/lib/security";

export interface SessionUser {
  id: number;
  provider: "discord" | "gmail";
  identifier: string;
  providerUserId: string | null;
  displayName: string;
  avatarUrl: string;
  role: UserRole;
}

export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get("viagra_session")?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;

  try {
    await ensureAuthTables();
    const sessionHash = hashSha256(token);
    const pool = getDbPool();
    const [rows] = await pool.execute(
      `SELECT u.id, u.provider, u.account_identifier, u.provider_user_id, u.display_name, u.avatar_url, u.role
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
      provider_user_id: string | null;
      display_name: string | null;
      avatar_url: string | null;
      role: string | null;
    }[])[0];

    if (!row) return null;

    return {
      id: row.id,
      provider: row.provider,
      identifier: row.account_identifier,
      providerUserId: row.provider_user_id || null,
      displayName: row.display_name || row.account_identifier,
      avatarUrl: row.avatar_url || "",
      role: resolveUserRole(row.provider, row.account_identifier, row.provider_user_id, row.role),
    };
  } catch {
    return null;
  }
}
