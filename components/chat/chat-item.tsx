"use client";

import dynamic from "next/dynamic";
import { format } from "date-fns";
import { MoreHorizontal, Pencil, SmilePlus, Trash } from "lucide-react";
import Image from "next/image";
import { memo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { MessageWithMember } from "@/types/server";
import { useModal } from "@/hooks/use-modal-store";

const EmojiPicker = dynamic(() => import("@/components/emoji-picker"), { ssr: false });

interface ChatItemProps {
  message: MessageWithMember;
  currentMemberId?: string;
}

function isReactionMap(value: unknown): value is Record<string, string[]> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export const ChatItem = memo(function ChatItem({ message, currentMemberId }: ChatItemProps) {
  const { onOpen } = useModal();
  const [reacting, setReacting] = useState(false);
  const isOwner = currentMemberId === message.member_id;
  const reactions = isReactionMap(message.reactions) ? message.reactions : {};

  async function addReaction(emoji: string) {
    if (!emoji) return;
    setReacting(false);
    const res = await fetch(`/api/messages/${message.id}/react`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji }),
    });
    if (!res.ok) toast.error("Could not update reaction");
  }

  return (
    <article className="group flex gap-3 px-4 py-2 hover:bg-muted/50">
      <UserAvatar src={message.member.profile.image_url} name={message.member.profile.name} className="h-10 w-10" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold">{message.member.profile.name}</span>
          <time className="text-xs text-muted-foreground">{format(new Date(message.created_at), "PP p")}</time>
        </div>
        {message.file_url && (
          <div className="relative mt-2 h-48 w-72 max-w-full overflow-hidden rounded-md border">
            <Image src={message.file_url} alt="Attachment" fill sizes="288px" className="object-cover" />
          </div>
        )}
        <p className={message.deleted ? "text-sm italic text-muted-foreground" : "whitespace-pre-wrap text-sm"}>
          {message.content}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {Object.entries(reactions).map(([emoji, users]) =>
            users.length > 0 ? (
              <button key={emoji} className="rounded-md border px-1.5 py-0.5 text-xs">
                {emoji} {users.length}
              </button>
            ) : null
          )}
        </div>
      </div>
      {!message.deleted && (
        <div className="flex opacity-0 transition group-hover:opacity-100">
          <Button size="icon" variant="ghost" onClick={() => setReacting((value) => !value)}>
            <SmilePlus className="h-4 w-4" />
          </Button>
          {isOwner && (
            <Button size="icon" variant="ghost" onClick={() => onOpen("deleteMessage", { message })}>
              <Trash className="h-4 w-4" />
            </Button>
          )}
          {isOwner && (
            <Button size="icon" variant="ghost" onClick={() => toast.info("Inline editing can be added here.")}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          <Button size="icon" variant="ghost">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      )}
      {reacting && (
        <div className="absolute right-12 z-20">
          <EmojiPicker onChange={addReaction} />
        </div>
      )}
    </article>
  );
});
