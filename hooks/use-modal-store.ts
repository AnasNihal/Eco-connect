"use client";

import { create } from "zustand";
import type { Channel, MemberWithProfile, MessageWithMember, Server } from "@/types/server";

export type ModalType =
  | "createServer"
  | "editServer"
  | "deleteServer"
  | "leaveServer"
  | "invite"
  | "members"
  | "createChannel"
  | "editChannel"
  | "deleteChannel"
  | "messageFile"
  | "deleteMessage";

type ModalData = {
  server?: Server;
  channel?: Channel;
  members?: MemberWithProfile[];
  message?: MessageWithMember;
  apiUrl?: string;
  query?: Record<string, string>;
};

type ModalStore = {
  type: ModalType | null;
  data: ModalData;
  isOpen: boolean;
  onOpen: (type: ModalType, data?: ModalData) => void;
  onClose: () => void;
};

export const useModal = create<ModalStore>((set) => ({
  type: null,
  data: {},
  isOpen: false,
  onOpen: (type, data = {}) => set({ type, data, isOpen: true }),
  onClose: () => set({ type: null, data: {}, isOpen: false }),
}));
