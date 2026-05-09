import { NavigationSidebar } from "@/components/navigation/navigation-sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full">
      <NavigationSidebar />
      <main className="h-full pl-[72px]">{children}</main>
    </div>
  );
}
