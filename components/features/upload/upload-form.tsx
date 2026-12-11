"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { PageHeading } from "@/components/shared/page-heading";
import { DatasetWorkflow } from "@/components/shared/dataset-workflow";
import { DataError, DataLoading } from "@/components/shared/data-state";
import { UploadResult } from "./upload-result";
import { useDataset, useProcessDataset, useUploadDataset } from "@/hooks/api/use-datasets";
import { getErrorMessage } from "@/lib/api/error";
import { parseDatasetId } from "@/lib/ui/dataset";
import { useHashScroll } from "@/hooks/use-hash-scroll";
import { toast } from "sonner";

const schema = z.object({ nama: z.string().trim().min(1, "Nama dataset wajib diisi.").max(150), tahun: z.coerce.number().int().min(2000).max(2100), kecamatan: z.string().trim().min(1, "Kecamatan wajib diisi.").max(100), desa: z.string().trim().min(1, "Desa wajib diisi.").max(100) });
type Values = z.input<typeof schema>;
export function UploadForm() {
  const params = useSearchParams();
  const [file, setFile] = useState<File | null>(null);
  const [uploadedId, setUploadedId] = useState<number | null>(null);
  const [dummy, setDummy] = useState(false);
  const [fileVersion, setFileVersion] = useState(0);
  const selected = parseDatasetId(params.get("dataset_id")) ?? uploadedId;
  const form = useForm<Values, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { nama: "", tahun: new Date().getFullYear(), kecamatan: "", desa: "" } });
  const upload = useUploadDataset();
  const process = useProcessDataset();
  const detail = useDataset(selected);
  useHashScroll(detail.data?.data.id);
  const previousStatus = useRef<string | undefined>(undefined);
  useEffect(() => {
    const status = detail.data?.data.status;
    if (["MENUNGGU", "DIPROSES"].includes(previousStatus.current ?? "") && status === "SELESAI") toast.success("Dataset selesai diproses. Urutan rumah siap ditinjau.");
    previousStatus.current = status;
  }, [detail.data?.data.status]);
  const submit = form.handleSubmit(async values => {
    if (!file) { toast.error("Pilih file Excel terlebih dahulu."); return; }
    if (!file.name.toLowerCase().endsWith(".xlsx") || !file.size || file.size > 5 * 1024 * 1024) { toast.error("Gunakan file .xlsx yang tidak kosong, maksimal 5 MB."); return; }
    try {
      const response = await upload.mutateAsync({ ...values, file, is_dummy: dummy });
      setUploadedId(response.data.id);
      window.history.replaceState(null, "", `/dashboard/unggah?dataset_id=${response.data.id}#hasil-validasi`);
      form.reset(); setFile(null); setDummy(false); setFileVersion(value => value + 1);
      toast.success(response.data.jumlahBarisInvalid ? "Validasi selesai. Perbaiki baris yang ditandai." : "Semua baris valid. Lanjutkan dengan Proses dataset.");
    } catch (error) { toast.error(getErrorMessage(error)); }
  });
  const processSelected = async () => {
    if (!selected) return;
    try { await process.mutateAsync(selected); toast.success("Dataset masuk antrean. Status diperbarui otomatis."); }
    catch (error) { toast.error(getErrorMessage(error)); }
  };
  return <div className="page-stack">
    <PageHeading title="Unggah data" description="Validasi file terlebih dahulu, proses skor, lalu tinjau urutan rumah." action={<Button asChild variant="outline"><Link href="/dashboard/dataset">Riwayat dataset</Link></Button>} />
    <DatasetWorkflow />
    <Card><CardHeader><CardTitle>1. Unggah dan validasi Excel</CardTitle><CardDescription>Satu file untuk satu desa. File .xlsx maksimal 5 MB; kolom nama, NIK, dan alamat tidak disimpan.</CardDescription></CardHeader>
      <CardContent><form onSubmit={submit} noValidate><FieldGroup>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField id="nama" label="Nama dataset" placeholder="Survei RTLH Ciawilor" {...form.register("nama")} error={form.formState.errors.nama?.message} />
          <TextField id="tahun" label="Tahun pendataan / program" type="number" description="Tahun acuan prioritas. Tahun bantuan terakhir tiap rumah dibaca dari Excel." {...form.register("tahun")} error={form.formState.errors.tahun?.message} />
          <TextField id="kecamatan" label="Kecamatan" placeholder="Ciawigebang" {...form.register("kecamatan")} error={form.formState.errors.kecamatan?.message} />
          <TextField id="desa" label="Desa" placeholder="Ciawilor" {...form.register("desa")} error={form.formState.errors.desa?.message} />
        </div>
        <label htmlFor="file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-accent/30 px-6 text-center hover:bg-accent focus-within:outline-2 focus-within:outline-ring">
          <input key={fileVersion} id="file" type="file" accept=".xlsx" disabled={upload.isPending} className="sr-only" onChange={event => setFile(event.target.files?.[0] ?? null)} /><FileUp aria-hidden /><span className="font-medium">{file?.name ?? "Pilih file Excel"}</span><span className="text-xs text-muted-foreground">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Klik atau tekan Enter pada pemilih file"}</span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={dummy} onChange={event => setDummy(event.target.checked)} className="size-4 accent-primary" />Ini data contoh untuk pengujian</label>
        <p className="text-xs text-muted-foreground">Template CPCL dinas didukung. Untuk format tabel biasa, gunakan kolom atap, dinding, lantai, kolom_balok, dan kecukupan_ruang. Skor lama dihitung ulang dengan bobot 60/35/5.</p>
        <SubmitButton pending={upload.isPending} className="w-fit">Validasi file</SubmitButton>
      </FieldGroup></form></CardContent>
    </Card>
    {selected && (detail.isPending ? <DataLoading /> : detail.isError ? <DataError error={detail.error} retry={() => void detail.refetch()} /> : <UploadResult dataset={detail.data.data} onProcess={processSelected} processing={process.isPending} />)}
  </div>;
}
