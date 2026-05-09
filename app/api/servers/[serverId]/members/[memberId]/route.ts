import { NextResponse } from "next/server";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";
import { memberRoleSchema } from "@/lib/validations";

type Params = { params: Promise<{ serverId: string; memberId: string }> };

export async function PATCH(req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { serverId, memberId } = await params;
    const body = await req.json();
    const parsed = memberRoleSchema.safeParse(body);
    if (!parsed.success) return new NextResponse(parsed.error.message, { status: 400 });

    const { data: currentMember } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!currentMember || currentMember.role !== "ADMIN") {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { data, error } = await serviceClient
      .from("members")
      .update({ role: parsed.data.role })
      .eq("id", memberId)
      .eq("server_id", serverId)
      .select("id, role, profile_id, server_id, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return internalError("MEMBER_PATCH", error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { serverId, memberId } = await params;

    const { data: currentMember } = await auth.supabase
      .from("members")
      .select("id, role")
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id)
      .single();
    if (!currentMember || currentMember.role !== "ADMIN" || currentMember.id === memberId) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const serviceClient = createServiceClient();
    const { error } = await serviceClient.from("members").delete().eq("id", memberId).eq("server_id", serverId);
    if (error) throw error;
    return NextResponse.json({ id: memberId });
  } catch (error) {
    return internalError("MEMBER_DELETE", error);
  }
}
