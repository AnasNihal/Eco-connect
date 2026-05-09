"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserAvatar } from "@/components/user-avatar";
import { useModal } from "@/hooks/use-modal-store";

export function MembersModal() {
  const { isOpen, type, data, onClose } = useModal();
  return (
    <Dialog open={isOpen && type === "members"} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Members</DialogTitle>
          <DialogDescription>{data.members?.length ?? 0} members in this server.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-80">
          <div className="space-y-2">
            {data.members?.map((member) => (
              <div key={member.id} className="flex items-center gap-3 rounded-md border p-2">
                <UserAvatar src={member.profile.image_url} name={member.profile.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{member.profile.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.profile.email}</p>
                </div>
                <span className="text-xs text-muted-foreground">{member.role}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
