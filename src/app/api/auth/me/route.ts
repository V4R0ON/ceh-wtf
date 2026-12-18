import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`auth_me:${ip}`, 120, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json(
      { user: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    {
      user: {
        provider: user.provider,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
