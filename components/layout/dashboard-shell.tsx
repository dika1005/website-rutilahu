"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { DashboardNavigation, canAccessDashboardPath, dashboardTitles } from "./dashboard-navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { useCurrentUser, useLogout } from "@/hooks/api/use-auth";
import { useApiSession } from "@/hooks/api/use-api-session";
import { toast } from "sonner";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = useApiSession();
  const current = useCurrentUser();
  const logout = useLogout();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    if (session.isReady && !session.isAuthenticated) router.replace("/login");
  }, [router, session.isAuthenticated, session.isReady]);
  if (!session.isReady || !session.isAuthenticated || current.isPending) return <DataLoading />;
  if (current.isError) return <main className="public-width"><DataError error={current.error} retry={() => void current.refetch()} /></main>;
  const user = current.data.data;
  const title = dashboardTitles[pathname] ?? "Dashboard";
  const signOut = async () => {
    try { await logout.mutateAsync(); router.replace("/login"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Logout gagal."); }
  };
  const signOutButton = <Button variant="ghost" className="w-full justify-start" onClick={signOut} disabled={logout.isPending}><LogOut aria-hidden data-icon="inline-start" />Keluar</Button>;
  return <div className="flex min-h-dvh bg-muted/20 lg:pl-64">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 overflow-y-auto border-r bg-background lg:flex lg:flex-col" aria-label="Sidebar dashboard">
      <div className="px-6 py-5"><Brand /></div><Separator />
      <div className="flex flex-1 flex-col gap-6 p-4"><DashboardNavigation role={user.role} /><div className="mt-auto flex flex-col gap-2"><Button asChild variant="ghost" className="w-full justify-start"><Link href="/"><ArrowUpRight aria-hidden data-icon="inline-start" />Halaman publik</Link></Button>{signOutButton}</div></div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="dashboard-width flex min-h-20 items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Buka menu"><Menu aria-hidden /></Button></SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col overflow-y-auto">
                <SheetHeader><SheetTitle>Menu dashboard</SheetTitle></SheetHeader>
                <div className="flex flex-1 flex-col gap-6 p-4"><Brand /><DashboardNavigation role={user.role} onNavigate={() => setMobileOpen(false)} /><div className="mt-auto">{signOutButton}</div></div>
              </SheetContent>
            </Sheet>
            <div><p className="text-xs text-muted-foreground">Dashboard internal</p><p className="font-heading text-2xl">{title}</p></div>
          </div>
          <div className="flex items-center gap-2"><ThemeToggle /><div className="hidden text-right sm:block"><p className="text-sm font-medium">{user.nama}</p><p className="text-xs text-muted-foreground">{user.role === "ADMIN" ? "Admin" : "Petugas"}</p></div><Button variant="ghost" size="icon" className="lg:hidden" onClick={signOut} disabled={logout.isPending} aria-label="Keluar"><LogOut aria-hidden /></Button></div>
        </div>
      </header>
      <main className="dashboard-width flex-1">{canAccessDashboardPath(user.role, pathname) ? children : <DataEmpty title="Akses terbatas" description="Halaman ini tidak tersedia untuk role akun Anda." action={<Button asChild><Link href="/dashboard">Kembali ke dashboard</Link></Button>} />}</main>
    </div>
  </div>;
}
