import type { ProgramCounts, PublicCount } from "@/types/public";
import { formatNumber } from "@/lib/ui/format";
const labels = [{ key: "total_rtlh", label: "Jumlah RTLH", unit: "rumah" }, { key: "kuota", label: "Kuota bantuan", unit: "rumah" }, { key: "realisasi", label: "Realisasi", unit: "rumah" }] as const;
export function MetricRow({ data, prominent = false }: { data?: ProgramCounts<PublicCount>; prominent?: boolean }) {
  return <dl className={`grid ${prominent ? "grid-cols-[repeat(3,minmax(max-content,1fr))] overflow-x-auto" : "grid-cols-3"} border-y py-6 sm:py-8`}>{labels.map(({ key, label, unit }, index) => <div key={key} className={`flex min-w-0 flex-col gap-3 ${prominent ? "px-1" : "px-3"} text-right sm:px-6 ${index ? "border-l" : "pl-0"}`}>
    <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt><dd className={`tabular-nums ${prominent ? "font-heading text-[2.5rem] leading-none" : "text-xl font-medium"}`}>{data ? formatNumber(data[key]) : "…"}</dd><dd className="text-xs text-muted-foreground">{unit}</dd>
  </div>)}</dl>;
}
