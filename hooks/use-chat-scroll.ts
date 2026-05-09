"use client";

import { useEffect } from "react";

interface UseChatScrollProps {
  chatRef: React.RefObject<HTMLDivElement | null>;
  bottomRef: React.RefObject<HTMLDivElement | null>;
  shouldLoadMore: boolean;
  loadMore: () => void;
  count: number;
}

export function useChatScroll({
  chatRef,
  bottomRef,
  shouldLoadMore,
  loadMore,
  count,
}: UseChatScrollProps) {
  useEffect(() => {
    const topDiv = chatRef.current;
    if (!topDiv) return;

    const handleScroll = () => {
      const scrollTop = topDiv.scrollTop;
      if (scrollTop === 0 && shouldLoadMore) loadMore();
    };

    topDiv.addEventListener("scroll", handleScroll);
    return () => topDiv.removeEventListener("scroll", handleScroll);
  }, [chatRef, shouldLoadMore, loadMore]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [bottomRef, count]);
}
