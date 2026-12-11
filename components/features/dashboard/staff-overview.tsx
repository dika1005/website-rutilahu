"use client";

import Link from "next/link";
import { useDatasetOverview } from "@/hooks/api/use-datasets";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { DatasetWorkflow } from "@/components/shared/dataset-workflow";
import { DatasetStatusBadge } from "@/components/shared/dataset-status";
import { datasetUploadHref, datasetHousesHref } from "@/lib/ui/dataset";
import { formatDate, formatNumber } from "@/lib/ui/format";
import { DashboardMetrics } from "./dashboard-summary";

export function StaffOverview() {
  const overview = useDatasetOverview();
  if (overview.isPending) return <DataLoading />;
  if (overview.isError) return <DataError error={overview.error} retry={() => void overview.refetch()} />;
  const { recent, total, completed, inProgress, latestCompleted: latestResult } = overview.data;

  return <>
    <DashboardMetrics items={[
      { label: "Total dataset", value: total, description: "Seluruh unggahan survei" },
      { label: "Dalam antrean / proses", value: inProgress, description: "Status diperbarui otomatis" },
      { label: "Selesai diproses", value: completed, description: "Urutan rumah siap ditinjau" },
    ]} />
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,.75fr)]">
      <Card>
        <CardHeader><CardTitle><h2>Dataset terbaru</h2></CardTitle><CardDescription>Lanjutkan pekerjaan dari lima unggahan terakhir.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {recent.length ? <ul className="divide-y">{recent.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0">
            <div className="flex min-w-0 flex-1 flex-col gap-2"><p className="break-words font-medium">{row.nama}</p><p className="text-xs text-muted-foreground">{row.tahun} · {formatDate(row.createdAt)} · {formatNumber(row.jumlahBarisValid)} baris valid{row.isDummy ? " · Data contoh" : ""}</p><DatasetStatusBadge status={row.status} /></div>
            <Button asChild variant="outline"><Link href={row.status === "SELESAI" ? datasetHousesHref(row.id) : datasetUploadHref(row.id)}>{row.status === "SELESAI" ? "Lihat hasil" : row.status === "GAGAL" ? "Periksa proses" : "Lihat status"}</Link></Button>
          </li>)}</ul> : <DataEmpty className="min-h-40 border-0 px-0" title="Mulai dari data survei" description="Unggah Excel pertama untuk memvalidasi data dan menghitung skor dinas." action={<Button asChild><Link href="/dashboard/unggah">Unggah dataset</Link></Button>} />}
          {!!recent.length && <Button asChild variant="link" className="w-fit"><Link href="/dashboard/dataset">Lihat seluruh riwayat</Link></Button>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle><h2>Hasil siap ditinjau</h2></CardTitle><CardDescription>Dataset terakhir yang selesai dihitung.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-5">
          {latestResult ? <>
            <div className="flex flex-col gap-2"><p className="break-words text-lg font-medium">{latestResult.nama}</p><p className="text-sm text-muted-foreground">Pendataan {latestResult.tahun}{latestResult.isDummy ? " · Data contoh" : ""}</p></div>
            <p className="text-sm leading-6 text-muted-foreground">{formatNumber(latestResult.jumlahBarisValid)} rumah siap ditinjau. Periksa detail dan simpan koreksi bila diperlukan.</p>
            <Button asChild className="w-fit"><Link href={datasetHousesHref(latestResult.id)}>Tinjau urutan rumah</Link></Button>
          </> : <DataEmpty className="min-h-40 border-0 px-0" title="Belum ada hasil penilaian" description="Setelah validasi berhasil, tekan Proses dataset dan tunggu status Selesai." action={<Button asChild variant="outline"><Link href="/dashboard/dataset">Periksa riwayat dataset</Link></Button>} />}
        </CardContent>
      </Card>
    </div>
    <DatasetWorkflow />
  </>;
}
