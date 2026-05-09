"use client";

import { toast } from "sonner";
import { ConfirmModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function DeleteMessageModal() {
  const { isOpen, type, data, onClose } = useModal();
  const message = data.message;
  return (
    <ConfirmModal
      open={isOpen && type === "deleteMessage"}
      title="Delete message"
      description="This will hide the message content for everyone."
      actionLabel="Delete"
      onClose={onClose}
      onConfirm={async () => {
        if (!message) return;
        const res = await fetch(`/api/messages/${message.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed");
        toast.success("Message deleted");
      }}
    />
  );
}
