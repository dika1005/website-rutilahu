import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DatasetStatusBadge } from "@/components/shared/dataset-status";
import { canProcessDataset, datasetHousesHref } from "@/lib/ui/dataset";
import { formatNumber } from "@/lib/ui/format";
import type { Dataset } from "@/types/dataset";

export function UploadResult({ dataset, onProcess, processing }: { dataset: Dataset; onProcess: () => void; processing: boolean }) {
  const busy = dataset.status === "MENUNGGU" || dataset.status === "DIPROSES";
  return <Card id="hasil-validasi" className="scroll-mt-28">
    <CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><CardTitle>Hasil validasi</CardTitle><DatasetStatusBadge status={dataset.status} /></div><CardDescription>{dataset.nama} · Pendataan {dataset.tahun}{dataset.isDummy ? " · Data contoh" : ""}</CardDescription></CardHeader>
    <CardContent className="flex flex-col gap-5">
      <dl className="grid grid-cols-3 gap-3">{[["Total baris", dataset.jumlahBaris], ["Valid", dataset.jumlahBarisValid], ["Perlu diperbaiki", dataset.jumlahBarisInvalid]].map(([label, count]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-xl tabular-nums">{formatNumber(Number(count))}</dd></div>)}</dl>
      {!!dataset.laporanValidasi?.warnings.length && <Alert><AlertTitle>Catatan validasi</AlertTitle><AlertDescription><ul className="list-disc pl-4">{dataset.laporanValidasi.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul></AlertDescription></Alert>}
      {!!dataset.laporanValidasi?.errors.length && <div className="overflow-x-auto rounded-md border"><table className="w-full text-sm"><caption className="sr-only">Galat validasi</caption><thead className="bg-muted/50"><tr><th className="p-3 text-left">Baris Excel</th><th className="p-3 text-left">Kolom</th><th className="p-3 text-left">Pesan</th></tr></thead><tbody>{dataset.laporanValidasi.errors.map((issue, index) => <tr key={`${issue.row}-${index}`} className="border-t"><td className="p-3 tabular-nums">{issue.row}</td><td className="p-3">{issue.field}</td><td className="p-3">{issue.message}</td></tr>)}</tbody></table></div>}
      {dataset.laporanValidasi?.truncated && <p className="text-sm text-muted-foreground">Laporan dibatasi 100 kesalahan. Perbaiki file, lalu validasi ulang untuk memeriksa sisanya.</p>}
      {dataset.jumlahBarisInvalid > 0 ? <Alert variant="destructive"><AlertTitle>File belum dapat diproses</AlertTitle><AlertDescription>Perbaiki baris yang tercantum pada file Excel, lalu unggah kembali sebagai dataset baru. Semua baris harus valid.</AlertDescription></Alert>
        : busy ? <Alert><AlertTitle>{dataset.status === "MENUNGGU" ? "Menunggu giliran proses" : "Skor dinas sedang dihitung"}</AlertTitle><AlertDescription>Status diperbarui otomatis. Jika antrean tidak bergerak, hubungi pengelola agar layanan pemrosesan dijalankan. Anda boleh pindah halaman dan melanjutkan lewat riwayat.</AlertDescription></Alert>
        : dataset.status === "GAGAL" ? <Alert variant="destructive"><AlertTitle>Pemrosesan belum berhasil</AlertTitle><AlertDescription>{dataset.pesanProses ?? "Coba proses kembali. Jika masih gagal, hubungi pengelola."}</AlertDescription></Alert>
        : <p className="text-sm text-muted-foreground">{dataset.status === "SELESAI" ? "Perhitungan selesai. Buka urutan rumah untuk meninjau hasil dan mengisi koreksi." : "Semua baris valid. Tekan Proses dataset untuk menghitung skor dan urutan rumah."}</p>}
      {dataset.status === "SELESAI" ? <Button asChild className="w-fit"><Link href={datasetHousesHref(dataset.id)}>Lihat urutan rumah</Link></Button> : <Button onClick={onProcess} disabled={processing || !canProcessDataset(dataset)} className="w-fit">{processing ? "Mengantrekan…" : dataset.status === "GAGAL" ? "Coba proses kembali" : busy ? "Menunggu hasil proses" : "Proses dataset"}</Button>}
    </CardContent>
  </Card>;
}
