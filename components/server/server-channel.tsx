"use client";

import { Hash, Mic, Video } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { memo } from "react";
import type { Channel, MemberFormRole } from "@/types/server";
import { cn } from "@/lib/utils";

const iconMap = {
  TEXT: Hash,
  AUDIO: Mic,
  VIDEO: Video,
};

interface ServerChannelProps {
  channel: Channel;
  serverId: string;
  role?: MemberFormRole;
}

export const ServerChannel = memo(function ServerChannel({ channel, serverId }: ServerChannelProps) {
  const params = useParams<{ channelId?: string }>();
  const Icon = iconMap[channel.type];
  return (
    <Link
      href={`/servers/${serverId}/channels/${channel.id}`}
      className={cn(
        "group flex h-8 items-center gap-2 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
        params?.channelId === channel.id && "bg-accent text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="truncate">{channel.name}</span>
    </Link>
  );
});
