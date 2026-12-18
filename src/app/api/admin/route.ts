import { NextRequest, NextResponse } from "next/server";
import {
  ensureAuthTables,
  getDbPool,
  isSuperOwner,
  recordAuditLog,
  UserRole,
} from "@/lib/db";
import { resolveOrderKeyPlan } from "@/lib/catalog";
import { getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  decryptSensitive,
  encryptSensitive,
  getClientIp,
  isPositiveInt,
  logSecurityEvent,
  verifyCsrfRequest,
} from "@/lib/security";

const ALLOWED_ROLES = new Set<UserRole>(["user", "support", "head_admin", "owner"]);
const ALLOWED_UNITS = new Set(["hours", "days", "weeks", "months", "years", "lifetime"]);

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user || user.role === "user") {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  if (!checkRateLimit(`admin_get:${user.id}`, 60, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();

  // Optional per-order message loading to avoid global chat truncation
  const orderIdParam = req.nextUrl.searchParams.get("orderId");
  if (orderIdParam !== null) {
    const requestedOrderId = Number(orderIdParam);
    if (!isPositiveInt(requestedOrderId)) {
      return NextResponse.json(
        { error: "Invalid orderId" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const [msgsRaw] =
      user.role === "support"
        ? await pool.execute(
            `SELECT m.id, m.order_id, m.sender_role, m.message, m.created_at
             FROM order_messages m
             JOIN orders o ON o.id = m.order_id
             WHERE m.order_id = ? AND m.is_sensitive = 0 AND o.payment_method != 'g2a'
             ORDER BY m.id DESC LIMIT 150`,
            [requestedOrderId]
          )
        : await pool.execute(
            `SELECT id, order_id, sender_user_id, sender_role, is_sensitive, message, created_at
             FROM order_messages
             WHERE order_id = ?
             ORDER BY id DESC LIMIT 150`,
            [requestedOrderId]
          );

    const messages = (msgsRaw as Record<string, unknown>[]).reverse();
    return NextResponse.json(
      { role: user.role, orderId: requestedOrderId, messages },
      { headers: NO_STORE_HEADERS }
    );
  }

  let usersList: unknown[] = [];
  if (user.role === "owner") {
    const [uRows] = await pool.execute(
      `SELECT id, provider, account_identifier, display_name, avatar_url, role, created_at, last_login
       FROM users ORDER BY id DESC LIMIT 200`
    );
    usersList = uRows as unknown[];
  }

  if (user.role === "support") {
    // Support role: strictly no order_token, no totals, no items, no payment codes, no keys, no G2A legacy messages
    const [ordersRows] = await pool.execute(
      `SELECT o.id, o.payment_method, o.status, o.created_at, u.display_name, u.avatar_url
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC LIMIT 100`
    );
    const [msgsRaw] = await pool.execute(
      `SELECT m.id, m.order_id, m.sender_role, m.message, m.created_at
       FROM order_messages m
       JOIN orders o ON o.id = m.order_id
       WHERE m.is_sensitive = 0 AND o.payment_method != 'g2a'
       ORDER BY m.id DESC LIMIT 200`
    );
    return NextResponse.json(
      {
        role: user.role,
        users: [],
        orders: ordersRows,
        messages: (msgsRaw as Record<string, unknown>[]).reverse(),
      },
      { headers: NO_STORE_HEADERS }
    );
  }

  const [ordersRowsRaw] = await pool.execute(
    `SELECT o.id, o.user_id, o.payment_method, o.items_json, o.total_usd, o.status,
            o.g2a_code, o.delivered_key, o.rating, o.created_at, o.updated_at,
            u.display_name, u.avatar_url, u.account_identifier, u.provider
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC LIMIT 100`
  );

  const ordersRows = (ordersRowsRaw as Record<string, unknown>[]).map((row) => ({
    ...row,
    g2a_code: decryptSensitive(row.g2a_code as string | null),
    delivered_key: decryptSensitive(row.delivered_key as string | null),
  }));

  const [msgsRaw] = await pool.execute(
    `SELECT id, order_id, sender_user_id, sender_role, is_sensitive, message, created_at
     FROM order_messages ORDER BY id DESC LIMIT 200`
  );

  return NextResponse.json(
    {
      role: user.role,
      users: usersList,
      orders: ordersRows,
      messages: (msgsRaw as Record<string, unknown>[]).reverse(),
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user || user.role === "user") {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`admin_post:${user.id}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyCsrfRequest(req, typeof body?.csrfToken === "string" ? body.csrfToken : null)) {
    logSecurityEvent("admin_csrf_failed", { userId: user.id, role: user.role, ip });
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();
  const action = body?.action;

  if (action === "set_role") {
    if (user.role !== "owner") {
      return NextResponse.json(
        { error: "Owner only" },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
    const targetUserId = Number(body?.targetUserId);
    const newRole = String(body?.role || "") as UserRole;
    if (!isPositiveInt(targetUserId) || !ALLOWED_ROLES.has(newRole)) {
      return NextResponse.json(
        { error: "Invalid user or role" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (targetUserId === user.id) {
      return NextResponse.json(
        { error: "Cannot change your own role" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const [tRows] = await pool.execute(
      `SELECT id, provider, account_identifier, provider_user_id, role FROM users WHERE id = ? LIMIT 1`,
      [targetUserId]
    );
    const target = (tRows as {
      id: number;
      provider: string;
      account_identifier: string;
      provider_user_id: string | null;
      role: string;
    }[])[0];
    if (!target) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    if (isSuperOwner(target.provider, target.account_identifier, target.provider_user_id)) {
      return NextResponse.json(
        { error: "Cannot modify super owner role" },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    await pool.execute(`UPDATE users SET role = ? WHERE id = ?`, [newRole, targetUserId]);
    await recordAuditLog({
      actorUserId: user.id,
      actorRole: user.role,
      action: "set_role",
      targetType: "user",
      targetId: targetUserId,
      metadata: { fromRole: target.role, toRole: newRole },
      ipAddress: ip,
    });
    logSecurityEvent("admin_role_changed", {
      actorId: user.id,
      targetUserId,
      newRole,
      ip,
    });
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (action === "reply_chat") {
    const orderId = Number(body?.orderId);
    const message = String(body?.message || "").trim().slice(0, 1000);
    if (!isPositiveInt(orderId) || !message) {
      return NextResponse.json(
        { error: "Invalid order or empty message" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const [oRows] = await pool.execute(
      `SELECT id, status FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    const order = (oRows as { id: number; status: string }[])[0];
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    if (order.status === "closed" || order.status === "expired") {
      return NextResponse.json(
        { error: "Order chat is closed" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    await pool.execute(
      `INSERT INTO order_messages (order_id, sender_user_id, sender_role, is_sensitive, message)
       VALUES (?, ?, ?, 0, ?)`,
      [orderId, user.id, user.role, message]
    );
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (action === "close_chat") {
    const orderId = Number(body?.orderId);
    if (!isPositiveInt(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const [result] = await pool.execute(
      `UPDATE orders SET status = 'closed' WHERE id = ? AND status != 'closed'`,
      [orderId]
    );
    if (((result as { affectedRows?: number })?.affectedRows ?? 0) === 0) {
      return NextResponse.json(
        { error: "Order not found or already closed" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await recordAuditLog({
      actorUserId: user.id,
      actorRole: user.role,
      action: "close_chat",
      targetType: "order",
      targetId: orderId,
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (user.role === "support") {
    return NextResponse.json(
      { error: "Insufficient role" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  if (action === "rate_order") {
    const orderId = Number(body?.orderId);
    const ratingRaw = Number(body?.rating);
    if (!isPositiveInt(orderId) || !Number.isInteger(ratingRaw) || ratingRaw < 1 || ratingRaw > 5) {
      return NextResponse.json(
        { error: "Invalid order ID or rating (1-5)" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const [result] = await pool.execute(`UPDATE orders SET rating = ? WHERE id = ?`, [
      ratingRaw,
      orderId,
    ]);
    if (((result as { affectedRows?: number })?.affectedRows ?? 0) === 0) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    await recordAuditLog({
      actorUserId: user.id,
      actorRole: user.role,
      action: "rate_order",
      targetType: "order",
      targetId: orderId,
      metadata: { rating: ratingRaw },
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (action === "send_notification") {
    const orderIdRaw = body?.orderId ? Number(body.orderId) : null;
    let targetUserId = Number(body?.targetUserId);
    const title = String(body?.title || "إشعار من الإدارة").trim().slice(0, 180);
    const msgBody = String(body?.body || "").trim().slice(0, 2000);
    if (!msgBody) {
      return NextResponse.json(
        { error: "Empty notification message" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (orderIdRaw !== null) {
      if (!isPositiveInt(orderIdRaw)) {
        return NextResponse.json(
          { error: "Invalid order ID" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const [oRows] = await pool.execute(
        `SELECT user_id FROM orders WHERE id = ? LIMIT 1`,
        [orderIdRaw]
      );
      const orderOwner = (oRows as { user_id: number }[])[0]?.user_id;
      if (!orderOwner) {
        return NextResponse.json(
          { error: "Order not found" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      // Bind notification strictly to the actual order owner
      targetUserId = orderOwner;
    } else if (!isPositiveInt(targetUserId)) {
      return NextResponse.json(
        { error: "Invalid target user ID" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await pool.execute(
      `INSERT INTO notifications (user_id, title, body, order_id) VALUES (?, ?, ?, ?)`,
      [targetUserId, title, msgBody, orderIdRaw]
    );
    await recordAuditLog({
      actorUserId: user.id,
      actorRole: user.role,
      action: "send_notification",
      targetType: "user",
      targetId: targetUserId,
      metadata: { orderId: orderIdRaw },
      ipAddress: ip,
    });
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (action === "generate_key") {
    const orderId = Number(body?.orderId);
    if (!isPositiveInt(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // No hardcoded secret fallback — fail closed
    const sellerKey = process.env.SELLER_KEY;
    if (!sellerKey) {
      logSecurityEvent("seller_key_missing", { actorId: user.id });
      return NextResponse.json(
        { error: "License generator is not configured on the server." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    // Fetch authoritative order owner, paid items, and prevent double-issuance race condition
    const [oRows] = await pool.execute(
      `SELECT id, user_id, items_json, status, delivered_key FROM orders WHERE id = ? LIMIT 1`,
      [orderId]
    );
    const order = (oRows as {
      id: number;
      user_id: number;
      items_json: string;
      status: string;
      delivered_key: string | null;
    }[])[0];
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    if (order.status === "completed" || order.delivered_key) {
      return NextResponse.json(
        { error: "A key has already been generated for this order." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    if (order.status === "closed" || order.status === "expired") {
      return NextResponse.json(
        { error: "Cannot generate a key for a closed or expired order." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    // Bind generated key duration strictly to the customer's paid order plan
    const paidPlan = resolveOrderKeyPlan(order.items_json);
    const allowOwnerOverride = user.role === "owner" && body?.overridePlan === true;
    let unit = paidPlan?.unit || "";
    let duration = paidPlan?.duration || 0;

    if (allowOwnerOverride && body?.unit) {
      const requestedUnit = String(body.unit).toLowerCase();
      const requestedDuration = Number(body.duration ?? 30);
      if (
        !ALLOWED_UNITS.has(requestedUnit) ||
        (requestedUnit !== "lifetime" &&
          (!Number.isSafeInteger(requestedDuration) || requestedDuration < 1 || requestedDuration > 3650))
      ) {
        return NextResponse.json(
          { error: "Invalid override duration or unit" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      unit = requestedUnit;
      duration = requestedUnit === "lifetime" ? 1 : requestedDuration;
    }

    if (!unit || !duration) {
      return NextResponse.json(
        { error: "Unable to verify purchased plan duration for this order." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Atomically reserve order status before calling external generator API
    const [lockRes] = await pool.execute(
      `UPDATE orders SET status = 'completed'
       WHERE id = ? AND status IN ('pending_upload', 'pending_review') AND delivered_key IS NULL`,
      [orderId]
    );
    if (((lockRes as { affectedRows?: number })?.affectedRows ?? 0) === 0) {
      return NextResponse.json(
        { error: "Order is already being processed." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    try {
      const genRes = await fetch(
        "https://nxdev.store/ROBRUNPanal/api/discord/generate.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Seller-Key": sellerKey,
          },
          body: JSON.stringify({
            duration,
            unit,
            amount: 1,
            level: 1,
            max_devices: 1,
            note: `Order #${orderId}`,
          }),
          signal: AbortSignal.timeout(12_000),
        }
      );

      if (!genRes.ok) {
        throw new Error(`Generator HTTP ${genRes.status}`);
      }

      const genData = await genRes.json();
      const rawKey =
        genData?.keys?.[0] ||
        genData?.key ||
        (Array.isArray(genData?.data) ? genData.data[0] : null);

      if (typeof rawKey !== "string" || rawKey.trim().length < 4 || rawKey.length > 200) {
        throw new Error("Generator returned an invalid key payload");
      }

      const generatedKey = rawKey.trim();

      await pool.execute(`UPDATE orders SET delivered_key = ? WHERE id = ?`, [
        encryptSensitive(generatedKey),
        orderId,
      ]);
      // Do NOT store plaintext license key inside notifications.body — read decrypted key from orders table
      await pool.execute(
        `INSERT INTO notifications (user_id, title, body, order_id) VALUES (?, ?, ?, ?)`,
        [
          order.user_id,
          "تم تسليم مفتاح التفعيل الخاص بك",
          `تم تسليم كود التفعيل الخاص بطلبك #${orderId}. يمكنك عرضه ونسخه من سجل الطلبات أو صفحة الفاتورة.`,
          orderId,
        ]
      );

      await recordAuditLog({
        actorUserId: user.id,
        actorRole: user.role,
        action: "generate_key",
        targetType: "order",
        targetId: orderId,
        metadata: {
          unit,
          duration,
          ownerUserId: order.user_id,
          override: allowOwnerOverride && Boolean(body?.unit),
        },
        ipAddress: ip,
      });
      logSecurityEvent("admin_key_generated", {
        actorId: user.id,
        orderId,
        unit,
        duration,
      });

      return NextResponse.json(
        { ok: true, key: generatedKey },
        { headers: NO_STORE_HEADERS }
      );
    } catch (genErr) {
      // Revert reservation cleanly on generator failure
      await pool
        .execute(
          `UPDATE orders SET status = ? WHERE id = ? AND delivered_key IS NULL`,
          [order.status, orderId]
        )
        .catch(() => {});
      console.error("Key generation failed:", genErr);
      logSecurityEvent("admin_key_generation_failed", { actorId: user.id, orderId });
      return NextResponse.json(
        { error: "Failed to generate license key. Please retry." },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }
  }

  return NextResponse.json(
    { error: "Unknown action" },
    { status: 400, headers: NO_STORE_HEADERS }
  );
}
