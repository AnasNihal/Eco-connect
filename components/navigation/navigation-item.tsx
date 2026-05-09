"use client";

import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavigationItemProps {
  id: string;
  name: string;
  imageUrl?: string | null;
}

export const NavigationItem = memo(function NavigationItem({ id, name, imageUrl }: NavigationItemProps) {
  const params = useParams<{ serverId?: string }>();
  const active = params?.serverId === id;
  return (
    <Link
      href={`/servers/${id}`}
      className={cn("relative flex h-12 w-12 items-center justify-center rounded-2xl bg-muted transition hover:rounded-xl", active && "rounded-xl bg-primary text-primary-foreground")}
    >
      {imageUrl ? (
        <Image src={imageUrl} alt={name} fill sizes="48px" className="rounded-[inherit] object-cover" />
      ) : (
        <span className="text-sm font-semibold">{name.slice(0, 2).toUpperCase()}</span>
      )}
      <span className="sr-only">{name}</span>
    </Link>
  );
});
