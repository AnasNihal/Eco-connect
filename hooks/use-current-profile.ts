"use client";

import { useQuery } from "@tanstack/react-query";
import { isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/client";

export function useCurrentProfile() {
  const supabase = createClient();

  return useQuery({
    queryKey: ["current-profile"],
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return {
          id: "demo-profile",
          user_id: "demo-user",
          name: "Demo User",
          image_url: null,
          email: "demo@eco-connect.local",
          status: "online",
          created_at: new Date(0).toISOString(),
          updated_at: new Date(0).toISOString(),
        };
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, user_id, name, image_url, email, status, created_at, updated_at")
        .eq("user_id", user.id)
        .single();
      if (error) throw error;
      return data;
    },
  });
}
