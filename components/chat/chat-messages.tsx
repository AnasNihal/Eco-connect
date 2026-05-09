"use client";

import { Loader2 } from "lucide-react";
import { useMemo, useRef } from "react";
import { VariableSizeList } from "react-window";
import { ChatItem } from "@/components/chat/chat-item";
import { ChatWelcome } from "@/components/chat/chat-welcome";
import { Button } from "@/components/ui/button";
import { useChatMessages } from "@/hooks/use-chat-messages";
import { useChatRealtime } from "@/hooks/use-chat-realtime";
import { useChatScroll } from "@/hooks/use-chat-scroll";
import type { MessageWithMember } from "@/types/server";

interface ChatMessagesProps {
  channelId: string;
  channelName: string;
  currentMemberId?: string;
}

export function ChatMessages({ channelId, channelName, currentMemberId }: ChatMessagesProps) {
  const queryKey = useMemo(() => ["messages", channelId], [channelId]);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useChatMessages({ channelId });
  useChatRealtime({ channelId, queryKey });

  const chatRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const messages = useMemo(
    () => [...(data?.pages.flatMap((page) => page.messages) ?? [])].reverse(),
    [data]
  );

  useChatScroll({
    chatRef,
    bottomRef,
    shouldLoadMore: !!hasNextPage && !isFetchingNextPage,
    loadMore: () => void fetchNextPage(),
    count: messages.length,
  });

  if (status === "pending") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div ref={chatRef} className="flex-1 overflow-y-auto">
      <div className="flex justify-center py-4">
        {hasNextPage && (
          <Button size="sm" variant="outline" onClick={() => void fetchNextPage()} disabled={isFetchingNextPage}>
            {isFetchingNextPage ? "Loading..." : "Load previous"}
          </Button>
        )}
      </div>
      <ChatWelcome name={channelName} />
      {messages.length > 100 ? (
        <VariableSizeList
          height={Math.min(720, Math.max(360, messages.length * 76))}
          itemCount={messages.length}
          itemSize={(index) => (messages[index]?.file_url ? 280 : 92)}
          width="100%"
        >
          {({ index, style }) => (
            <div style={style}>
              <ChatItem message={messages[index] as MessageWithMember} currentMemberId={currentMemberId} />
            </div>
          )}
        </VariableSizeList>
      ) : (
        messages.map((message) => (
          <ChatItem key={message.id} message={message} currentMemberId={currentMemberId} />
        ))
      )}
      <div ref={bottomRef} />
    </div>
  );
}
