"use client";
import { useWatch, type UseFormReturn } from "react-hook-form";
import type { FormEventHandler } from "react";
import { z } from "zod";
import { SelectField } from "@/components/shared/form-field";
import { CategoryBadge } from "@/components/shared/category-badge";
import { SubmitButton } from "@/components/shared/submit-button";
import { categoryOptions, formatScore } from "@/lib/ui/format";
import type { House, HouseCategory } from "@/types/house";
export const correctionFormSchema = z.object({ kategori_koreksi: z.enum(["baik", "ringan", "sedang", "berat"]).nullable(), catatan: z.string().max(2000).nullable() });
export type CorrectionValues = z.infer<typeof correctionFormSchema>;
export function HouseDetail({ house, form, save, pending }: { house: House; form: UseFormReturn<CorrectionValues>; save: FormEventHandler<HTMLFormElement>; pending: boolean }) {
  const selectedCategory = useWatch({ control: form.control, name: "kategori_koreksi" });
  return <div className="flex flex-col gap-8 px-4 pb-6 sm:px-6"><p className="text-xs text-muted-foreground break-all">Kode rumah: {house.kode_rumah}</p><dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-b pb-6"><div><dt className="text-xs text-muted-foreground">Desa</dt><dd>{house.desa}</dd></div><div><dt className="text-xs text-muted-foreground">Kecamatan</dt><dd>{house.kecamatan}</dd></div><div><dt className="text-xs text-muted-foreground">Skor dinas</dt><dd className="tabular-nums">{formatScore(house.skor_dinas)}</dd></div><div><dt className="text-xs text-muted-foreground">Kategori</dt><dd><CategoryBadge category={house.kategori_dinas} /></dd></div></dl><section className="flex flex-col gap-3"><h3 className="font-heading text-xl">Alasan model</h3><p className="text-sm text-muted-foreground">Hasil SHAP akan tersedia setelah model diterapkan.</p><div className="flex min-h-20 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Belum tersedia</div></section><form onSubmit={save} className="flex flex-col gap-4 border-t pt-6"><h3 className="font-heading text-xl">Koreksi petugas</h3><SelectField id="kategori_koreksi" label="Kategori koreksi" value={selectedCategory ?? "none"} onChange={value => form.setValue("kategori_koreksi", value === "none" ? null : value as HouseCategory)} options={[{ value: "none", label: "Tidak ada koreksi" }, ...categoryOptions]} placeholder="Tidak ada koreksi" error={form.formState.errors.kategori_koreksi?.message} /><div className="flex flex-col gap-2"><label htmlFor="catatan" className="text-sm font-medium">Catatan</label><textarea id="catatan" className="min-h-28 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Catatan verifikasi lapangan" {...form.register("catatan")} /></div><SubmitButton pending={pending}>Simpan koreksi</SubmitButton></form></div>;
}
