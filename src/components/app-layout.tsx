import { Sidebar } from "@/components/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { getActiveClubMembership } from "@/lib/auth-helpers";

export async function AppLayout({ children }: { children: React.ReactNode }) {
  const clubCtx = await getActiveClubMembership();

  return (
    <div className="flex h-screen">
      <Sidebar
        permissions={clubCtx?.permissions ?? []}
        clubName={clubCtx?.clubName}
        clubLogoUrl={clubCtx?.clubLogoUrl}
      />
      <main className="flex-1 overflow-auto">
        <div className="p-6">{children}</div>
      </main>
      <Toaster />
    </div>
  );
}
