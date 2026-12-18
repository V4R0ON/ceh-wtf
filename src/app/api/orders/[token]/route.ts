import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { hashSha256 } from "@/lib/security";

const EDIT_MARKERS = [
  "photoshop",
  "adobe",
  "gimp",
  "canva",
  "picsart",
  "midjourney",
  "dall-e",
  "stable diffusion",
  "ai generated",
];

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { token } = await context.params;
  await ensureAuthTables();
  const pool = getDbPool();

  const [rows] = await pool.execute(
    `SELECT * FROM orders WHERE order_token = ? LIMIT 1`,
    [token]
  );
  const order = (rows as { id: number; user_id: number; status: string }[])[0];
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.user_id !== user.id && user.role === "user") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [msgs] = await pool.execute(
    `SELECT id, sender_role, message, created_at FROM order_messages WHERE order_id = ? ORDER BY id ASC`,
    [order.id]
  );

  return NextResponse.json({ order, messages: msgs });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { token } = await context.params;
  await ensureAuthTables();
  const pool = getDbPool();

  const [rows] = await pool.execute(
    `SELECT * FROM orders WHERE order_token = ? LIMIT 1`,
    [token]
  );
  const order = (rows as { id: number; user_id: number; status: string }[])[0];
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (order.user_id !== user.id && user.role === "user") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const action = body?.action;

  if (action === "expire") {
    if (order.status === "pending_upload") {
      await pool.execute(`UPDATE orders SET status = 'expired' WHERE id = ?`, [
        order.id,
      ]);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "upload_proof") {
    if (order.status === "expired") {
      return NextResponse.json(
        { error: "This payment link has expired." },
        { status: 410 }
      );
    }

    const base64 = String(body?.imageBase64 || "");
    const match = base64.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid image format. Upload PNG or JPG screenshot." },
        { status: 400 }
      );
    }

    const buf = Buffer.from(match[2], "base64");
    if (buf.length < 5000 || buf.length > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Invalid screenshot file size." },
        { status: 400 }
      );
    }

    // Magic bytes check (PNG: 89 50 4E 47, JPEG: FF D8 FF)
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!isPng && !isJpeg) {
      return NextResponse.json(
        { error: "Corrupted or invalid image header." },
        { status: 400 }
      );
    }

    // Scan metadata/header bytes for AI or editing software signatures
    const headerAscii = buf.subarray(0, Math.min(buf.length, 32768)).toString("latin1").toLowerCase();
    const detectedMarker = EDIT_MARKERS.find((m) => headerAscii.includes(m));
    if (detectedMarker) {
      return NextResponse.json(
        { error: `Screenshot rejected: editing/AI metadata detected (${detectedMarker}).` },
        { status: 400 }
      );
    }

    const proofHash = hashSha256(buf.toString("base64"));
    const [dups] = await pool.execute(
      `SELECT id FROM orders WHERE proof_hash = ? AND id != ? LIMIT 1`,
      [proofHash, order.id]
    );
    if ((dups as unknown[]).length > 0) {
      return NextResponse.json(
        { error: "This screenshot was already used for another order." },
        { status: 409 }
      );
    }

    await pool.execute(
      `UPDATE orders SET status = 'pending_review', proof_hash = ?, proof_meta = ? WHERE id = ?`,
      [proofHash, `verified:${buf.length}b`, order.id]
    );

    await pool.execute(
      `INSERT INTO notifications (user_id, title, body, order_id)
       VALUES (?, ?, ?, ?)`,
      [
        user.id,
        "تم القبول المبدئي للدفع",
        "من 3 دقائق إلى 25 دقيقة يتم تسليمك الكود، يرجى مراجعة صندوق الوارد في حسابك.",
        order.id,
      ]
    );

    return NextResponse.json({ ok: true, status: "pending_review" });
  }

  if (action === "send_message") {
    const message = String(body?.message || "").trim().slice(0, 1000);
    if (!message) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }
    if (body?.isG2aCode) {
      await pool.execute(
        `UPDATE orders SET g2a_code = ?, status = 'pending_review' WHERE id = ?`,
        [message, order.id]
      );
    }
    await pool.execute(
      `INSERT INTO order_messages (order_id, sender_user_id, sender_role, message)
       VALUES (?, ?, ?, ?)`,
      [order.id, user.id, user.role, message]
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
