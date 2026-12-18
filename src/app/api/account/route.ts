import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool, isSuperOwner } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  decryptSensitive,
  getClientIp,
  logSecurityEvent,
  verifyCsrfRequest,
} from "@/lib/security";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

// GDPR Art. 15 / 20 — Self-service personal data export
export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!checkRateLimit(`account_export:${user.id}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Too many export requests. Please wait a minute." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();

  const [profileRows] = await pool.execute(
    `SELECT provider, account_identifier, display_name, role, created_at, last_login
     FROM users WHERE id = ? LIMIT 1`,
    [user.id]
  );
  const [sessionsRows] = await pool.execute(
    `SELECT ip_address, user_agent, network_info, created_at, expires_at
     FROM login_sessions WHERE user_id = ? ORDER BY id DESC LIMIT 100`,
    [user.id]
  );
  const [ordersRowsRaw] = await pool.execute(
    `SELECT id, payment_method, items_json, total_usd, status, delivered_key, rating, created_at, updated_at
     FROM orders WHERE user_id = ? ORDER BY id DESC`,
    [user.id]
  );
  const [messagesRows] = await pool.execute(
    `SELECT m.order_id, m.sender_role, m.message, m.created_at
     FROM order_messages m
     JOIN orders o ON o.id = m.order_id
     WHERE o.user_id = ? ORDER BY m.id ASC`,
    [user.id]
  );
  const [notifsRows] = await pool.execute(
    `SELECT title, body, order_id, is_read, created_at
     FROM notifications WHERE user_id = ? ORDER BY id DESC`,
    [user.id]
  );

  const orders = (ordersRowsRaw as Record<string, unknown>[]).map((o) => ({
    ...o,
    delivered_key: decryptSensitive(o.delivered_key as string | null),
  }));

  const payload = {
    exportedAt: new Date().toISOString(),
    profile: (profileRows as unknown[])[0] || null,
    sessions: sessionsRows,
    orders,
    orderMessages: messagesRows,
    notifications: notifsRows,
  };

  logSecurityEvent("account_data_exported", { userId: user.id });

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ceh-wtf-my-data.json"',
    },
  });
}

// GDPR Art. 17 — Self-service right to erasure
export async function DELETE(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`account_delete:${user.id}`, 3, 60_000)) {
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

  if (isSuperOwner(user.provider, user.identifier, user.providerUserId)) {
    return NextResponse.json(
      { error: "Super owner account cannot be deleted via self-service." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();
  // Cascades to login_sessions, orders, order_messages, and notifications via FK ON DELETE CASCADE
  await pool.execute(`DELETE FROM users WHERE id = ?`, [user.id]);
  logSecurityEvent("account_deleted", { userId: user.id, ip });

  const res = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  res.cookies.delete("viagra_session");
  res.cookies.delete("viagra_csrf");
  return res;
}
