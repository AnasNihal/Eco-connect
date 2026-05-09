import { NextResponse } from "next/server";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";

type Params = { params: Promise<{ serverId: string }> };

export async function PATCH(_req: Request, { params }: Params) {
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

    const inviteCode = crypto.randomUUID();
    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("servers")
      .update({ invite_code: inviteCode })
      .eq("id", serverId)
      .select("id, name, image_url, invite_code, profile_id, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("INVITE_CODE_PATCH", error);
  }
}
