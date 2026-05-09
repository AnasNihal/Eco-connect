"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ServerSectionProps {
  label: string;
  action?: () => void;
}

export function ServerSection({ label, action }: ServerSectionProps) {
  return (
    <div className="mt-4 flex items-center justify-between px-2 text-xs font-semibold uppercase text-muted-foreground">
      <span>{label}</span>
      {action && (
        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={action}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
