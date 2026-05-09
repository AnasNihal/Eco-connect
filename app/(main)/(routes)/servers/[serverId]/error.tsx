"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">Could not load this server.</p>
        <Button className="mt-3" onClick={reset}>
          Retry
        </Button>
      </div>
    </div>
  );
}
