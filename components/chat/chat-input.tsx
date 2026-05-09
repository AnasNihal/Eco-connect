"use client";

import dynamic from "next/dynamic";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Send } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/client";
import { useCurrentProfile } from "@/hooks/use-current-profile";
import { useModal } from "@/hooks/use-modal-store";

const EmojiPicker = dynamic(() => import("@/components/emoji-picker"), { ssr: false });

export function ChatInput({
  channelId,
  memberId,
  name,
}: {
  channelId: string;
  memberId: string;
  name: string;
}) {
  const [content, setContent] = useState("");
  const [typingNames, setTypingNames] = useState<string[]>([]);
  const { data: profile } = useCurrentProfile();
  const { onOpen } = useModal();
  const queryClient = useQueryClient();
  const supabase = useMemo(() => createClient(), []);
  const typingChannel = useMemo(() => supabase.channel(`typing:${channelId}`), [channelId, supabase]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    typingChannel
      .on("presence", { event: "sync" }, () => {
        const state = typingChannel.presenceState<{ name: string; typing: boolean }>();
        const names = Object.values(state)
          .flat()
          .filter((presence) => presence.typing && presence.name !== profile?.name)
          .map((presence) => presence.name);
        setTypingNames([...new Set(names)]);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(typingChannel);
    };
  }, [profile?.name, supabase, typingChannel]);

  function markTyping() {
    if (!isSupabaseConfigured()) return;

    void typingChannel.track({ user_id: profile?.id ?? memberId, name: profile?.name ?? "Someone", typing: true });
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      void typingChannel.track({ user_id: profile?.id ?? memberId, name: profile?.name ?? "Someone", typing: false });
    }, 1500);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) return;
    const body = { content, channelId, memberId };
    setContent("");
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) toast.error("Message failed to send");
    else queryClient.invalidateQueries({ queryKey: ["messages", channelId] });
    if (isSupabaseConfigured()) {
      void typingChannel.track({ user_id: profile?.id ?? memberId, name: profile?.name ?? "Someone", typing: false });
    }
  }

  return (
    <div className="border-t p-4">
      {typingNames.length > 0 && (
        <p className="mb-2 text-xs text-muted-foreground">
          {typingNames.slice(0, 3).join(", ")} {typingNames.length === 1 ? "is" : "are"} typing...
        </p>
      )}
      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label="Add attachment"
          onClick={() => onOpen("messageFile", { query: { channelId, memberId } })}
        >
          <Plus className="h-5 w-5" />
        </Button>
        <Input
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            markTyping();
          }}
          placeholder={`Message #${name}`}
        />
        <EmojiPicker onChange={(emoji) => setContent((value) => `${value}${emoji}`)} />
        <Button type="submit" size="icon" aria-label="Send message">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
