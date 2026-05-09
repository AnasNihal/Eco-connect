"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ServerFormModal } from "@/components/modals/modal-shell";
import { useModal } from "@/hooks/use-modal-store";

export function CreateServerModal() {
  const router = useRouter();
  const { isOpen, type, onClose } = useModal();
  return (
    <ServerFormModal
      open={isOpen && type === "createServer"}
      title="Create server"
      description="Give your community a name and image."
      onClose={onClose}
      onSubmit={async (data) => {
        const res = await fetch("/api/servers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error("Failed");
        const server = (await res.json()) as { id: string };
        toast.success("Server created");
        router.push(`/servers/${server.id}`);
        router.refresh();
      }}
    />
  );
}
