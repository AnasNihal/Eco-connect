"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ServerFormModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function EditServerModal() {
  const router = useRouter();
  const { isOpen, type, data, onClose } = useModal();
  const server = data.server;
  return (
    <ServerFormModal
      open={isOpen && type === "editServer"}
      title="Edit server"
      description="Update the server details."
      defaultName={server?.name}
      defaultImageUrl={server?.image_url ?? ""}
      onClose={onClose}
      onSubmit={async (payload) => {
        if (!server) return;
        const res = await fetch(`/api/servers/${server.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error("Failed");
        toast.success("Server updated");
        router.refresh();
      }}
    />
  );
}
