"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChannelFormModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function EditChannelModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const channel = data.channel;
  return (
    <ChannelFormModal
      open={isOpen && type === "editChannel"}
      title="Edit channel"
      description="Update channel details."
      defaultName={channel?.name}
      defaultType={channel?.type}
      onClose={onClose}
      onSubmit={async (payload) => {
        if (!channel) return;
        const res = await fetch(`/api/channels/${channel.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error("Failed");
        toast.success("Channel updated");
        router.refresh();
      }}
    />
  );
}
