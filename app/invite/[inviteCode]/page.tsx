import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/service";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ inviteCode: string }> };

export default async function InvitePage({ params }: Params) {
  const { inviteCode } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/invite/${inviteCode}`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .single();
  if (!profile) redirect("/login");

  const { data: server } = await supabase
    .from("servers")
    .select("id")
    .eq("invite_code", inviteCode)
    .single();
  if (!server) redirect("/");

  const serviceClient = createServiceClient();
  await serviceClient
    .from("members")
    .upsert({ profile_id: profile.id, server_id: server.id, role: "GUEST" }, { onConflict: "profile_id,server_id" });

  redirect(`/servers/${server.id}`);
}
