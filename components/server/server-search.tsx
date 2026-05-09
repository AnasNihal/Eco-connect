"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function ServerSearch({ onSearch }: { onSearch?: (value: string) => void }) {
  return (
    <div className="relative px-2">
      <Search className="absolute left-5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input className="h-9 pl-9" placeholder="Search messages" onChange={(event) => onSearch?.(event.target.value)} />
    </div>
  );
}
