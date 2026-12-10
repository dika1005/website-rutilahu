"use client";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { usePublicDistricts } from "@/hooks/api/use-public";
import { ApiError } from "@/lib/api/error";
import { formatNumber } from "@/lib/ui/format";
import { Button } from "@/components/ui/button";

const chartConfig: ChartConfig = {
  total_rtlh: { label: "RTLH", color: "var(--chart-1)" },
  kuota: { label: "Kuota", color: "var(--chart-3)" },
};

export function PublicDistrictSection() {
  const query = usePublicDistricts();
  const rows = query.data?.data.per_kecamatan ?? [];

  return <section id="sebaran" className="scroll-mt-28 grid gap-6 border-t pt-8 sm:pt-10 lg:grid-cols-[minmax(15rem,.55fr)_minmax(0,1.45fr)] lg:gap-12">
    <div className="flex flex-col gap-3">
      <h2 className="text-3xl leading-tight sm:text-4xl">Sebaran kebutuhan per kecamatan</h2>
      <p className="max-w-xl text-muted-foreground">Bandingkan jumlah RTLH dan kuota bantuan pada data yang telah disetujui untuk publik.</p>
    </div>
    <div className="min-w-0">
      {query.isPending ? <DataLoading chart /> : query.isError && !(query.error instanceof ApiError && query.error.status === 404) ? <DataError error={query.error} retry={() => void query.refetch()} /> : !rows.length ? <DataEmpty title="Data kecamatan belum tersedia" description="Rincian akan tampil saat publikasi aktif memuat angka per kecamatan." action={<Button variant="outline" onClick={() => void query.refetch()}>Muat ulang</Button>} /> : <div className="flex min-w-0 flex-col gap-5">
        <ChartContainer config={chartConfig} className="h-[320px] w-full">
          <BarChart accessibilityLayer data={rows} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="kecamatan" tickLine={false} axisLine={false} tickMargin={10} tick={{ fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} width={40} tick={{ fontSize: 12 }} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="total_rtlh" fill="var(--color-total_rtlh)" radius={2} />
            <Bar dataKey="kuota" fill="var(--color-kuota)" radius={2} />
          </BarChart>
        </ChartContainer>
        <div className="overflow-x-auto rounded-md border bg-card/75">
          <table className="w-full text-sm">
            <caption className="sr-only">Ringkasan data per kecamatan</caption>
            <thead className="bg-muted/50"><tr><th className="px-4 py-3 text-left font-medium">Kecamatan</th><th className="px-4 py-3 text-right font-medium">RTLH</th><th className="px-4 py-3 text-right font-medium">Kuota</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.kecamatan} className="border-t"><th scope="row" className="px-4 py-3 text-left font-normal">{row.kecamatan}</th><td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.total_rtlh)}</td><td className="px-4 py-3 text-right tabular-nums">{formatNumber(row.kuota)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>}
    </div>
  </section>;
}
