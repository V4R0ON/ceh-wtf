import crypto from "crypto";
import type { NextRequest } from "next/server";

const CSRF_MAX_AGE_MS = 30 * 60 * 1000;
const RATE_MAP_MAX_KEYS = 10_000;
const ENC_V1_PREFIX = "enc:v1:";
const ENC_V2_PREFIX = "enc:v2:";

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("Server configuration error: AUTH_SECRET is missing or too short.");
  }
  return secret;
}

function getEncryptionKeyV1(): Buffer {
  return crypto.createHash("sha256").update(`data-enc-v1:${getAuthSecret()}`).digest();
}

function getEncryptionKeyV2(): Buffer | null {
  const dedicated = process.env.DATA_ENCRYPTION_KEY;
  if (!dedicated || dedicated.length < 16) return null;
  return crypto.createHash("sha256").update(`data-enc-v2:${dedicated}`).digest();
}

export function encryptSensitive(plaintext: string): string {
  if (!plaintext) return plaintext;
  if (plaintext.startsWith(ENC_V2_PREFIX) || plaintext.startsWith(ENC_V1_PREFIX)) {
    return plaintext;
  }
  const v2Key = getEncryptionKeyV2();
  const key = v2Key || getEncryptionKeyV1();
  const prefix = v2Key ? ENC_V2_PREFIX : ENC_V1_PREFIX;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${prefix}${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSensitive(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const isV2 = value.startsWith(ENC_V2_PREFIX);
  const isV1 = value.startsWith(ENC_V1_PREFIX);
  if (!isV2 && !isV1) return value;

  try {
    const key = isV2 ? getEncryptionKeyV2() : getEncryptionKeyV1();
    if (!key) return null;
    const prefix = isV2 ? ENC_V2_PREFIX : ENC_V1_PREFIX;
    const rest = value.slice(prefix.length);
    const parts = rest.split(":");
    if (parts.length !== 3) return null;
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

// Bounded in-memory sliding-window rate limiter (defense-in-depth alongside Cloudflare WAF)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function pruneRateMap(now: number) {
  if (rateMap.size < RATE_MAP_MAX_KEYS) return;
  for (const [k, v] of rateMap.entries()) {
    if (now > v.resetAt) rateMap.delete(k);
  }
  if (rateMap.size >= RATE_MAP_MAX_KEYS) {
    const excess = rateMap.size - Math.floor(RATE_MAP_MAX_KEYS * 0.8);
    let removed = 0;
    for (const k of rateMap.keys()) {
      rateMap.delete(k);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function checkRateLimit(key: string, maxRequests = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  pruneRateMap(now);
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp.slice(0, 64);
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 64);
  return "127.0.0.1";
}

export function getAppOrigin(req: NextRequest): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") {
    return "https://ceh.wtf";
  }
  return req.nextUrl.origin;
}

export function verifySameOrigin(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const originHeader = req.headers.get("origin");
  if (!originHeader) {
    // Allow non-browser same-origin requests only when no cross-site hint is present
    return !secFetchSite || secFetchSite === "same-origin" || secFetchSite === "none";
  }

  try {
    const reqOrigin = new URL(originHeader).origin;
    const allowed = new Set<string>([
      getAppOrigin(req),
      "https://ceh.wtf",
      "https://www.ceh.wtf",
    ]);
    if (process.env.NODE_ENV !== "production") {
      allowed.add(req.nextUrl.origin);
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(reqOrigin)) {
        return true;
      }
    }
    return allowed.has(reqOrigin);
  } catch {
    return false;
  }
}

export function generateCsrfToken(): string {
  const nonce = crypto.randomBytes(24).toString("hex");
  const ts = Date.now().toString(36);
  const payload = `${nonce}.${ts}`;
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyCsrfToken(
  token: string | null | undefined,
  cookieToken: string | null | undefined
): boolean {
  if (!token || !cookieToken) return false;
  if (token.length > 200 || cookieToken.length > 200) return false;

  const parts = token.split(".");
  let payload = "";
  let sig = "";

  if (parts.length === 3) {
    const [nonce, tsStr, s] = parts;
    const ts = parseInt(tsStr, 36);
    if (!Number.isFinite(ts) || Date.now() - ts > CSRF_MAX_AGE_MS || ts > Date.now() + 60_000) {
      return false;
    }
    payload = `${nonce}.${tsStr}`;
    sig = s;
  } else if (parts.length === 2) {
    // Backwards compatibility for pre-existing CSRF cookies issued prior to deploy
    payload = parts[0];
    sig = parts[1];
  } else {
    return false;
  }

  let expectedSig: string;
  try {
    expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(payload)
      .digest("hex");
  } catch {
    return false;
  }

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  const c = Buffer.from(token, "utf8");
  const d = Buffer.from(cookieToken, "utf8");

  if (a.length !== b.length || c.length !== d.length) return false;
  return crypto.timingSafeEqual(a, b) && crypto.timingSafeEqual(c, d);
}

export function verifyCsrfRequest(req: NextRequest, bodyToken?: string | null): boolean {
  if (!verifySameOrigin(req)) return false;
  const headerToken = req.headers.get("x-csrf-token") || bodyToken || null;
  const cookieToken = req.cookies.get("viagra_csrf")?.value || null;
  return verifyCsrfToken(headerToken, cookieToken);
}

export function generatePkceVerifier(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function generatePkceChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function hashSha256(value: string | Buffer): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

const ALERT_EVENTS = new Set([
  "oauth_state_invalid",
  "oauth_unverified_email",
  "admin_csrf_failed",
  "admin_role_changed",
  "admin_key_generation_failed",
  "seller_key_missing",
  "turnstile_secret_missing",
  "proof_duplicate_rejected",
  "order_create_rate_limited",
]);

export function logSecurityEvent(
  event: string,
  meta: Record<string, string | number | boolean | null | undefined>
) {
  // Never log secrets, session tokens, payment codes, or license keys.
  const entry = {
    ts: new Date().toISOString(),
    level: "security",
    event,
    ...meta,
  };
  console.info(JSON.stringify(entry));

  // Optional webhook alerting (active only when SECURITY_ALERT_WEBHOOK_URL is configured)
  const webhookUrl = process.env.SECURITY_ALERT_WEBHOOK_URL;
  if (webhookUrl && webhookUrl.startsWith("https://") && ALERT_EVENTS.has(event)) {
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `[ceh.wtf security] ${event} (${entry.ts})`,
      }),
      signal: AbortSignal.timeout(4_000),
    }).catch(() => {});
  }
}
