import { NextResponse } from "next/server";
import { DEMO_MEMBER_ID, isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export async function requireProfile() {
  const supabase = await createClient();
  if (!isSupabaseConfigured()) {
    return {
      supabase,
      user: { id: "demo-user", email: "demo@eco-connect.local" },
      profile: {
        id: "demo-profile",
        user_id: "demo-user",
        name: "Demo User",
        image_url: null,
        email: "demo@eco-connect.local",
        status: "online",
        created_at: new Date(0).toISOString(),
        updated_at: new Date(0).toISOString(),
        member_id: DEMO_MEMBER_ID,
      },
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: new NextResponse("Unauthorized", { status: 401 }) };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, user_id, name, image_url, email, status, created_at, updated_at")
    .eq("user_id", user.id)
    .single();

  if (!profile) {
    return { error: new NextResponse("Profile not found", { status: 404 }) };
  }

  return { supabase, user, profile };
}

export function internalError(routeName: string, error: unknown) {
  console.error(`[${routeName}]`, error);
  return new NextResponse("Internal Server Error", { status: 500 });
}
