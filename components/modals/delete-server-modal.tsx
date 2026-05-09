"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function DeleteServerModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const server = data.server;
  return (
    <ConfirmModal
      open={isOpen && type === "deleteServer"}
      title="Delete server"
      description={`Delete ${server?.name ?? "this server"} and all of its channels?`}
      actionLabel="Delete"
      onClose={onClose}
      onConfirm={async () => {
        if (!server) return;
        const res = await fetch(`/api/servers/${server.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed");
        toast.success("Server deleted");
        router.push("/");
        router.refresh();
      }}
    />
  );
}
