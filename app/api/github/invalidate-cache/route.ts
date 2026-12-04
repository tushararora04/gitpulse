import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/authOptions";
import { invalidateCache } from "@/lib/cache/cacheService";

export async function POST() {
  const session = await auth();

  if (!session || !session.user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  await invalidateCache(session.user.id);

  return NextResponse.json({ success: true });
}
