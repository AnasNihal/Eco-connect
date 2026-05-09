import { NextResponse } from "next/server";
import { DEMO_CHANNEL_ID, DEMO_MEMBER_ID, isSupabaseConfigured } from "@/lib/demo";
import { addDemoMessage, getDemoMessages } from "@/lib/demo-messages";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { sendMessageSchema } from "@/lib/validations";

const MESSAGES_BATCH = 25;

export async function GET(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      const { searchParams } = new URL(req.url);
      const channelId = searchParams.get("channelId");
      if (channelId !== DEMO_CHANNEL_ID) {
        return NextResponse.json({ messages: [], nextCursor: null });
      }

      return NextResponse.json({ messages: getDemoMessages(), nextCursor: null });
    }

    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { searchParams } = new URL(req.url);
    const channelId = searchParams.get("channelId");
    const cursor = searchParams.get("cursor");
    const search = searchParams.get("search");

    if (!channelId) return new NextResponse("Missing channelId", { status: 400 });

    const { data: channel } = await auth.supabase
      .from("channels")
      .select("id, server_id")
      .eq("id", channelId)
      .single();
    if (!channel) return new NextResponse("Not found", { status: 404 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id")
      .eq("server_id", channel.server_id)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member) return new NextResponse("Forbidden", { status: 403 });

    let query = auth.supabase
      .from("messages")
      .select(
        "id, content, file_url, member_id, channel_id, deleted, reactions, created_at, updated_at, member:members(id, role, profile:profiles(id, name, image_url, email))"
      )
      .eq("channel_id", channelId)
      .order("created_at", { ascending: false })
      .limit(MESSAGES_BATCH + 1);

    if (cursor) query = query.lt("created_at", cursor);
    if (search) query = query.textSearch("content", search);

    const { data: messages, error } = await query;
    if (error) throw error;

    let nextCursor: string | null = null;
    if (messages && messages.length > MESSAGES_BATCH) {
      nextCursor = messages[MESSAGES_BATCH]?.created_at ?? null;
      messages.pop();
    }

    return NextResponse.json({ messages: messages ?? [], nextCursor });
  } catch (error) {
    return internalError("MESSAGES_GET", error);
  }
}

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      const body = await req.json();
      const content = typeof body.content === "string" ? body.content.trim() : "";
      const fileUrl = typeof body.fileUrl === "string" ? body.fileUrl : null;
      if (!content) return new NextResponse("Message content required", { status: 400 });
      return NextResponse.json(addDemoMessage(content, fileUrl), {
        status: 201,
      });
    }

    const auth = await requireProfile();
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const { content, fileUrl, channelId, memberId } = parsed.data;
    const { data: channel } = await auth.supabase
      .from("channels")
      .select("id, server_id")
      .eq("id", channelId)
      .single();
    if (!channel) return new NextResponse("Not found", { status: 404 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id")
      .eq("id", memberId)
      .eq("server_id", channel.server_id)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member) return new NextResponse("Forbidden", { status: 403 });

    const serviceClient = createServiceClient();
    const { data: message, error } = await serviceClient
      .from("messages")
      .insert({ content, file_url: fileUrl || null, member_id: memberId, channel_id: channelId })
      .select(
        "id, content, file_url, member_id, channel_id, deleted, reactions, created_at, updated_at, member:members(id, role, profile:profiles(id, name, image_url, email))"
      )
      .single();
    if (error) throw error;

    await serviceClient.from("channel_reads").upsert({
      member_id: memberId,
      channel_id: channelId,
      last_read_at: new Date().toISOString(),
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    return internalError("MESSAGES_POST", error);
  }
}
