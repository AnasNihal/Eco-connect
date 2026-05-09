import { Hash } from "lucide-react";

export function ChatWelcome({ name }: { name: string }) {
  return (
    <div className="px-4 pb-6">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Hash className="h-8 w-8" />
      </div>
      <h2 className="text-2xl font-bold">Welcome to #{name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">This is the beginning of the channel.</p>
    </div>
  );
}
