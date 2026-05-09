import { NextResponse } from "next/server";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { createChannelSchema } from "@/lib/validations";

type Params = { params: Promise<{ channelId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { channelId } = await params;
    const body = await req.json();
    const parsed = createChannelSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const { data: channel } = await auth.supabase
      .from("channels")
      .select("id, server_id")
      .eq("id", channelId)
      .single();
    if (!channel) return new NextResponse("Not found", { status: 404 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", channel.server_id)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member || !["ADMIN", "MODERATOR"].includes(member.role)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("channels")
      .update({ name: parsed.data.name, type: parsed.data.type })
      .eq("id", channelId)
      .select("id, name, type, profile_id, server_id, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("CHANNEL_PATCH", error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { channelId } = await params;

    const { data: channel } = await auth.supabase
      .from("channels")
      .select("id, name, server_id")
      .eq("id", channelId)
      .single();
    if (!channel) return new NextResponse("Not found", { status: 404 });
    if (channel.name === "general") return new NextResponse("Cannot delete general", { status: 400 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", channel.server_id)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member || !["ADMIN", "MODERATOR"].includes(member.role)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { error } = await serviceClient.from("channels").delete().eq("id", channelId);
    if (error) throw error;
    return NextResponse.json({ id: channelId });
  } catch (error) {
    return internalError("CHANNEL_DELETE", error);
  }
}
