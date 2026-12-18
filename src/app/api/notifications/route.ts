import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureAuthTables();
  const pool = getDbPool();
  const [notifs] = await pool.execute(
    `SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50`,
    [user.id]
  );
  const [orders] = await pool.execute(
    `SELECT id, order_token, payment_method, total_usd, status, delivered_key, created_at
     FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 30`,
    [user.id]
  );

  return NextResponse.json({ notifications: notifs, orders });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureAuthTables();
  const pool = getDbPool();
  await pool.execute(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`, [
    user.id,
  ]);
  return NextResponse.json({ ok: true });
}
