import { ModeToggle } from "@/components/mode-toggle";
import { NavigationAction } from "@/components/navigation/navigation-action";
import { NavigationItem } from "@/components/navigation/navigation-item";
import { ScrollArea } from "@/components/ui/scroll-area";
import { demoServer, isSupabaseConfigured } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

export async function NavigationSidebar() {
  if (!isSupabaseConfigured()) {
    return (
      <aside className="fixed inset-y-0 z-30 flex w-[72px] flex-col items-center gap-3 border-r bg-background py-3">
        <NavigationAction />
        <ScrollArea className="w-full flex-1">
          <div className="flex flex-col items-center gap-3">
            <NavigationItem id={demoServer.id} name={demoServer.name} imageUrl={demoServer.image_url} />
          </div>
        </ScrollArea>
        <ModeToggle />
      </aside>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("id").eq("user_id", user.id).single()
    : { data: null };
  const { data: servers } = profile
    ? await supabase
        .from("members")
        .select("server:servers(id, name, image_url)")
        .eq("profile_id", profile.id)
    : { data: [] };

  return (
    <aside className="fixed inset-y-0 z-30 flex w-[72px] flex-col items-center gap-3 border-r bg-background py-3">
      <NavigationAction />
      <ScrollArea className="w-full flex-1">
        <div className="flex flex-col items-center gap-3">
          {(servers ?? []).map((entry) => {
            const server = Array.isArray(entry.server) ? entry.server[0] : entry.server;
            if (!server) return null;
            return <NavigationItem key={server.id} id={server.id} name={server.name} imageUrl={server.image_url} />;
          })}
        </div>
      </ScrollArea>
      <ModeToggle />
    </aside>
  );
}
