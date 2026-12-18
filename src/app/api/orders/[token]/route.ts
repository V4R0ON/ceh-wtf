import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import {
  checkRateLimit,
  decryptSensitive,
  encryptSensitive,
  getClientIp,
  hashSha256,
  logSecurityEvent,
  verifyCsrfRequest,
} from "@/lib/security";

const EDIT_MARKERS = [
  "photoshop",
  "gimp",
  "canva",
  "picsart",
  "midjourney",
  "dall-e",
  "stable diffusion",
  "ai generated",
];

// Keep binary limit under Vercel serverless 4.5MB JSON payload limit (base64 expands ~1.33x)
const MAX_IMAGE_BYTES = 3_100_000;
const MIN_IMAGE_BYTES = 5_000;
const ORDER_TOKEN_RE = /^[a-f0-9]{160}$/;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

interface OrderRow {
  id: number;
  user_id: number;
  payment_method: "egypt" | "g2a";
  items_json: string;
  total_usd: number;
  status: "pending_upload" | "pending_review" | "completed" | "expired" | "closed";
  delivered_key: string | null;
  g2a_code: string | null;
  created_at: string;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  if (!checkRateLimit(`order_get:${user.id}`, 60, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const { token } = await context.params;
  if (!ORDER_TOKEN_RE.test(token)) {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();

  const [rows] = await pool.execute(
    `SELECT id, user_id, payment_method, items_json, total_usd, status, delivered_key, g2a_code, created_at
     FROM orders WHERE order_token = ? LIMIT 1`,
    [token]
  );
  const order = (rows as OrderRow[])[0];
  if (!order) {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const isOwner = order.user_id === user.id;
  const isAdmin = user.role === "owner" || user.role === "head_admin";
  if (!isOwner && !isAdmin) {
    // Support role must NOT access full order invoices/totals/keys via direct token URL
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const [msgs] = await pool.execute(
    `SELECT id, sender_role, message, created_at
     FROM order_messages WHERE order_id = ? ORDER BY id ASC LIMIT 200`,
    [order.id]
  );

  return NextResponse.json(
    {
      order: {
        id: order.id,
        payment_method: order.payment_method,
        items_json: order.items_json,
        total_usd: order.total_usd,
        status: order.status,
        delivered_key: decryptSensitive(order.delivered_key),
        created_at: order.created_at,
      },
      messages: msgs,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`order_post:${user.id}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const { token } = await context.params;
  if (!ORDER_TOKEN_RE.test(token)) {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 404, headers: NO_STORE_HEADERS }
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
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  await ensureAuthTables();
  const pool = getDbPool();

  const [rows] = await pool.execute(
    `SELECT id, user_id, payment_method, status FROM orders WHERE order_token = ? LIMIT 1`,
    [token]
  );
  const order = (rows as Pick<OrderRow, "id" | "user_id" | "payment_method" | "status">[])[0];
  if (!order) {
    return NextResponse.json(
      { error: "Order not found" },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const isOwner = order.user_id === user.id;
  const isAdmin = user.role === "owner" || user.role === "head_admin";
  if (!isOwner && !isAdmin) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const action = body?.action;

  if (action === "expire") {
    if (!isOwner) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
    await pool.execute(
      `UPDATE orders SET status = 'expired' WHERE id = ? AND status = 'pending_upload'`,
      [order.id]
    );
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (action === "upload_proof") {
    if (!isOwner) {
      return NextResponse.json(
        { error: "Only the order owner can upload payment proof." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
    if (!checkRateLimit(`upload_proof:${user.id}`, 6, 60_000)) {
      return NextResponse.json(
        { error: "Too many upload attempts. Please wait a minute." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }
    if (order.payment_method !== "egypt") {
      return NextResponse.json(
        { error: "Payment proof upload is only for Egyptian transfers." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (order.status === "expired") {
      return NextResponse.json(
        { error: "This payment link has expired." },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }
    if (order.status !== "pending_upload") {
      return NextResponse.json(
        { error: "Payment proof has already been submitted for this order." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const base64 = String(body?.imageBase64 || "");
    const match = base64.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid image format. Upload PNG, JPG, or WebP screenshot." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const buf = Buffer.from(match[2], "base64");
    if (buf.length < MIN_IMAGE_BYTES || buf.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Screenshot must be between 5 KB and 3 MB." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Magic bytes check: PNG, JPEG, and WebP (RIFF....WEBP)
    const isPng =
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a;
    const isJpeg =
      buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp =
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP";

    if (!isPng && !isJpeg && !isWebp) {
      return NextResponse.json(
        { error: "Unsupported or invalid image file." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Basic metadata screening (note: final fraud decision is human admin review + UNIQUE hash)
    const headerAscii = buf
      .subarray(0, Math.min(buf.length, 32768))
      .toString("latin1")
      .toLowerCase();
    const detectedMarker = EDIT_MARKERS.find((m) => headerAscii.includes(m));
    if (detectedMarker) {
      logSecurityEvent("proof_metadata_flagged", { orderId: order.id, userId: user.id, ip });
      return NextResponse.json(
        { error: "Screenshot could not be verified. Please upload an original unedited screenshot." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Hash raw binary bytes directly (faster + avoids base64 bloat)
    const proofHash = hashSha256(buf);
    const fmt = isPng ? "png" : isJpeg ? "jpeg" : "webp";

    try {
      const [result] = await pool.execute(
        `UPDATE orders
         SET status = 'pending_review', proof_hash = ?, proof_meta = ?
         WHERE id = ? AND status = 'pending_upload'`,
        [proofHash, `verified:${fmt}:${buf.length}b`, order.id]
      );
      const affected = (result as { affectedRows?: number })?.affectedRows ?? 0;
      if (affected === 0) {
        return NextResponse.json(
          { error: "Order state changed before upload finished." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
    } catch (err: unknown) {
      const errno = (err as { errno?: number; code?: string })?.errno;
      const code = (err as { code?: string })?.code;
      if (errno === 1062 || code === "ER_DUP_ENTRY") {
        logSecurityEvent("proof_duplicate_rejected", { orderId: order.id, userId: user.id, ip });
        return NextResponse.json(
          { error: "This screenshot was already used for another order." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
      throw err;
    }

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

    logSecurityEvent("proof_uploaded", { orderId: order.id, userId: user.id, fmt, bytes: buf.length });
    return NextResponse.json(
      { ok: true, status: "pending_review" },
      { headers: NO_STORE_HEADERS }
    );
  }

  if (action === "send_message") {
    if (order.status === "closed" || order.status === "expired") {
      return NextResponse.json(
        { error: "This order chat is closed." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const message = String(body?.message || "").trim().slice(0, 1000);
    if (!message) {
      return NextResponse.json(
        { error: "Empty message" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const submittingG2aCode =
      Boolean(body?.isG2aCode) &&
      isOwner &&
      order.payment_method === "g2a" &&
      (order.status === "pending_upload" || order.status === "pending_review");

    if (submittingG2aCode) {
      await pool.execute(
        `UPDATE orders
         SET g2a_code = ?, status = 'pending_review'
         WHERE id = ? AND status IN ('pending_upload', 'pending_review')`,
        [encryptSensitive(message), order.id]
      );
    }

    // Never store raw G2A gift card codes in plaintext inside order_messages
    const storedMessage = submittingG2aCode
      ? "[Encrypted G2A gift card code submitted for admin review]"
      : message;

    await pool.execute(
      `INSERT INTO order_messages (order_id, sender_user_id, sender_role, is_sensitive, message)
       VALUES (?, ?, ?, ?, ?)`,
      [order.id, user.id, user.role, submittingG2aCode ? 1 : 0, storedMessage]
    );

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  return NextResponse.json(
    { error: "Unknown action" },
    { status: 400, headers: NO_STORE_HEADERS }
  );
}
