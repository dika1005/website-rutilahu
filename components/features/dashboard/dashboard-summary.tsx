import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDashboardItems } from "@/lib/ui/dashboard";
import { formatNumber } from "@/lib/ui/format";
import type { Role } from "@/types/auth";

export function DashboardShortcuts({ role }: { role: Role }) {
  return <nav aria-label="Akses cepat" className="grid overflow-hidden rounded-lg border bg-card md:grid-cols-3">
    {getDashboardItems(role).slice(1).map(({ href, label, description, icon: Icon }) => <Link key={href} href={href} className="group flex gap-4 border-b p-5 transition-colors last:border-0 hover:bg-accent/50 md:border-b-0 md:border-r sm:p-6">
      <Icon aria-hidden className="mt-1 size-5 shrink-0 text-gold-ink" />
      <div className="flex min-w-0 flex-1 flex-col gap-2"><span className="font-medium">{label}</span><span className="hidden text-sm leading-6 text-muted-foreground sm:block">{description}</span></div>
      <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-gold-ink" />
    </Link>)}
  </nav>;
}

export function DashboardMetrics({ items }: { items: { label: string; value: number; description: string }[] }) {
  return <dl className="grid grid-cols-3 gap-4 border-y py-6 sm:gap-8">
    {items.map(item => <div key={item.label} className="flex flex-col gap-2">
      <dt className="text-xs text-muted-foreground sm:text-sm">{item.label}</dt>
      <dd className="font-heading text-3xl leading-none tabular-nums sm:text-4xl">{formatNumber(item.value)}</dd>
      <dd className="hidden text-xs leading-5 text-muted-foreground sm:block">{item.description}</dd>
    </div>)}
  </dl>;
}
