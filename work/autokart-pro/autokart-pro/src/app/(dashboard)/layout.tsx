import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { getCurrentUser } from "@/lib/currentUser";

export default async function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header shopName={user?.shopName ?? "Your Shop"} ownerName={user?.name ?? "Owner"} />
        <main className="flex-1 px-4 py-5 pb-24 lg:px-6 lg:pb-6">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
