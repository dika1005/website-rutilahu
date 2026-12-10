"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileSpreadsheet, House, LayoutDashboard, ShieldCheck, Users } from "lucide-react";
import { cn } from "cn";

export const dashboardTitles: Record<string, string> = {
  "/dashboard": "Dashboard", "/dashboard/unggah": "Unggah data", "/dashboard/rumah": "Urutan rumah",
  "/dashboard/publikasi": "Persetujuan publikasi", "/dashboard/akun": "Kelola akun",
};
const home = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard };
const staffItems = [home, { href: "/dashboard/unggah", label: "Unggah data", icon: FileSpreadsheet }, { href: "/dashboard/rumah", label: "Urutan rumah", icon: House }];
const adminItems = [home, { href: "/dashboard/publikasi", label: "Publikasi", icon: ShieldCheck }, { href: "/dashboard/akun", label: "Kelola akun", icon: Users }];
export function canAccessDashboardPath(role: "ADMIN" | "PETUGAS", pathname: string) {
  return (role === "ADMIN" ? adminItems : staffItems).some(item => item.href === pathname);
}
export function DashboardNavigation({ role, onNavigate }: { role: "ADMIN" | "PETUGAS"; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav aria-label="Menu dashboard" className="flex flex-col gap-1">
    {(role === "ADMIN" ? adminItems : staffItems).map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined}
      className={cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring", pathname === href ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground")}
    ><Icon aria-hidden size={18} />{label}</Link>)}
  </nav>;
}
