"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { getDashboardItems } from "@/lib/ui/dashboard";
export { canAccessDashboardPath, dashboardTitles } from "@/lib/ui/dashboard";

export function DashboardNavigation({ role, onNavigate }: { role: "ADMIN" | "PETUGAS"; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav aria-label="Menu dashboard" className="flex flex-col gap-1">
    {getDashboardItems(role).map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={onNavigate} aria-current={pathname === href ? "page" : undefined}
      className={cn("relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring", pathname === href ? "bg-muted font-medium text-accent-foreground before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-primary" : "text-muted-foreground")}
    ><Icon aria-hidden size={18} />{label}</Link>)}
  </nav>;
}
