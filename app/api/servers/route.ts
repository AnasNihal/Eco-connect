import { NextResponse } from "next/server";
import { demoServer, isSupabaseConfigured } from "@/lib/demo";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { createServerSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    if (!isSupabaseConfigured()) {
      const parsed = createServerSchema.safeParse(await req.json());
      if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });
      return NextResponse.json({ ...demoServer, name: parsed.data.name }, { status: 201 });
    }

    const auth = await requireProfile();
    if ("error" in auth) return auth.error;

    const body = await req.json();
    const parsed = createServerSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const serviceClient = createServiceClient();
    const { data: server, error } = await serviceClient
      .from("servers")
      .insert({
        name: parsed.data.name,
        image_url: parsed.data.imageUrl || null,
        profile_id: auth.profile.id,
      })
      .select("id, name, image_url, invite_code, profile_id, created_at, updated_at")
      .single();
    if (error) throw error;

    const { error: memberError } = await serviceClient.from("members").insert({
      role: "ADMIN",
      profile_id: auth.profile.id,
      server_id: server.id,
    });
    if (memberError) throw memberError;

    const { error: channelError } = await serviceClient.from("channels").insert({
      name: "general",
      type: "TEXT",
      profile_id: auth.profile.id,
      server_id: server.id,
    });
    if (channelError) throw channelError;

    return NextResponse.json(server, { status: 201 });
  } catch (error) {
    return internalError("SERVERS_POST", error);
  }
}
