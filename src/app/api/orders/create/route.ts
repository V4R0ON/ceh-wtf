import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureAuthTables, getDbPool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { validateAndPriceCartItems } from "@/lib/catalog";
import {
  checkRateLimit,
  getAuthSecret,
  getClientIp,
  logSecurityEvent,
  verifyCsrfRequest,
} from "@/lib/security";

const ALLOWED_TURNSTILE_HOSTS = new Set(["ceh.wtf", "www.ceh.wtf"]);
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const ip = getClientIp(req);
  if (
    !checkRateLimit(`order_create_user:${user.id}`, 8, 60_000) ||
    !checkRateLimit(`order_create_ip:${ip}`, 20, 60_000)
  ) {
    logSecurityEvent("order_create_rate_limited", { userId: user.id, ip });
    return NextResponse.json(
      { error: "Too many orders created. Please wait a minute." },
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
    logSecurityEvent("order_create_csrf_failed", { userId: user.id, ip });
    return NextResponse.json(
      { error: "Invalid or expired CSRF token.", code: "CSRF_INVALID" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const turnstileToken = String(body?.turnstileToken || "").trim();
    const secretKey = process.env.TURNSTILE_SECRET_KEY;

    // Fail-closed: Turnstile secret must be configured
    if (!secretKey) {
      logSecurityEvent("turnstile_secret_missing", { userId: user.id });
      return NextResponse.json(
        { error: "Security verification is temporarily unavailable." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    if (!turnstileToken || turnstileToken.length > 4096) {
      return NextResponse.json(
        { error: "Please complete the security verification." },
        { status: 400, headers: NO_STORE_HEADERS }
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
          remoteip: ip,
        }),
      }
    );
    const verifyData = await verifyRes.json();
    const hostOk =
      process.env.NODE_ENV !== "production" ||
      !verifyData?.hostname ||
      ALLOWED_TURNSTILE_HOSTS.has(String(verifyData.hostname).toLowerCase());

    if (!verifyData?.success || !hostOk) {
      const codes = Array.isArray(verifyData?.["error-codes"])
        ? verifyData["error-codes"].join(", ")
        : hostOk
        ? "unknown"
        : "hostname-mismatch";
      logSecurityEvent("turnstile_failed", { userId: user.id, ip, codes });
      return NextResponse.json(
        { error: `Bot verification failed (${codes}). Please try again.` },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const paymentMethod = body?.paymentMethod;
    if (paymentMethod !== "egypt" && paymentMethod !== "g2a") {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Server-side authoritative pricing & validation (never trust client totalUsd)
    const pricing = validateAndPriceCartItems(body?.items);
    if (!pricing.ok) {
      logSecurityEvent("order_invalid_cart", { userId: user.id, ip });
      return NextResponse.json(
        { error: pricing.error },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const raw = crypto.randomBytes(48).toString("hex");
    const sig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(`${user.id}:${raw}`)
      .digest("hex");
    const orderToken = `${raw}${sig}`;

    await ensureAuthTables();
    const pool = getDbPool();
    await pool.execute(
      `INSERT INTO orders (order_token, user_id, payment_method, items_json, total_usd, status)
       VALUES (?, ?, ?, ?, ?, 'pending_upload')`,
      [
        orderToken,
        user.id,
        paymentMethod,
        JSON.stringify(pricing.items),
        pricing.totalUsd,
      ]
    );

    logSecurityEvent("order_created", {
      userId: user.id,
      paymentMethod,
      totalUsd: pricing.totalUsd,
      itemCount: pricing.items.length,
    });

    return NextResponse.json(
      {
        ok: true,
        orderToken,
        payUrl: `/pay/${orderToken}`,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { error: "Failed to create order." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
