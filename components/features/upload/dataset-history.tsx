import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DatasetStatusBadge } from "@/components/shared/dataset-status";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { Pagination } from "@/components/shared/pagination";
import { datasetUploadHref, datasetHousesHref } from "@/lib/ui/dataset";
import { formatDate } from "@/lib/ui/format";
import type { useDatasets } from "@/hooks/api/use-datasets";

export function DatasetHistory({ query, onPage, filtered = false }: { query: ReturnType<typeof useDatasets>; onPage: (page: number) => void; filtered?: boolean }) {
  if (query.isPending) return <DataLoading />;
  if (query.isError) return <DataError error={query.error} retry={() => void query.refetch()} />;
  const rows = query.data.data;
  if (!rows.length) return <DataEmpty title={filtered ? "Tidak ada dataset dengan status ini" : "Belum ada dataset"} description={filtered ? "Pilih status lain untuk melihat unggahan yang tersedia." : "Unggah Excel survei pertama untuk memulai validasi dan penilaian."} action={!filtered ? <Button asChild variant="outline"><Link href="/dashboard/unggah">Unggah dataset</Link></Button> : undefined} />;
  return <Card><CardHeader><CardTitle>Riwayat unggahan</CardTitle></CardHeader><CardContent className="flex flex-col gap-4"><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Riwayat dataset</caption><thead className="bg-muted/50"><tr><th className="p-3 text-left">Dataset</th><th className="p-3 text-left">Status</th><th className="p-3 text-right">Baris valid</th><th className="p-3 text-right">Lanjutkan</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-t"><th scope="row" className="p-3 text-left font-medium">{row.nama}<span className="block text-xs font-normal text-muted-foreground">Pendataan {row.tahun} · {formatDate(row.createdAt)}{row.isDummy ? " · Data contoh" : ""}</span></th><td className="p-3"><DatasetStatusBadge status={row.status} /></td><td className="p-3 text-right tabular-nums">{row.jumlahBarisValid} / {row.jumlahBaris}</td><td className="p-3 text-right"><Button asChild variant="outline"><Link href={row.status === "SELESAI" ? datasetHousesHref(row.id) : datasetUploadHref(row.id)}>{row.status === "SELESAI" ? "Lihat hasil" : "Lihat validasi"}</Link></Button></td></tr>)}</tbody></table></div><Pagination meta={query.data.meta} onChange={onPage} pending={query.isFetching} /></CardContent></Card>;
}
