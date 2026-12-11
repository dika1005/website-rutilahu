import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DatasetStatusBadge } from "@/components/shared/dataset-status";
import { ProcessingHealth } from "@/components/shared/processing-health";
import { useWorkerHealth } from "@/hooks/api/use-dataset-research";
import { canProcessDataset, datasetHousesHref } from "@/lib/ui/dataset";
import { formatDateTime, formatNumber } from "@/lib/ui/format";
import type { Dataset } from "@/types/dataset";
import { DatasetReadiness } from "./dataset-readiness";
import { DatasetExportButton } from "./dataset-export-button";

function ProcessingNotice({ dataset }: { dataset: Dataset }) {
  const health = useWorkerHealth();
  const unavailable = !health.isError && health.data?.data.status === "UNAVAILABLE";
  return <Alert role="status"><AlertTitle>{dataset.status === "MENUNGGU" ? "Menunggu giliran proses" : "Skor dinas sedang dihitung"}</AlertTitle><AlertDescription className="flex flex-col gap-3">
    <p>{unavailable ? "Layanan pemrosesan belum terpantau aktif. Antrean tetap tersimpan; hubungi pengelola untuk menjalankan layanan. Tidak perlu mengunggah ulang." : "Status diperbarui otomatis. Anda boleh pindah halaman dan melanjutkan lewat riwayat; tidak perlu mengunggah ulang."}</p>
    <ProcessingHealth />
  </AlertDescription></Alert>;
}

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
        : busy ? <ProcessingNotice dataset={dataset} />
        : dataset.status === "GAGAL" ? <Alert variant="destructive"><AlertTitle>Pemrosesan belum berhasil</AlertTitle><AlertDescription>{dataset.pesanProses ?? "Coba proses kembali. Jika masih gagal, hubungi pengelola."}</AlertDescription></Alert>
        : <p className="text-sm text-muted-foreground">{dataset.status === "SELESAI" ? "Perhitungan selesai. Buka urutan rumah untuk meninjau hasil dan mengisi koreksi." : "Semua baris valid. Tekan Proses dataset untuk menghitung skor dan urutan rumah."}</p>}
      {(dataset.antrePada || dataset.prosesDimulaiPada || dataset.prosesSelesaiPada) && <dl className="grid gap-3 text-xs sm:grid-cols-3">{[["Masuk antrean", dataset.antrePada], ["Mulai diproses", dataset.prosesDimulaiPada], ["Proses berakhir", dataset.prosesSelesaiPada]].map(([label, date]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd>{date ? formatDateTime(date) : "Belum tersedia"}</dd></div>)}</dl>}
      <div className="flex flex-wrap gap-3">{dataset.status === "SELESAI" ? <><Button asChild><Link href={datasetHousesHref(dataset.id)}>Lihat urutan rumah</Link></Button><DatasetExportButton id={dataset.id} /></> : <Button onClick={onProcess} disabled={processing || !canProcessDataset(dataset)}>{processing ? "Mengantrekan…" : dataset.status === "GAGAL" ? "Coba proses kembali" : busy ? "Menunggu hasil proses" : "Proses dataset"}</Button>}</div>
      {dataset.jumlahBarisValid > 0 && <DatasetReadiness dataset={dataset} />}
    </CardContent>
  </Card>;
}
