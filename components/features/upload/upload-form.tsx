"use client";
import { useEffect, useState } from "react";
import { FileUp, RefreshCw, UploadCloud } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { DataError, DataEmpty, DataLoading } from "@/components/shared/data-state";
import { useDataset, useDatasets, useProcessDataset, useUploadDataset } from "@/hooks/api/use-datasets";
import { formatDate, formatNumber } from "@/lib/ui/format";
import { getErrorMessage } from "@/lib/api/error";
import type { UploadDatasetInput } from "@/types/dataset";
import { toast } from "sonner";

const schema = z.object({ nama: z.string().trim().min(1, "Nama dataset wajib diisi."), tahun: z.coerce.number().int().min(2000).max(2100), kecamatan: z.string().trim().min(1, "Kecamatan wajib diisi."), desa: z.string().trim().min(1, "Desa wajib diisi.") });
type Values = z.input<typeof schema>;
type ParsedValues = z.output<typeof schema>;

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const form = useForm<Values, unknown, ParsedValues>({ resolver: zodResolver(schema), defaultValues: { nama: "", tahun: new Date().getFullYear(), kecamatan: "", desa: "" } });
  const datasets = useDatasets({ page: 1, limit: 10 });
  const upload = useUploadDataset();
  const process = useProcessDataset();
  const detail = useDataset(selected);
  useEffect(() => { if (selected && detail.data?.data.status === "SELESAI") toast.success("Dataset selesai diproses."); }, [selected, detail.data?.data.status]);
  const submit = form.handleSubmit(async values => {
    if (!file) { toast.error("Pilih file Excel terlebih dahulu."); return; }
    if (!file.name.toLowerCase().endsWith(".xlsx")) { toast.error("Gunakan file berformat .xlsx."); return; }
    if (!file.size || file.size > 5 * 1024 * 1024) { toast.error("Ukuran file harus 1 byte sampai 5 MB."); return; }
    try { const response = await upload.mutateAsync({ ...values, file, is_dummy: false } satisfies UploadDatasetInput); setSelected(response.data.id); form.reset(); setFile(null); toast.success("File diterima dan divalidasi."); }
    catch (error) { toast.error(getErrorMessage(error)); }
  });
  const processSelected = async () => { if (!selected) return; try { await process.mutateAsync(selected); toast.success("Dataset masuk antrean proses."); } catch (error) { toast.error(getErrorMessage(error)); } };
  return <div className="page-stack"><Card><CardHeader><CardTitle>Unggah data</CardTitle><CardDescription>File .xlsx maksimal 5 MB. Kolom identitas pribadi tidak disimpan.</CardDescription></CardHeader><CardContent><form onSubmit={submit} noValidate><FieldGroup><div className="grid gap-4 md:grid-cols-2"><TextField id="nama" label="Nama dataset" placeholder="Survei RTLH 2026" {...form.register("nama")} error={form.formState.errors.nama?.message} /><TextField id="tahun" label="Tahun penerimaan" type="number" {...form.register("tahun")} error={form.formState.errors.tahun?.message} /><TextField id="kecamatan" label="Kecamatan" placeholder="Ciawigebang" {...form.register("kecamatan")} error={form.formState.errors.kecamatan?.message} /><TextField id="desa" label="Desa" placeholder="Ciawilor" {...form.register("desa")} error={form.formState.errors.desa?.message} /></div><label htmlFor="file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-primary/60 bg-accent/30 px-6 text-center transition-colors hover:bg-accent"><input id="file" type="file" accept=".xlsx" className="sr-only" onChange={event => setFile(event.target.files?.[0] ?? null)} /><FileUp aria-hidden className="text-gold-ink" /><span className="font-medium">{file?.name ?? "Pilih file Excel"}</span><span className="text-xs text-muted-foreground">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Klik untuk memilih file .xlsx"}</span></label><SubmitButton pending={upload.isPending} className="w-full sm:w-auto">Validasi file</SubmitButton></FieldGroup></form></CardContent></Card>
    <UploadResult dataset={selected ? detail.data?.data : undefined} loading={!!selected && detail.isPending} error={detail.error} retry={() => void detail.refetch()} onProcess={processSelected} processing={process.isPending} />
    <DatasetHistory query={datasets} onSelect={setSelected} />
  </div>;
}

function UploadResult({ dataset, loading, error, retry, onProcess, processing }: { dataset?: NonNullable<ReturnType<typeof useDataset>['data']>['data']; loading: boolean; error: unknown; retry: () => void; onProcess: () => void; processing: boolean }) {
  if (!dataset && !loading && !error) return null;
  if (loading) return <Card><CardContent><DataLoading /></CardContent></Card>;
  if (error) return <DataError error={error} retry={retry} />;
  if (!dataset) return null;
  return <Card><CardHeader><CardTitle>Hasil validasi</CardTitle><CardDescription>{dataset.nama} · {dataset.status}</CardDescription></CardHeader><CardContent className="flex flex-col gap-5"><dl className="grid grid-cols-3 gap-3"><div><dt className="text-xs text-muted-foreground">Total baris</dt><dd className="text-xl tabular-nums">{formatNumber(dataset.jumlahBaris)}</dd></div><div><dt className="text-xs text-muted-foreground">Valid</dt><dd className="text-xl tabular-nums">{formatNumber(dataset.jumlahBarisValid)}</dd></div><div><dt className="text-xs text-muted-foreground">Galat</dt><dd className="text-xl tabular-nums">{formatNumber(dataset.jumlahBarisInvalid)}</dd></div></dl>{dataset.laporanValidasi?.errors.length ? <div className="overflow-x-auto rounded-md border"><table className="w-full text-sm"><caption className="sr-only">Galat validasi</caption><thead className="bg-muted/50"><tr><th className="px-3 py-3 text-left">Baris</th><th className="px-3 py-3 text-left">Kolom</th><th className="px-3 py-3 text-left">Pesan</th></tr></thead><tbody>{dataset.laporanValidasi.errors.map((issue, index) => <tr key={`${issue.row}-${issue.field}-${index}`} className="border-t"><td className="px-3 py-3 tabular-nums">{issue.row}</td><td className="px-3 py-3">{issue.field}</td><td className="px-3 py-3">{issue.message}</td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">Tidak ada galat validasi.</p>}<Button onClick={onProcess} disabled={processing || dataset.status === "SELESAI" || dataset.jumlahBarisInvalid > 0 || dataset.status === "MENUNGGU" || dataset.status === "DIPROSES"} className="w-full sm:w-auto"><UploadCloud aria-hidden data-icon="inline-start" />{dataset.status === "SELESAI" ? "Sudah diproses" : dataset.status === "DIPROSES" ? "Sedang diproses" : "Proses dataset"}</Button></CardContent></Card>;
}

function DatasetHistory({ query, onSelect }: { query: ReturnType<typeof useDatasets>; onSelect: (id: number) => void }) {
  if (query.isPending) return <DataLoading />;
  if (query.isError) return <DataError error={query.error} retry={() => void query.refetch()} />;
  const rows = query.data?.data ?? [];
  if (!rows.length) return <DataEmpty description="Belum ada dataset yang diunggah." action={<Button variant="outline" onClick={() => void query.refetch()}><RefreshCw aria-hidden data-icon="inline-start" />Muat ulang</Button>} />;
  return <Card><CardHeader><CardTitle>Riwayat unggahan</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Riwayat dataset</caption><thead className="bg-muted/50"><tr><th className="px-3 py-3 text-left">Dataset</th><th className="px-3 py-3 text-left">Tahun</th><th className="px-3 py-3 text-left">Status</th><th className="px-3 py-3 text-right">Baris valid</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="cursor-pointer border-t hover:bg-muted/30" onClick={() => onSelect(row.id)}><th scope="row" className="px-3 py-4 text-left font-medium">{row.nama}<span className="block text-xs font-normal text-muted-foreground">{formatDate(row.createdAt)}</span></th><td className="px-3 py-4 tabular-nums">{row.tahun}</td><td className="px-3 py-4">{row.status}</td><td className="px-3 py-4 text-right tabular-nums">{row.jumlahBarisValid}</td></tr>)}</tbody></table></div></CardContent></Card>;
}
