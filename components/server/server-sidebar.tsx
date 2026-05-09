"use client";

import { useMemo, useState } from "react";
import type { Channel, MemberFormRole, MemberWithProfile, Server } from "@/types/server";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ServerChannel } from "@/components/server/server-channel";
import { ServerHeader } from "@/components/server/server-header";
import { MemberItem } from "@/components/server/server-member";
import { ServerSearch } from "@/components/server/server-search";
import { ServerSection } from "@/components/server/server-section";
import { useModal } from "@/hooks/use-modal-store";

export function ServerSidebar({
  server,
  channels,
  members,
  role,
}: {
  server: Server;
  channels: Channel[];
  members: MemberWithProfile[];
  role?: MemberFormRole;
}) {
  const { onOpen } = useModal();
  const [filter, setFilter] = useState("");
  const filteredChannels = useMemo(
    () => channels.filter((channel) => channel.name.toLowerCase().includes(filter.toLowerCase())),
    [channels, filter]
  );

  return (
    <aside className="fixed inset-y-0 left-[72px] z-20 hidden w-60 flex-col border-r bg-muted/30 md:flex">
      <ServerHeader server={server} role={role} members={members} />
      <div className="py-3">
        <ServerSearch onSearch={setFilter} />
      </div>
      <ScrollArea className="flex-1 px-2">
        <ServerSection label="Text channels" action={role === "ADMIN" || role === "MODERATOR" ? () => onOpen("createChannel", { server }) : undefined} />
        <div className="mt-2 space-y-1">
          {filteredChannels.map((channel) => (
            <ServerChannel key={channel.id} channel={channel} serverId={server.id} role={role} />
          ))}
        </div>
        <ServerSection label="Members" />
        <div className="mt-2 space-y-1 pb-4">
          {members.map((member) => (
            <MemberItem key={member.id} member={member} serverId={server.id} />
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}

export function ServerSidebarSkeleton() {
  return <div className="fixed inset-y-0 left-[72px] hidden w-60 animate-pulse border-r bg-muted/40 md:block" />;
}
