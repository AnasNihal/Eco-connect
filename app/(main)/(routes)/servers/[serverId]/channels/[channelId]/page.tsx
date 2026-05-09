import { notFound, redirect } from "next/navigation";
import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import type { Channel } from "@/types/server";
import {
  DEMO_CHANNEL_ID,
  DEMO_MEMBER_ID,
  DEMO_SERVER_ID,
  demoChannels,
  isSupabaseConfigured,
} from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ serverId: string; channelId: string }> };

export default async function ChannelPage({ params }: Params) {
  const { serverId, channelId } = await params;
  if (!isSupabaseConfigured() || serverId === DEMO_SERVER_ID) {
    const channel = demoChannels.find((item) => item.id === channelId) ?? demoChannels[0];
    if (!channel) notFound();
    return (
      <div className="flex h-full flex-col">
        <ChatHeader channel={channel} />
        {channel.type === "TEXT" && (
          <>
            <ChatMessages channelId={DEMO_CHANNEL_ID} channelName={channel.name} currentMemberId={DEMO_MEMBER_ID} />
            <ChatInput channelId={DEMO_CHANNEL_ID} memberId={DEMO_MEMBER_ID} name={channel.name} />
          </>
        )}
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileResult, channelResult] = await Promise.all([
    supabase.from("profiles").select("id").eq("user_id", user.id).single(),
    supabase
      .from("channels")
      .select("id, name, type, profile_id, server_id, created_at, updated_at")
      .eq("id", channelId)
      .eq("server_id", serverId)
      .single(),
  ]);
  if (!profileResult.data || !channelResult.data) notFound();

  const { data: member } = await supabase
    .from("members")
    .select("id")
    .eq("profile_id", profileResult.data.id)
    .eq("server_id", serverId)
    .single();
  if (!member) redirect("/");

  const channel = channelResult.data as Channel;
  return (
    <div className="flex h-full flex-col">
      <ChatHeader channel={channel} />
      {channel.type === "TEXT" && (
        <>
          <ChatMessages channelId={channel.id} channelName={channel.name} currentMemberId={member.id} />
          <ChatInput channelId={channel.id} memberId={member.id} name={channel.name} />
        </>
      )}
    </div>
  );
}
