import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool, UserRole } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user || user.role === "user") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureAuthTables();
  const pool = getDbPool();

  let usersList: unknown[] = [];
  if (user.role === "owner") {
    const [uRows] = await pool.execute(
      `SELECT id, provider, account_identifier, display_name, avatar_url, role, created_at, last_login
       FROM users ORDER BY id DESC LIMIT 200`
    );
    usersList = uRows as unknown[];
  }

  const orderSelect =
    user.role === "support"
      ? `SELECT o.id, o.order_token, o.payment_method, o.status, o.created_at, u.display_name, u.avatar_url
         FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 100`
      : `SELECT o.*, u.display_name, u.avatar_url, u.account_identifier, u.provider
         FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 100`;

  const [ordersRows] = await pool.execute(orderSelect);
  const [msgsRows] = await pool.execute(
    `SELECT * FROM order_messages ORDER BY id ASC`
  );

  return NextResponse.json({
    role: user.role,
    users: usersList,
    orders: ordersRows,
    messages: msgsRows,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user || user.role === "user") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureAuthTables();
  const pool = getDbPool();
  const body = await req.json();
  const action = body?.action;

  if (action === "set_role") {
    if (user.role !== "owner") {
      return NextResponse.json({ error: "Owner only" }, { status: 403 });
    }
    const targetUserId = Number(body?.targetUserId);
    const newRole = body?.role as UserRole;
    if (!["user", "support", "head_admin", "owner"].includes(newRole)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    await pool.execute(`UPDATE users SET role = ? WHERE id = ?`, [
      newRole,
      targetUserId,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (action === "reply_chat") {
    const orderId = Number(body?.orderId);
    const message = String(body?.message || "").trim().slice(0, 1000);
    if (!message) return NextResponse.json({ error: "Empty" }, { status: 400 });
    await pool.execute(
      `INSERT INTO order_messages (order_id, sender_user_id, sender_role, message)
       VALUES (?, ?, ?, ?)`,
      [orderId, user.id, user.role, message]
    );
    return NextResponse.json({ ok: true });
  }

  if (action === "close_chat") {
    const orderId = Number(body?.orderId);
    await pool.execute(`UPDATE orders SET status = 'closed' WHERE id = ?`, [
      orderId,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (user.role === "support") {
    return NextResponse.json({ error: "Insufficient role" }, { status: 403 });
  }

  if (action === "rate_order") {
    const orderId = Number(body?.orderId);
    const rating = Math.max(1, Math.min(5, Number(body?.rating || 5)));
    await pool.execute(`UPDATE orders SET rating = ? WHERE id = ?`, [
      rating,
      orderId,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (action === "send_notification") {
    const targetUserId = Number(body?.targetUserId);
    const orderId = body?.orderId ? Number(body.orderId) : null;
    const title = String(body?.title || "إشعار من الإدارة").slice(0, 180);
    const msgBody = String(body?.body || "").trim();
    if (!msgBody) return NextResponse.json({ error: "Empty" }, { status: 400 });
    await pool.execute(
      `INSERT INTO notifications (user_id, title, body, order_id) VALUES (?, ?, ?, ?)`,
      [targetUserId, title, msgBody, orderId]
    );
    return NextResponse.json({ ok: true });
  }

  if (action === "generate_key") {
    const orderId = Number(body?.orderId);
    const targetUserId = Number(body?.targetUserId);
    const duration = Number(body?.duration || 30);
    const unit = String(body?.unit || "days");
    const sellerKey = process.env.SELLER_KEY || "d2bfa19077e41f9f04cb3adb74bce844";

    const genRes = await fetch(
      "https://nxdev.store/ROBRUNPanal/api/discord/generate.php",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Seller-Key": sellerKey,
        },
        body: JSON.stringify({
          sellerkey: sellerKey,
          duration: unit === "lifetime" ? 1 : duration,
          unit,
          amount: 1,
          level: 1,
          max_devices: 1,
          note: `Order #${orderId}`,
        }),
      }
    );

    const genData = await genRes.json();
    const generatedKey =
      genData?.keys?.[0] ||
      genData?.key ||
      (Array.isArray(genData?.data) ? genData.data[0] : null) ||
      JSON.stringify(genData).slice(0, 120);

    await pool.execute(
      `UPDATE orders SET delivered_key = ?, status = 'completed' WHERE id = ?`,
      [generatedKey, orderId]
    );
    await pool.execute(
      `INSERT INTO notifications (user_id, title, body, order_id) VALUES (?, ?, ?, ?)`,
      [
        targetUserId,
        "تم تسليم مفتاح التفعيل الخاص بك",
        `كود التفعيل الخاص بطلبك #${orderId}: ${generatedKey}`,
        orderId,
      ]
    );

    return NextResponse.json({ ok: true, key: generatedKey });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
