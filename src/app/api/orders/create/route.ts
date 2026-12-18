import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { checkRateLimit } from "@/lib/security";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!checkRateLimit(`order_create:${user.id}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Too many orders created. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const turnstileToken = String(body?.turnstileToken || "");
    const secretKey = process.env.TURNSTILE_SECRET_KEY;

    if (secretKey) {
      if (!turnstileToken) {
        return NextResponse.json(
          { error: "Please complete the security verification." },
          { status: 400 }
        );
      }
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: secretKey,
            response: turnstileToken,
          }),
        }
      );
      const verifyData = await verifyRes.json();
      if (!verifyData?.success) {
        const codes = Array.isArray(verifyData?.["error-codes"])
          ? verifyData["error-codes"].join(", ")
          : "unknown";
        return NextResponse.json(
          { error: `Bot verification failed (${codes}). Please try again.` },
          { status: 403 }
        );
      }
    }

    const paymentMethod = body?.paymentMethod === "g2a" ? "g2a" : "egypt";
    const items = Array.isArray(body?.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const totalUsd = Number(body?.totalUsd || 0);
    if (!Number.isFinite(totalUsd) || totalUsd <= 0) {
      return NextResponse.json({ error: "Invalid total." }, { status: 400 });
    }

    const raw = crypto.randomBytes(48).toString("hex");
    const sig = crypto
      .createHmac("sha256", process.env.AUTH_SECRET || "secret")
      .update(`${user.id}:${raw}`)
      .digest("hex");
    const orderToken = `${raw}${sig}`;

    await ensureAuthTables();
    const pool = getDbPool();
    await pool.execute(
      `INSERT INTO orders (order_token, user_id, payment_method, items_json, total_usd, status)
       VALUES (?, ?, ?, ?, ?, 'pending_upload')`,
      [orderToken, user.id, paymentMethod, JSON.stringify(items), totalUsd]
    );

    return NextResponse.json({
      ok: true,
      orderToken,
      payUrl: `/pay/${orderToken}`,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
