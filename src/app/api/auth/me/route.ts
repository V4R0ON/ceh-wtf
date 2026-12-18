import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";

export async function GET(req: NextRequest) {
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
