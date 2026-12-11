"use client";

import Link from "next/link";
import { usePublicationOverview } from "@/hooks/api/use-publications";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { MetricRow } from "@/components/shared/metric-row";
import { formatDate } from "@/lib/ui/format";
import { DashboardMetrics } from "./dashboard-summary";

export function AdminOverview() {
  const overview = usePublicationOverview();
  if (overview.isPending) return <DataLoading />;
  if (overview.isError) return <DataError error={overview.error} retry={() => void overview.refetch()} />;
  const { publications, datasets } = overview.data.data;
  const drafts = publications.filter(row => row.status === "DRAFT");
  const active = publications.filter(row => row.status === "DISETUJUI");
  const latestActive = [...active].sort((a, b) => b.tahun - a.tahun)[0];

  return <>
    <DashboardMetrics items={[
      { label: "Menunggu persetujuan", value: drafts.length, description: "Draft dalam daftar publikasi terbaru" },
      { label: "Publikasi aktif", value: active.length, description: "Dalam daftar publikasi terbaru" },
      { label: "Dataset selesai", value: datasets.length, description: "Dalam daftar dataset terbaru" },
    ]} />
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader><CardTitle><h2>Perlu ditinjau</h2></CardTitle><CardDescription>Draft terbaru yang menunggu persetujuan Anda.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {drafts.length ? <ul className="divide-y">{drafts.slice(0, 4).map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0">
            <div className="flex flex-col gap-1"><p className="font-medium">Publikasi {row.tahun}</p><p className="text-xs text-muted-foreground">Dibuat {formatDate(row.createdAt)}{row.isDummy ? " · Data contoh" : ""}</p></div>
            <Button asChild variant="outline"><Link href={`/dashboard/publikasi#publikasi-${row.id}`}>Tinjau draft</Link></Button>
          </li>)}</ul> : <DataEmpty className="min-h-40 border-0 px-0" title="Tidak ada draft menunggu" description="Siapkan statistik program, lalu buat draft dari dataset yang selesai diproses." action={<Button asChild variant="outline"><Link href="/dashboard/statistik">Isi statistik program</Link></Button>} />}
          {drafts.length > 4 && <Button asChild variant="link" className="w-fit"><Link href="/dashboard/publikasi">Lihat semua draft</Link></Button>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle><h2>Tayang di halaman publik</h2></CardTitle><CardDescription>Publikasi aktif terbaru yang dapat dilihat masyarakat.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-5">
          {latestActive ? <>
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-lg font-medium">Program {latestActive.tahun}</p><Badge variant="secondary">{latestActive.isDummy ? "Data contoh" : "Disetujui"}</Badge></div>
            <MetricRow data={latestActive.data.summary} />
            <Button asChild variant="outline" className="w-fit"><Link href="/#statistik">Lihat halaman publik</Link></Button>
          </> : <DataEmpty className="min-h-40 border-0 px-0" title="Belum ada publikasi aktif" description="Angka program akan tampil setelah draft disetujui melalui menu Publikasi." action={<Button asChild variant="outline"><Link href="/dashboard/publikasi">Buka publikasi</Link></Button>} />}
        </CardContent>
      </Card>
    </div>
    <section className="grid gap-4 rounded-lg border bg-accent/25 p-5 sm:p-6 lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] lg:gap-10">
      <h2 className="text-2xl">Sebelum menerbitkan angka</h2>
      <ol className="flex list-decimal flex-col gap-3 pl-5 leading-6 text-muted-foreground">
        <li>Pastikan dataset tahun terkait telah selesai diproses oleh petugas.</li>
        <li>Lengkapi angka dan sumber pada menu Statistik program.</li>
        <li>Buat draft, tinjau ringkasannya, lalu setujui melalui menu Publikasi.</li>
      </ol>
    </section>
  </>;
}
