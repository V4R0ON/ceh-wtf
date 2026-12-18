import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, generateCsrfToken, getClientIp } from "@/lib/security";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`csrf:${ip}`, 60, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const token = generateCsrfToken();
    const res = NextResponse.json(
      { csrfToken: token },
      { headers: { "Cache-Control": "no-store" } }
    );
    res.cookies.set("viagra_csrf", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 30,
    });
    return res;
  } catch (err) {
    console.error("CSRF generation error:", err);
    return NextResponse.json(
      { error: "Security token service unavailable." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
