import { NextResponse } from "next/server";
import { internalError, requireProfile } from "@/lib/api";
import { createServiceClient } from "@/lib/supabase/service";

type Params = { params: Promise<{ serverId: string }> };

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const auth = await requireProfile();
    if ("error" in auth) return auth.error;
    const { serverId } = await params;

    const { data: server } = await auth.supabase
      .from("servers")
      .select("profile_id")
      .eq("id", serverId)
      .single();
    if (!server) return new NextResponse("Not found", { status: 404 });
    if (server.profile_id === auth.profile.id) {
      return new NextResponse("Owners cannot leave their own server", { status: 400 });
    }

    const serviceClient = createServiceClient();
    const { error } = await serviceClient
      .from("members")
      .delete()
      .eq("server_id", serverId)
      .eq("profile_id", auth.profile.id);
    if (error) throw error;
    return NextResponse.json({ id: serverId });
  } catch (error) {
    return internalError("SERVER_LEAVE_DELETE", error);
  }
}
