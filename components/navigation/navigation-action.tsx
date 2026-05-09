"use client";

import { Plus } from "lucide-react";
import { ActionTooltip } from "@/components/action-tooltip";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal-store";

export function NavigationAction() {
  const { onOpen } = useModal();
  return (
    <ActionTooltip label="Create server" side="right">
      <Button size="icon" variant="ghost" onClick={() => onOpen("createServer")} className="h-12 w-12 rounded-2xl">
        <Plus className="h-5 w-5" />
      </Button>
    </ActionTooltip>
  );
}
