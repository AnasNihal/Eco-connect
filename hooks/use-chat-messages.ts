"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { MessagesPage } from "@/types/realtime";

const MESSAGES_BATCH = 25;

interface UseMessagesProps {
  channelId: string;
}

export function useChatMessages({ channelId }: UseMessagesProps) {
  return useInfiniteQuery<MessagesPage>({
    queryKey: ["messages", channelId],
    queryFn: async ({ pageParam }) => {
      const url = new URL("/api/messages", window.location.origin);
      url.searchParams.set("channelId", channelId);
      url.searchParams.set("limit", String(MESSAGES_BATCH));
      if (pageParam) url.searchParams.set("cursor", String(pageParam));

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json() as Promise<MessagesPage>;
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    initialPageParam: undefined,
  });
}
