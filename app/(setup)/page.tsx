import { redirect } from "next/navigation";
import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { NavigationSidebar } from "@/components/navigation/navigation-sidebar";
import { ServerSidebar } from "@/components/server/server-sidebar";
import { Button } from "@/components/ui/button";
import {
  DEMO_CHANNEL_ID,
  DEMO_MEMBER_ID,
  DEMO_SERVER_ID,
  demoChannels,
  demoMembers,
  demoServer,
  isSupabaseConfigured,
} from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export default async function SetupPage() {
  if (!isSupabaseConfigured()) {
    const channel = demoChannels[0];
    if (!channel) redirect("/login");
    return (
      <div className="h-full">
        <NavigationSidebar />
        <main className="h-full pl-[72px]">
          <ServerSidebar server={demoServer} channels={demoChannels} members={demoMembers} role="ADMIN" />
          <div className="h-full md:pl-60">
            <div className="flex h-full flex-col">
              <ChatHeader channel={channel} />
              <ChatMessages
                channelId={DEMO_CHANNEL_ID}
                channelName={channel.name}
                currentMemberId={DEMO_MEMBER_ID}
              />
              <ChatInput channelId={DEMO_CHANNEL_ID} memberId={DEMO_MEMBER_ID} name={channel.name} />
            </div>
          </div>
        </main>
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

  const { data: member } = await supabase
    .from("members")
    .select("server_id")
    .eq("profile_id", profile.id)
    .limit(1)
    .single();

  if (member?.server_id) redirect(`/servers/${member.server_id}`);

  return (
    <main className="flex h-full items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold">Create your first server</h1>
        <p className="mt-2 text-sm text-muted-foreground">You need a server before channels and realtime chat can start.</p>
        <CreateServerModal />
        <Button className="mt-4" asChild>
          <a href="?create=server">Open create server</a>
        </Button>
      </div>
    </main>
  );
}
