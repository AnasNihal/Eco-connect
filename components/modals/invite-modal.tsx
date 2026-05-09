"use client";

import { Copy, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useModal } from "@/hooks/use-modal-store";
import { useOrigin } from "@/hooks/use-origin";

export function InviteModal() {
  const router = useRouter();
  const origin = useOrigin();
  const { isOpen, type, data, onClose } = useModal();
  const server = data.server;
  const inviteUrl = server ? `${origin}/invite/${server.invite_code}` : "";
  return (
    <Dialog open={isOpen && type === "invite"} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite people</DialogTitle>
          <DialogDescription>Share this link with people you want to add.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Input readOnly value={inviteUrl} />
          <Button size="icon" onClick={() => navigator.clipboard.writeText(inviteUrl).then(() => toast.success("Copied"))}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={async () => {
              if (!server) return;
              const res = await fetch(`/api/servers/${server.id}/invite-code`, { method: "PATCH" });
              if (res.ok) {
                toast.success("Invite refreshed");
                router.refresh();
              }
            }}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
