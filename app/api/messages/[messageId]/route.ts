import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/demo";
import { deleteDemoMessage } from "@/lib/demo-messages";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { editMessageSchema } from "@/lib/validations";

type Params = { params: Promise<{ messageId: string }> };

async function getMessageAccess(messageId: string) {
  const auth = await requireProfile();
  if ("error" in auth) return { error: auth.error };
  const { data: message } = await auth.supabase
    .from("messages")
    .select("id, member_id, channel_id, channel:channels(server_id)")
    .eq("id", messageId)
    .single();
  if (!message) return { error: new NextResponse("Not found", { status: 404 }) };
  const serverId = message.channel[0]?.server_id;
  if (!serverId) return { error: new NextResponse("Not found", { status: 404 }) };
  const { data: member } = await auth.supabase
    .from("members")
    .select("id, role")
    .eq("server_id", serverId)
    .eq("profile_id", auth.profile.id)
    .single();
  if (!member) return { error: new NextResponse("Forbidden", { status: 403 }) };
  return { auth, message, member };
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    if (!isSupabaseConfigured()) {
      const { messageId } = await params;
      const parsed = editMessageSchema.safeParse(await req.json());
      if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });
      return NextResponse.json({ id: messageId, content: parsed.data.content });
    }

    const { messageId } = await params;
    const access = await getMessageAccess(messageId);
    if ("error" in access) return access.error;
    if (access.member.id !== access.message.member_id) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    const body = await req.json();
    const parsed = editMessageSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("messages")
      .update({ content: parsed.data.content, updated_at: new Date().toISOString() })
      .eq("id", messageId)
      .select(
        "id, content, file_url, member_id, channel_id, deleted, reactions, created_at, updated_at, member:members(id, role, profile:profiles(id, name, image_url, email))"
      )
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("MESSAGE_PATCH", error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    if (!isSupabaseConfigured()) {
      const { messageId } = await params;
      return NextResponse.json(deleteDemoMessage(messageId));
    }

    const { messageId } = await params;
    const access = await getMessageAccess(messageId);
    if ("error" in access) return access.error;
    if (access.member.id !== access.message.member_id && !["ADMIN", "MODERATOR"].includes(access.member.role)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("messages")
      .update({ content: "This message has been deleted.", file_url: null, deleted: true })
      .eq("id", messageId)
      .select(
        "id, content, file_url, member_id, channel_id, deleted, reactions, created_at, updated_at, member:members(id, role, profile:profiles(id, name, image_url, email))"
      )
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("MESSAGE_DELETE", error);
  }
}
