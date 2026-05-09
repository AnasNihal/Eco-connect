import type { Channel, MemberWithProfile, Server } from "@/types/server";

export const DEMO_SERVER_ID = "demo";
export const DEMO_CHANNEL_ID = "demo-general";
export const DEMO_MEMBER_ID = "demo-member";

export function isSupabaseConfigured() {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project") &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes("your-anon-key")
  );
}

export const demoServer: Server = {
  id: DEMO_SERVER_ID,
  name: "Eco Connect Demo",
  image_url: null,
  invite_code: "demo-invite",
  profile_id: "demo-profile",
  created_at: new Date(0).toISOString(),
  updated_at: new Date(0).toISOString(),
};

export const demoChannels: Channel[] = [
  {
    id: DEMO_CHANNEL_ID,
    name: "general",
    type: "TEXT",
    profile_id: "demo-profile",
    server_id: DEMO_SERVER_ID,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "demo-audio",
    name: "standup",
    type: "AUDIO",
    profile_id: "demo-profile",
    server_id: DEMO_SERVER_ID,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "demo-video",
    name: "project-room",
    type: "VIDEO",
    profile_id: "demo-profile",
    server_id: DEMO_SERVER_ID,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
];

export const demoMembers: MemberWithProfile[] = [
  {
    id: DEMO_MEMBER_ID,
    role: "ADMIN",
    profile_id: "demo-profile",
    server_id: DEMO_SERVER_ID,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
    profile: {
      id: "demo-profile",
      name: "Demo User",
      image_url: null,
      email: "demo@eco-connect.local",
      status: "online",
    },
  },
  {
    id: "demo-member-2",
    role: "MODERATOR",
    profile_id: "demo-profile-2",
    server_id: DEMO_SERVER_ID,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
    profile: {
      id: "demo-profile-2",
      name: "Mira Patel",
      image_url: null,
      email: "mira@eco-connect.local",
      status: "away",
    },
  },
];
