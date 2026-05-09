"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function DeleteChannelModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const channel = data.channel;
  return (
    <ConfirmModal
      open={isOpen && type === "deleteChannel"}
      title="Delete channel"
      description={`Delete #${channel?.name ?? "channel"}?`}
      actionLabel="Delete"
      onClose={onClose}
      onConfirm={async () => {
        if (!channel) return;
        const res = await fetch(`/api/channels/${channel.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed");
        toast.success("Channel deleted");
        router.refresh();
      }}
    />
  );
}
