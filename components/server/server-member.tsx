"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { memo } from "react";
import { UserAvatar } from "@/components/user-avatar";
import type { MemberWithProfile } from "@/types/server";

const roleIcon = {
  ADMIN: ShieldAlert,
  MODERATOR: ShieldCheck,
  GUEST: null,
};

export const MemberItem = memo(function MemberItem({
  member,
  serverId,
}: {
  member: MemberWithProfile;
  serverId: string;
}) {
  const Icon = roleIcon[member.role];
  const online = member.profile.status !== "invisible";
  return (
    <Link href={`/servers/${serverId}`} className="flex h-9 items-center gap-2 rounded-md px-2 text-sm hover:bg-accent">
      <div className="relative">
        <UserAvatar src={member.profile.image_url} name={member.profile.name} className="h-7 w-7" />
        <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-background ${online ? "bg-emerald-500" : "bg-zinc-400"}`} />
      </div>
      <span className="min-w-0 flex-1 truncate">{member.profile.name}</span>
      {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
    </Link>
  );
});
