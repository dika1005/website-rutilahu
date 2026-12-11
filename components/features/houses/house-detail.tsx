"use client";
import { useWatch, type UseFormReturn } from "react-hook-form";
import type { FormEventHandler, ReactNode } from "react";
import { z } from "zod";
import { SelectField } from "@/components/shared/form-field";
import { CategoryBadge } from "@/components/shared/category-badge";
import { SubmitButton } from "@/components/shared/submit-button";
import { categoryOptions, formatNumber, formatScore } from "@/lib/ui/format";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import type { House, HouseCategory } from "@/types/house";
export const correctionFormSchema = z.object({ kategori_koreksi: z.enum(["baik", "ringan", "sedang", "berat"]).nullable(), catatan: z.string().max(2000).nullable() });
export type CorrectionValues = z.infer<typeof correctionFormSchema>;

function DetailFields({ rows }: { rows: [string, ReactNode][] }) {
  return <dl className="grid grid-cols-2 gap-x-5 gap-y-4">{rows.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="wrap-break-word">{value ?? "Belum diketahui"}</dd></div>)}</dl>;
}

export function HouseDetail({ house, form, save, pending }: { house: House; form: UseFormReturn<CorrectionValues>; save: FormEventHandler<HTMLFormElement>; pending: boolean }) {
  const selectedCategory = useWatch({ control: form.control, name: "kategori_koreksi" });
  const number = (value: number | null, unit = "") => value === null ? "Belum diketahui" : `${formatNumber(value)}${unit}`;
  return <div className="flex flex-col gap-6 px-4 pb-6 sm:px-6">
    <p className="text-xs text-muted-foreground break-all">Kode rumah: {house.kode_rumah}</p>
    <DetailFields rows={[["Desa", house.desa], ["Kecamatan", house.kecamatan], ["Skor dinas", formatScore(house.skor_dinas)], ["Kategori", <CategoryBadge key="kategori" category={house.kategori_dinas} />]]} />
    <Separator />
    <section className="flex flex-col gap-4" aria-labelledby="rincian-dinas">
      <h3 id="rincian-dinas" className="font-heading text-xl">Rincian penilaian dinas</h3>
      <DetailFields rows={[
        ["Atap", house.komponen_fisik.atap], ["Dinding", house.komponen_fisik.dinding], ["Lantai", house.komponen_fisik.lantai],
        ["Kolom / balok", house.komponen_fisik.kolom_balok], ["Kecukupan ruang", house.komponen_fisik.kecukupan_ruang],
      ]} />
      <dl className="grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-4">{[
        ["Struktur · 60%", house.skor_struktur], ["Nonstruktur · 35%", house.skor_non_struktur], ["Ruang · 5%", house.skor_ruang],
      ].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="tabular-nums">{typeof value === "number" ? formatNumber(value) : "Belum tersedia"}</dd></div>)}</dl>
      <p className="text-xs text-muted-foreground">Skor dinas menggabungkan tingkat struktur, nonstruktur, dan ruang dengan bobot 60/35/5. Nilai komponen dan skor dibaca dari hasil perhitungan yang tersimpan.</p>
    </section>
    <details className="rounded-lg border"><summary className="px-4 py-3 text-sm font-medium">Data sosial dan kondisi hunian</summary><div className="px-4 pb-4"><DetailFields rows={[
      ["Desil", number(house.desil)], ["Pekerjaan", house.pekerjaan], ["Penghasilan", house.penghasilan === null ? "Belum diketahui" : `Rp${formatNumber(house.penghasilan)}`],
      ["Luas bangunan", number(house.luas_bangunan, " m²")], ["Jumlah penghuni", number(house.jumlah_penghuni, " orang")],
      ["Kepemilikan", house.kepemilikan], ["Legalitas lahan", house.legalitas_lahan], ["Sumber air minum", house.sumber_air_minum], ["Sanitasi", house.sanitasi],
    ]} /><p className="mt-4 text-xs text-muted-foreground">Fitur tambahan ini belum memengaruhi skor dinas. Nilai kosong berarti belum diketahui.</p></div></details>
    <details className="rounded-lg border"><summary className="px-4 py-3 text-sm font-medium">Riwayat bantuan</summary><div className="flex flex-col gap-4 px-4 pb-4"><DetailFields rows={[
      ["Status penanganan", house.sudah_ditangani === null ? "Belum diketahui" : house.sudah_ditangani ? "Sudah ditangani" : "Belum ditangani"],
      ["Tahun bantuan terakhir", number(house.tahun_bantuan_terakhir)],
      ["Indikator jeda bantuan", house.memenuhi_jeda_bantuan === null ? "Belum dapat ditentukan" : house.memenuhi_jeda_bantuan ? "Memenuhi jeda" : "Belum memenuhi jeda"],
    ]} /><p className="text-xs text-muted-foreground">Indikator memakai tahun penilaian dataset sebagai acuan jeda 10 tahun. Tetap perlu verifikasi petugas dan tidak menetapkan kelayakan penerima bantuan.</p></div></details>
    <section className="flex flex-col gap-3"><h3 className="font-heading text-xl">Alasan model</h3><p className="text-sm text-muted-foreground">Hasil SHAP akan tersedia setelah model diterapkan.</p><div className="flex min-h-20 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Belum tersedia</div></section>
    <Separator />
    <form onSubmit={save} className="flex flex-col gap-4"><h3 className="font-heading text-xl">Koreksi petugas</h3><FieldGroup>
      <SelectField id="kategori_koreksi" label="Kategori koreksi" value={selectedCategory ?? "none"} onChange={value => form.setValue("kategori_koreksi", value === "none" ? null : value as HouseCategory)} options={[{ value: "none", label: "Tidak ada koreksi" }, ...categoryOptions]} placeholder="Tidak ada koreksi" error={form.formState.errors.kategori_koreksi?.message} />
      <Field data-invalid={!!form.formState.errors.catatan}><FieldLabel htmlFor="catatan">Catatan</FieldLabel><Textarea id="catatan" rows={4} placeholder="Catatan verifikasi lapangan" aria-invalid={!!form.formState.errors.catatan} {...form.register("catatan")} /><FieldError>{form.formState.errors.catatan?.message}</FieldError></Field>
      <SubmitButton pending={pending}>Simpan koreksi</SubmitButton>
    </FieldGroup></form>
  </div>;
}
