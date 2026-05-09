import { redirect } from "next/navigation";
import { ServerSidebar } from "@/components/server/server-sidebar";
import type { Channel, Member, MemberWithProfile, Server } from "@/types/server";
import { DEMO_SERVER_ID, demoChannels, demoMembers, demoServer, isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ serverId: string }> };

export default async function ServerLayout({ children, params }: { children: React.ReactNode } & Params) {
  const { serverId } = await params;
  if (!isSupabaseConfigured() || serverId === DEMO_SERVER_ID) {
    return (
      <div className="h-full">
        <ServerSidebar server={demoServer} channels={demoChannels} members={demoMembers} role="ADMIN" />
        <main className="h-full md:pl-60">{children}</main>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .single();
  if (!profile) redirect("/login");

  const [serverResult, channelsResult, membersResult, currentMemberResult] = await Promise.all([
    supabase
      .from("servers")
      .select("id, name, image_url, invite_code, profile_id, created_at, updated_at")
      .eq("id", serverId)
      .single(),
    supabase
      .from("channels")
      .select("id, name, type, profile_id, server_id, created_at, updated_at")
      .eq("server_id", serverId)
      .order("created_at", { ascending: true }),
    supabase
      .from("members")
      .select("id, role, profile_id, server_id, created_at, updated_at, profile:profiles(id, name, image_url, email, status)")
      .eq("server_id", serverId),
    supabase
      .from("members")
      .select("id, role, profile_id, server_id, created_at, updated_at")
      .eq("server_id", serverId)
      .eq("profile_id", profile.id)
      .single(),
  ]);

  if (!serverResult.data || !currentMemberResult.data) redirect("/");

  const members = (membersResult.data ?? []) as unknown as MemberWithProfile[];

  return (
    <div className="h-full">
      <ServerSidebar
        server={serverResult.data as Server}
        channels={(channelsResult.data ?? []) as Channel[]}
        members={members}
        role={(currentMemberResult.data as Member).role}
      />
      <main className="h-full md:pl-60">{children}</main>
    </div>
  );
}
