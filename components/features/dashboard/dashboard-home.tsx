"use client";
import Link from "next/link";
import { useCurrentUser } from "@/hooks/api/use-auth";
import { useDatasets } from "@/hooks/api/use-datasets";
import { usePublicationOverview } from "@/hooks/api/use-publications";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { DatasetWorkflow } from "@/components/shared/dataset-workflow";
import { DatasetStatusBadge } from "@/components/shared/dataset-status";
import { datasetUploadHref, datasetHousesHref } from "@/lib/ui/dataset";

export function DashboardHome() {
  const user = useCurrentUser();
  return <div className="page-stack"><PageHeading title="Dashboard" description={user.data?.data.role === "ADMIN" ? "Tinjau publikasi program dan kelola akses pengguna." : "Pantau pengolahan survei dan lanjutkan peninjauan rumah."} />
    {user.data?.data.role === "ADMIN" ? <AdminOverview /> : <StaffOverview />}
  </div>;
}
function StaffOverview() {
  const recent = useDatasets({ limit: 5 });
  const completed = useDatasets({ limit: 1, status: "SELESAI" });
  const queued = useDatasets({ limit: 1, status: "MENUNGGU" });
  const processing = useDatasets({ limit: 1, status: "DIPROSES" });
  if (recent.isPending) return <DataLoading />;
  if (recent.isError) return <DataError error={recent.error} retry={() => void recent.refetch()} />;
  return <>
    <div className="flex flex-wrap items-center gap-3"><Button asChild><Link href="/dashboard/unggah">Unggah dataset</Link></Button><Button asChild variant="outline"><Link href="/dashboard/rumah">Tinjau urutan rumah</Link></Button></div>
    <dl className="grid grid-cols-1 divide-y rounded-lg border sm:grid-cols-3 sm:divide-x sm:divide-y-0">{[["Total dataset", recent.data.meta.total], ["Selesai diproses", completed.data?.meta.total], ["Dalam antrean / proses", queued.data && processing.data ? queued.data.meta.total + processing.data.meta.total : undefined]].map(([label, value]) => <div key={label} className="p-5"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-3xl tabular-nums">{value ?? "—"}</dd></div>)}</dl>
    <DatasetWorkflow />
    <Card><CardHeader><CardTitle>Dataset terbaru</CardTitle><CardDescription>Lanjutkan dari hasil validasi atau buka urutan yang sudah selesai.</CardDescription></CardHeader><CardContent className="flex flex-col gap-4">
      {!recent.data.data.length ? <DataEmpty description="Belum ada dataset. Mulai dengan mengunggah Excel survei." action={<Button asChild><Link href="/dashboard/unggah">Unggah Excel pertama</Link></Button>} /> : recent.data.data.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 last:border-0"><div className="flex flex-col gap-2"><p className="font-medium">{row.nama}</p><p className="text-xs text-muted-foreground">Pendataan {row.tahun} · {row.jumlahBarisValid} baris valid{row.isDummy ? " · Data contoh" : ""}</p><DatasetStatusBadge status={row.status} /></div><Button asChild variant="outline"><Link href={row.status === "SELESAI" ? datasetHousesHref(row.id) : datasetUploadHref(row.id)}>{row.status === "SELESAI" ? "Lihat urutan rumah" : "Lanjutkan validasi / proses"}</Link></Button></div>)}
    </CardContent></Card>
  </>;
}
function AdminOverview() {
  const overview = usePublicationOverview();
  if (overview.isPending) return <DataLoading />;
  if (overview.isError) return <DataError error={overview.error} retry={() => void overview.refetch()} />;
  const publications = overview.data.data.publications;
  const drafts = publications.filter(row => row.status === "DRAFT");
  const active = publications.filter(row => row.status === "DISETUJUI");
  return <>
    <div className="flex flex-wrap gap-3"><Button asChild><Link href="/dashboard/publikasi">Tinjau publikasi</Link></Button><Button asChild variant="outline"><Link href="/dashboard/akun">Kelola akun</Link></Button></div>
    <Card><CardHeader><CardTitle>Publikasi yang perlu ditinjau</CardTitle><CardDescription>{drafts.length} draft pada {publications.length} publikasi terbaru. {active.length} publikasi aktif dalam daftar ini.</CardDescription></CardHeader><CardContent className="flex flex-col gap-4">{drafts.length ? drafts.map(row => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 last:border-0"><p>Draft tahun {row.tahun}{row.isDummy ? " · Data contoh" : ""}</p><Button asChild variant="outline"><Link href="/dashboard/publikasi">Tinjau draft</Link></Button></div>) : <p className="text-sm text-muted-foreground">Belum ada draft menunggu persetujuan.</p>}</CardContent></Card>
    <Card><CardHeader><CardTitle>Alur publikasi</CardTitle></CardHeader><CardContent><ol className="flex list-decimal flex-col gap-3 pl-5 text-sm text-muted-foreground"><li>Pastikan petugas sudah memproses dataset hingga selesai.</li><li>Isi statistik program dan sumbernya pada menu Publikasi.</li><li>Buat draft dari dataset tahun yang sama, tinjau angka agregat, lalu setujui.</li></ol></CardContent></Card>
  </>;
}
