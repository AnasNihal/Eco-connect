import { redirect } from "next/navigation";
import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { DEMO_CHANNEL_ID, DEMO_MEMBER_ID, DEMO_SERVER_ID, demoChannels, isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ serverId: string }> };

export default async function ServerPage({ params }: Params) {
  const { serverId } = await params;
  if (!isSupabaseConfigured() || serverId === DEMO_SERVER_ID) {
    const channel = demoChannels[0];
    if (!channel) redirect("/");
    return (
      <div className="flex h-full flex-col">
        <ChatHeader channel={channel} />
        <ChatMessages
          channelId={DEMO_CHANNEL_ID}
          channelName={channel.name}
          currentMemberId={DEMO_MEMBER_ID}
        />
        <ChatInput channelId={DEMO_CHANNEL_ID} memberId={DEMO_MEMBER_ID} name={channel.name} />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: channel } = await supabase
    .from("channels")
    .select("id")
    .eq("server_id", serverId)
    .eq("name", "general")
    .single();
  if (channel) redirect(`/servers/${serverId}/channels/${channel.id}`);
  return (
    <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
      No channels found.
    </div>
  );
}
