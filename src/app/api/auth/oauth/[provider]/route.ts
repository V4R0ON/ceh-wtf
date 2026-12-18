import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  generateCsrfToken,
  generatePkceChallenge,
  generatePkceVerifier,
  getAppOrigin,
  getClientIp,
} from "@/lib/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`oauth_init:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Too many authentication attempts." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { provider } = await context.params;
  const origin = getAppOrigin(req);

  let state: string;
  try {
    state = generateCsrfToken();
  } catch (err) {
    console.error("OAuth state error:", err);
    return NextResponse.json(
      { error: "Authentication service misconfigured." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const pkceVerifier = generatePkceVerifier();
  const pkceChallenge = generatePkceChallenge(pkceVerifier);

  let authUrl = "";
  if (provider === "discord") {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const clientSecret = process.env.DISCORD_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: "Discord OAuth is not configured." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    const redirectUri = `${origin}/api/auth/callback/discord`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "identify email",
      state,
      code_challenge: pkceChallenge,
      code_challenge_method: "S256",
    });
    authUrl = `https://discord.com/api/oauth2/authorize?${params.toString()}`;
  } else if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: "Google OAuth is not configured." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    const redirectUri = `${origin}/api/auth/callback/google`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
      code_challenge: pkceChallenge,
      code_challenge_method: "S256",
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else {
    return NextResponse.json(
      { error: "Unsupported provider" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.redirect(authUrl);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set("viagra_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  res.cookies.set("viagra_oauth_pkce", pkceVerifier, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return res;
}
