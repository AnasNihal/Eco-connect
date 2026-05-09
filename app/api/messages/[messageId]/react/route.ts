import { NextResponse } from "next/server";
import type { Json } from "@/types/database.types";
import { isSupabaseConfigured } from "@/lib/demo";
import { reactToDemoMessage } from "@/lib/demo-messages";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { messageReactionSchema } from "@/lib/validations";

type Params = { params: Promise<{ messageId: string }> };

type Reactions = Record<string, string[]>;

function normalizeReactions(value: Json | null): Reactions {
  if (!value || Array.isArray(value) || typeof value !== "object") return {};
  const result: Reactions = {};
  Object.entries(value).forEach(([emoji, users]) => {
    if (Array.isArray(users)) {
      result[emoji] = users.filter((user): user is string => typeof user === "string");
    }
  });
  return result;
}

export async function PATCH(req: Request, { params }: Params) {
  try {
    if (!isSupabaseConfigured()) {
      const { messageId } = await params;
      const parsed = messageReactionSchema.safeParse(await req.json());
      if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });
      return NextResponse.json(reactToDemoMessage(messageId, parsed.data.emoji));
    }

    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { messageId } = await params;
    const parsed = messageReactionSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const { data: message } = await auth.supabase
      .from("messages")
      .select("id, reactions, channel:channels(server_id)")
      .eq("id", messageId)
      .single();
    if (!message) return new NextResponse("Not found", { status: 404 });
    const serverId = message.channel[0]?.server_id;
    if (!serverId) return new NextResponse("Not found", { status: 404 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id")
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member) return new NextResponse("Forbidden", { status: 403 });

    const reactions = normalizeReactions(message.reactions);
    const users = new Set(reactions[parsed.data.emoji] ?? []);
    if (users.has(auth.profile.id)) users.delete(auth.profile.id);
    else users.add(auth.profile.id);
    reactions[parsed.data.emoji] = [...users];

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("messages")
      .update({ reactions })
      .eq("id", messageId)
      .select("id, reactions")
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("MESSAGE_REACT_PATCH", error);
  }
}
