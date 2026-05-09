import type { MessageWithMember } from "@/types/server";

export type TypingPresence = {
  user_id: string;
  name: string;
  typing: boolean;
};

export type OnlinePresence = {
  user_id: string;
  profile_id: string;
  status: "online" | "away" | "dnd" | "invisible";
};

export type MessagesPage = {
  messages: MessageWithMember[];
  nextCursor: string | null;
};
