"use client";

import "@livekit/components-styles";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/demo";

interface MediaRoomProps {
  chatId: string;
  video: boolean;
  audio: boolean;
}

export function MediaRoom({ chatId, video, audio }: MediaRoomProps) {
  const [token, setToken] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const username = `user-${crypto.randomUUID()}`;
    const url = new URL("/api/livekit", window.location.origin);
    url.searchParams.set("room", chatId);
    url.searchParams.set("username", username);
    fetch(url)
      .then((res) => res.json())
      .then((data: { token?: string }) => setToken(data.token ?? ""))
      .catch(() => setToken(""));
  }, [chatId]);

  if (!isSupabaseConfigured()) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        LiveKit preview is disabled until real LiveKit credentials are added.
      </div>
    );
  }

  if (!token) return <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Joining room...</div>;

  return (
    <LiveKitRoom
      data-lk-theme="default"
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      connect
      video={video}
      audio={audio}
      className="h-full"
    >
      <VideoConference />
    </LiveKitRoom>
  );
}

export default MediaRoom;
