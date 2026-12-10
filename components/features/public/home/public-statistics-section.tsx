"use client";
import Link from "next/link";
import { ApiError } from "@/lib/api/error";
import { usePublicSummary } from "@/hooks/api/use-public";
import { MetricRow } from "@/components/shared/metric-row";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/shared/page-heading";

export function PublicStatisticsSection() {
  const summary = usePublicSummary();
  const metric = summary.data?.data;

  return <section id="statistik" className="scroll-mt-28 flex flex-col gap-6">
    <PageHeading headingLevel={2} title={metric ? `Ringkasan program ${metric.tahun}` : "Ringkasan program"} description="Jumlah RTLH, kuota bantuan, dan realisasi pada publikasi aktif." />
    {summary.isPending ? <DataLoading /> : summary.isError && !(summary.error instanceof ApiError && summary.error.status === 404) ? <DataError error={summary.error} retry={() => void summary.refetch()} /> : metric ? <>
      {metric.is_dummy && <p className="border-l-2 border-primary px-4 py-2 text-sm text-muted-foreground">Data contoh untuk pengujian. Angka ini bukan data resmi program.</p>}
      <MetricRow data={metric} prominent />
    </> : <DataEmpty title="Belum ada ringkasan publik" description="Ringkasan akan tampil setelah admin menyetujui publikasi program." action={<Button asChild variant="outline"><Link href="/informasi">Baca informasi program</Link></Button>} />}
  </section>;
}
