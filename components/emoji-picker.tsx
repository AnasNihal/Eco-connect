"use client";

import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { Smile } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type Emoji = { native?: string };

export function EmojiPicker({ onChange }: { onChange: (emoji: string) => void }) {
  return (
    <Popover>
      <PopoverTrigger type="button" className="rounded-md p-2 text-muted-foreground hover:text-foreground">
        <Smile className="h-5 w-5" />
        <span className="sr-only">Add emoji</span>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto border-none p-0">
        <Picker data={data} onEmojiSelect={(emoji: Emoji) => onChange(emoji.native ?? "")} theme="auto" />
      </PopoverContent>
    </Popover>
  );
}

export default EmojiPicker;
