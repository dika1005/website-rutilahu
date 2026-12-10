"use client";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { DataError, DataLoading } from "@/components/shared/data-state";
import { useProgramStatistics, useSaveProgramStatistics } from "@/hooks/api/use-program-statistics";
import { ApiError, getErrorMessage } from "@/lib/api/error";
import { toast } from "sonner";
const count = z.coerce.number().int().min(0).max(2147483647);
const schema = z.object({ sumber: z.string().trim().min(1, "Sumber wajib diisi.").max(255), is_dummy: z.boolean(), per_kecamatan: z.array(z.object({ kecamatan: z.string().trim().min(1, "Kecamatan wajib diisi.").max(100), total_rtlh: count, kuota: count, realisasi: count })).min(1).max(100) }).superRefine((value, ctx) => {
  const names = value.per_kecamatan.map(row => row.kecamatan.toLowerCase());
  if (new Set(names).size !== names.length) ctx.addIssue({ code: "custom", path: ["sumber"], message: "Nama kecamatan tidak boleh duplikat." });
});
const emptyRow = { kecamatan: "", total_rtlh: 0, kuota: 0, realisasi: 0 };
export function StatisticsForm({ year, onSaved }: { year: number; onSaved: () => void }) {
  const query = useProgramStatistics(year);
  const save = useSaveProgramStatistics();
  const form = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { sumber: "", is_dummy: false, per_kecamatan: [emptyRow] } });
  const rows = useFieldArray({ control: form.control, name: "per_kecamatan" });
  useEffect(() => {
    if (query.data) form.reset({ sumber: query.data.data.sumber ?? "", is_dummy: query.data.data.isDummy, per_kecamatan: query.data.data.perKecamatan });
  }, [query.data, form]);
  const submit = form.handleSubmit(async values => {
    const total = (field: "total_rtlh" | "kuota" | "realisasi") => values.per_kecamatan.reduce((sum, row) => sum + row[field], 0);
    try { await save.mutateAsync({ year, input: { ...values, total_rtlh: total("total_rtlh"), kuota: total("kuota"), realisasi: total("realisasi") } }); toast.success("Statistik tersimpan. Anda dapat membuat draft publikasi."); onSaved(); }
    catch (error) { toast.error(getErrorMessage(error)); }
  });
  if (query.isPending) return <DataLoading />;
  if (query.isError && !(query.error instanceof ApiError && query.error.status === 404)) return <DataError error={query.error} retry={() => void query.refetch()} />;
  return <form onSubmit={submit} noValidate className="flex flex-col gap-5"><FieldGroup>
    <TextField id="sumber-statistik" label="Sumber angka program" placeholder="Rekap resmi dinas" {...form.register("sumber")} error={form.formState.errors.sumber?.message} />
    <p className="text-sm text-muted-foreground">Isi angka resmi per kecamatan. Total kabupaten dihitung dari seluruh baris; tidak diambil dari jumlah rumah pada file survei.</p>
    {rows.fields.map((row, index) => <fieldset key={row.id} className="flex flex-col gap-4 rounded-lg border p-4"><legend className="px-1 text-sm">Kecamatan {index + 1}</legend><TextField id={`kecamatan-${index}`} label="Nama kecamatan" {...form.register(`per_kecamatan.${index}.kecamatan`)} error={form.formState.errors.per_kecamatan?.[index]?.kecamatan?.message} /><div className="grid gap-3 sm:grid-cols-3">{([['total_rtlh', 'Jumlah RTLH'], ['kuota', 'Kuota'], ['realisasi', 'Realisasi']] as const).map(([key, label]) => <TextField key={key} id={`${key}-${index}`} label={label} type="number" min={0} {...form.register(`per_kecamatan.${index}.${key}`)} error={form.formState.errors.per_kecamatan?.[index]?.[key]?.message} />)}</div><Button type="button" variant="outline" className="w-fit" disabled={rows.fields.length === 1} onClick={() => rows.remove(index)}>Hapus kecamatan</Button></fieldset>)}
    <Button type="button" variant="outline" className="w-fit" onClick={() => rows.append(emptyRow)} disabled={rows.fields.length >= 100}>Tambah kecamatan</Button>
    <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-4 accent-primary" {...form.register("is_dummy")} />Angka ini data contoh, bukan angka resmi</label>
    <p className="text-xs text-muted-foreground">Menyimpan statistik tidak mengubah publikasi aktif. Buat draft baru jika ingin menerbitkan revisi.</p>
  </FieldGroup><SubmitButton pending={save.isPending}>Simpan statistik {year}</SubmitButton></form>;
}
