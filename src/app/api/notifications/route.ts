import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  decryptSensitive,
  verifyCsrfRequest,
} from "@/lib/security";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!checkRateLimit(`notif_get:${user.id}`, 40, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();
  const [notifs] = await pool.execute(
    `SELECT id, title, body, order_id, is_read, created_at
     FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50`,
    [user.id]
  );
  const [ordersRaw] = await pool.execute(
    `SELECT id, order_token, payment_method, total_usd, status, delivered_key, created_at
     FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 30`,
    [user.id]
  );
  const orders = (ordersRaw as Record<string, unknown>[]).map((o) => ({
    ...o,
    delivered_key: decryptSensitive(o.delivered_key as string | null),
  }));

  return NextResponse.json(
    { notifications: notifs, orders },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!checkRateLimit(`notif_post:${user.id}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyCsrfRequest(req)) {
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();
  await pool.execute(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`, [
    user.id,
  ]);
  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}
