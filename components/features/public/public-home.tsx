"use client";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { MetricRow } from "@/components/shared/metric-row";
import { PageHeading } from "@/components/shared/page-heading";
import { usePublicDistricts, usePublicSummary } from "@/hooks/api/use-public";
import { formatNumber } from "@/lib/ui/format";
import { ApiError } from "@/lib/api/error";

const chartConfig: ChartConfig = {
  total_rtlh: { label: "RTLH", color: "var(--chart-1)" },
  kuota: { label: "Kuota", color: "var(--chart-3)" },
};

function DistrictChart() {
  const query = usePublicDistricts();
  const rows = query.data?.data.per_kecamatan ?? [];
  if (query.isPending) return <DataLoading chart />;
  if (query.isError && !(query.error instanceof ApiError && query.error.status === 404)) return <DataError error={query.error} retry={() => void query.refetch()} />;
  if (!rows.length) return <DataEmpty description="Rincian kecamatan belum tersedia pada publikasi aktif." action={<Button variant="outline" onClick={() => void query.refetch()}>Muat ulang</Button>} />;
  return <div className="flex flex-col gap-6">
    <ChartContainer config={chartConfig} className="h-[340px] w-full">
      <BarChart accessibilityLayer data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="kecamatan" tickLine={false} axisLine={false} tickMargin={10} tick={{ fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} width={35} tick={{ fontSize: 12 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="total_rtlh" fill="var(--color-total_rtlh)" radius={2} />
        <Bar dataKey="kuota" fill="var(--color-kuota)" radius={2} />
      </BarChart>
    </ChartContainer>
    <div className="overflow-x-auto rounded-md border"><table className="w-full text-sm"><caption className="sr-only">Ringkasan data per kecamatan</caption><thead className="bg-muted/50"><tr><th className="px-4 py-3 text-left font-medium">Kecamatan</th><th className="px-4 py-3 text-right font-medium">RTLH</th><th className="px-4 py-3 text-right font-medium">Kuota</th></tr></thead><tbody>{rows.map(row => <tr key={row.kecamatan} className="border-t"><th scope="row" className="px-4 py-3 text-left font-normal">{row.kecamatan}</th><td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.total_rtlh)}</td><td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.kuota)}</td></tr>)}</tbody></table></div>
  </div>;
}

export function PublicHome() {
  const summary = usePublicSummary();
  const metric = summary.data?.data;
  const year = metric?.tahun;
  const title = year ? `Prioritas bedah rumah ${year}` : "Prioritas bedah rumah";
  return <div className="page-stack"><PageHeading title={title} description="Informasi publik dari publikasi program yang telah disetujui." />
    {summary.isPending ? <DataLoading /> : summary.isError && !(summary.error instanceof ApiError && summary.error.status === 404) ? <DataError error={summary.error} retry={() => void summary.refetch()} /> : metric ? <>
      {metric.is_dummy && <p className="border-l-2 border-primary px-4 py-2 text-xs text-muted-foreground">Data contoh · bukan angka resmi program.</p>}
      <MetricRow data={metric} prominent />
      <Card><CardHeader><CardTitle>Per kecamatan</CardTitle></CardHeader><CardContent><DistrictChart /></CardContent></Card>
    </> : <DataEmpty description="Belum ada angka program yang disetujui untuk ditampilkan." action={<Button asChild><a href="/informasi">Baca informasi program</a></Button>} />}
  </div>;
}
