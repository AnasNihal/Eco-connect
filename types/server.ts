import type { ChannelType, Database, MemberRole, UserStatus } from "@/types/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Server = Database["public"]["Tables"]["servers"]["Row"];
export type Channel = Database["public"]["Tables"]["channels"]["Row"];
export type Member = Database["public"]["Tables"]["members"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];

export type MemberWithProfile = Member & {
  profile: Pick<Profile, "id" | "name" | "image_url" | "email" | "status">;
};

export type MessageWithMember = Message & {
  member: Pick<Member, "id" | "role"> & {
    profile: Pick<Profile, "id" | "name" | "image_url" | "email">;
  };
};

export type ServerWithMembersWithProfiles = Server & {
  members: MemberWithProfile[];
  channels: Channel[];
};

export type ChannelFormType = ChannelType;
export type MemberFormRole = MemberRole;
export type ProfileStatus = UserStatus;
