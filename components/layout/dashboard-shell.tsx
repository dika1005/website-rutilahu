"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileSpreadsheet, Home, LogOut, Menu, ShieldCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DataLoading } from "@/components/shared/data-state";
import { useCurrentUser, useLogout } from "@/hooks/api/use-auth";
import { useApiSession } from "@/hooks/api/use-api-session";
import { toast } from "sonner";

const commonItems = [{ href: "/dashboard/unggah", label: "Unggah data", icon: FileSpreadsheet }, { href: "/dashboard/rumah", label: "Urutan rumah", icon: Home }];
const adminItems = [{ href: "/dashboard/publikasi", label: "Publikasi", icon: ShieldCheck }, { href: "/dashboard/akun", label: "Kelola akun", icon: Users }];
const titles: Record<string, string> = { "/dashboard": "Dasbor", "/dashboard/unggah": "Unggah data", "/dashboard/rumah": "Urutan rumah", "/dashboard/publikasi": "Persetujuan publikasi", "/dashboard/akun": "Kelola akun" };

function Navigation({ role, onNavigate }: { role: "ADMIN" | "PETUGAS"; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = role === "ADMIN" ? adminItems : commonItems;
  return <nav aria-label="Menu dashboard" className="flex flex-col gap-1">{items.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-accent hover:text-gold-ink ${pathname === href ? "bg-accent text-gold-ink" : "text-muted-foreground"}`}><Icon aria-hidden size={18} />{label}</Link>)}</nav>;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = useApiSession();
  const current = useCurrentUser({ enabled: session.isAuthenticated });
  const logout = useLogout();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    if (!session.isAuthenticated || current.isError || !current.data?.data) router.replace("/login");
  }, [current.data?.data, current.isError, router, session.isAuthenticated]);
  if (!session.isAuthenticated) return <DataLoading />;
  if (current.isPending) return <DataLoading />;
  if (current.isError || !current.data?.data) return <DataLoading />;
  const user = current.data.data;
  const title = titles[pathname] ?? "Dasbor";
  const signOut = async () => { try { await logout.mutateAsync(); router.replace("/login"); } catch (error) { toast.error(error instanceof Error ? error.message : "Logout gagal."); } };
  return <div className="flex min-h-dvh bg-muted/20"><aside className="hidden w-64 shrink-0 border-r bg-background lg:flex lg:flex-col"><div className="px-6 py-5"><Brand /></div><Separator /><div className="flex flex-1 flex-col gap-6 p-4"><div><p className="mb-3 px-3 text-xs font-medium uppercase tracking-[.14em] text-muted-foreground">Menu</p><Navigation role={user.role} /></div><div className="mt-auto"><Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground" onClick={signOut} disabled={logout.isPending}><LogOut aria-hidden size={18} />Keluar</Button></div></div></aside>
    <div className="flex min-w-0 flex-1 flex-col"><header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur"><div className="dashboard-width flex min-h-20 items-center justify-between gap-4 py-3"><div className="flex items-center gap-3"><Sheet open={mobileOpen} onOpenChange={setMobileOpen}><SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Buka menu"><Menu aria-hidden /></Button></SheetTrigger><SheetContent side="left" className="w-72"><SheetHeader><SheetTitle><Brand /></SheetTitle></SheetHeader><div className="p-4"><Navigation role={user.role} onNavigate={() => setMobileOpen(false)} /></div></SheetContent></Sheet><div><p className="text-xs text-muted-foreground">Dashboard internal</p><p className="font-heading text-2xl">{title}</p></div></div><div className="flex items-center gap-2"><ThemeToggle /><div className="hidden text-right sm:block"><p className="text-sm font-medium">{user.nama}</p><p className="text-xs text-muted-foreground">{user.role === "ADMIN" ? "Admin" : "Petugas"}</p></div><Button variant="ghost" size="icon" className="lg:hidden" onClick={signOut} aria-label="Keluar"><LogOut aria-hidden /></Button></div></div></header><main className="dashboard-width flex-1">{children}</main></div>
  </div>;
}
