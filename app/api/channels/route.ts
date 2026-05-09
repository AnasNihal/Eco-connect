import { NextResponse } from "next/server";
import { demoChannels, isSupabaseConfigured } from "@/lib/demo";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { createChannelSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      const parsed = createChannelSchema.safeParse(await req.json());
      if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });
      return NextResponse.json(
        { ...demoChannels[0], id: crypto.randomUUID(), name: parsed.data.name, type: parsed.data.type },
        { status: 201 }
      );
    }

    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const body = await req.json();
    const parsed = createChannelSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });
    if (!parsed.data.serverId) return new NextResponse("Missing serverId", { status: 400 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", parsed.data.serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member || !["ADMIN", "MODERATOR"].includes(member.role)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("channels")
      .insert({
        name: parsed.data.name,
        type: parsed.data.type,
        profile_id: auth.profile.id,
        server_id: parsed.data.serverId,
      })
      .select("id, name, type, profile_id, server_id, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return internalError("CHANNELS_POST", error);
  }
}
