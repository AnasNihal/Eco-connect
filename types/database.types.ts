export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type MemberRole = "ADMIN" | "MODERATOR" | "GUEST";
export type ChannelType = "TEXT" | "AUDIO" | "VIDEO";
export type UserStatus = "online" | "away" | "dnd" | "invisible";

type Row<T> = T & Record<string, unknown>;
type Insert<T> = Partial<T> & Record<string, unknown>;
type Update<T> = Partial<T> & Record<string, unknown>;
type Table<T> = {
  Row: Row<T>;
  Insert: Insert<T>;
  Update: Update<T>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
          id: string;
          user_id: string;
          name: string;
          image_url: string | null;
          email: string;
          status: UserStatus | null;
          created_at: string;
          updated_at: string;
        }>;
      servers: Table<{
          id: string;
          name: string;
          image_url: string | null;
          invite_code: string;
          profile_id: string;
          created_at: string;
          updated_at: string;
        }>;
      members: Table<{
          id: string;
          role: MemberRole;
          profile_id: string;
          server_id: string;
          created_at: string;
          updated_at: string;
        }>;
      channels: Table<{
          id: string;
          name: string;
          type: ChannelType;
          profile_id: string;
          server_id: string;
          created_at: string;
          updated_at: string;
        }>;
      messages: Table<{
          id: string;
          content: string;
          file_url: string | null;
          member_id: string;
          channel_id: string;
          deleted: boolean;
          reactions: Json | null;
          created_at: string;
          updated_at: string;
        }>;
      conversations: Table<{
          id: string;
          member_one_id: string;
          member_two_id: string;
          created_at: string;
        }>;
      direct_messages: Table<{
          id: string;
          content: string;
          file_url: string | null;
          member_id: string;
          conversation_id: string;
          deleted: boolean;
          created_at: string;
          updated_at: string;
        }>;
      channel_reads: Table<{
          member_id: string;
          channel_id: string;
          last_read_at: string;
        }>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      member_role: MemberRole;
      channel_type: ChannelType;
    };
    CompositeTypes: Record<string, never>;
  };
};
