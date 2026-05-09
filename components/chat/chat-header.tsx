"use client";

import dynamic from "next/dynamic";
import { Hash, Mic, Search, Video } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Channel } from "@/types/server";

const MediaRoom = dynamic(() => import("@/components/media-room"), { ssr: false });

export function ChatHeader({ channel }: { channel: Channel }) {
  const [mediaOpen, setMediaOpen] = useState(channel.type !== "TEXT");
  const Icon = useMemo(() => (channel.type === "TEXT" ? Hash : channel.type === "AUDIO" ? Mic : Video), [channel.type]);

  return (
    <>
      <header className="flex h-12 items-center gap-3 border-b px-4">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold">{channel.name}</h1>
        {channel.type !== "TEXT" && (
          <Button size="sm" variant="outline" onClick={() => setMediaOpen((value) => !value)}>
            {mediaOpen ? "Hide room" : "Join room"}
          </Button>
        )}
        <div className="relative hidden w-56 md:block">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="h-9 pl-8" placeholder="Search" />
        </div>
      </header>
      {mediaOpen && channel.type !== "TEXT" && (
        <div className="h-[calc(100vh-3rem)]">
          <MediaRoom chatId={channel.id} audio video={channel.type === "VIDEO"} />
        </div>
      )}
    </>
  );
}
