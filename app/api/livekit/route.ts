import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/demo";
import { createLivekitToken } from "@/lib/livekit";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const room = searchParams.get("room");
  const username = searchParams.get("username");

  if (!room || !username) {
    return new NextResponse("Missing room or username", { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ token: "demo-livekit-token" });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  return NextResponse.json({ token: await createLivekitToken(room, username) });
}
