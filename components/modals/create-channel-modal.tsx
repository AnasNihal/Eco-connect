"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChannelFormModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function CreateChannelModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const server = data.server;
  return (
    <ChannelFormModal
      open={isOpen && type === "createChannel"}
      title="Create channel"
      description="Add a new place to talk."
      onClose={onClose}
      onSubmit={async (payload) => {
        if (!server) return;
        const res = await fetch("/api/channels", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, serverId: server.id }) });
        if (!res.ok) throw new Error("Failed");
        toast.success("Channel created");
        router.refresh();
      }}
    />
  );
}
