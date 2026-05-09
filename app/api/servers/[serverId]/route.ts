import { NextResponse } from "next/server";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { editServerSchema } from "@/lib/validations";

type Params = { params: Promise<{ serverId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { serverId } = await params;

    const body = await req.json();
    const parsed = editServerSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const { data: member } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member || member.role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("servers")
      .update({ name: parsed.data.name, image_url: parsed.data.imageUrl || null })
      .eq("id", serverId)
      .select("id, name, image_url, invite_code, profile_id, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("SERVER_PATCH", error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { serverId } = await params;

    const { data: member } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!member || member.role !== "ADMIN") return new NextResponse("Forbidden", { status: 403 });

    const serviceClient = createServiceClient();
    const { error } = await serviceClient.from("servers").delete().eq("id", serverId);
    if (error) throw error;
    return NextResponse.json({ id: serverId });
  } catch (error) {
    return internalError("SERVER_DELETE", error);
  }
}
