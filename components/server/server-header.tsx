"use client";

import { ChevronDown, LogOut, Settings, Trash, UserPlus, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { MemberFormRole, MemberWithProfile, Server } from "@/types/server";
import { useModal } from "@/hooks/use-modal-store";

export function ServerHeader({
  server,
  role,
  members,
}: {
  server: Server;
  role?: MemberFormRole;
  members: MemberWithProfile[];
}) {
  const { onOpen } = useModal();
  const isAdmin = role === "ADMIN";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-12 w-full items-center justify-between border-b px-3 text-sm font-semibold hover:bg-accent">
        <span className="truncate">{server.name}</span>
        <ChevronDown className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem onClick={() => onOpen("invite", { server })}>
          <UserPlus className="mr-2 h-4 w-4" /> Invite people
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onOpen("members", { server, members })}>
          <Users className="mr-2 h-4 w-4" /> Members
        </DropdownMenuItem>
        {isAdmin && (
          <>
            <DropdownMenuItem onClick={() => onOpen("editServer", { server })}>
              <Settings className="mr-2 h-4 w-4" /> Server settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => onOpen("deleteServer", { server })}>
              <Trash className="mr-2 h-4 w-4" /> Delete server
            </DropdownMenuItem>
          </>
        )}
        {!isAdmin && (
          <DropdownMenuItem className="text-destructive" onClick={() => onOpen("leaveServer", { server })}>
            <LogOut className="mr-2 h-4 w-4" /> Leave server
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
