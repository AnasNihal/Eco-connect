import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const metadata = data.user.user_metadata;
      const name = typeof metadata.name === "string" ? metadata.name : data.user.email ?? "Eco user";
      const imageUrl =
        typeof metadata.avatar_url === "string"
          ? metadata.avatar_url
          : typeof metadata.picture === "string"
            ? metadata.picture
            : null;

      await supabase.from("profiles").upsert(
        {
          user_id: data.user.id,
          name,
          email: data.user.email ?? "",
          image_url: imageUrl,
        },
        { onConflict: "user_id" }
      );

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login`);
}
