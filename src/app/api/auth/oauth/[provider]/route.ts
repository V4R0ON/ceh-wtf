import { NextRequest, NextResponse } from "next/server";
import { generateCsrfToken } from "@/lib/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = req.nextUrl.origin;
  const state = generateCsrfToken();

  let authUrl = "";
  if (provider === "discord") {
    const clientId = process.env.DISCORD_CLIENT_ID || "";
    const redirectUri = `${origin}/api/auth/callback/discord`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "identify email",
      state,
    });
    authUrl = `https://discord.com/api/oauth2/authorize?${params.toString()}`;
  } else if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const redirectUri = `${origin}/api/auth/callback/google`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "select_account",
    });
    authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  } else {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  const res = NextResponse.redirect(authUrl);
  res.cookies.set("viagra_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return res;
}
