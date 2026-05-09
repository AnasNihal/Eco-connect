"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function LeaveServerModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const server = data.server;
  return (
    <ConfirmModal
      open={isOpen && type === "leaveServer"}
      title="Leave server"
      description={`Leave ${server?.name ?? "this server"}?`}
      actionLabel="Leave"
      onClose={onClose}
      onConfirm={async () => {
        if (!server) return;
        const res = await fetch(`/api/servers/${server.id}/leave`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed");
        toast.success("Server left");
        router.push("/");
        router.refresh();
      }}
    />
  );
}
