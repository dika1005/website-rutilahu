"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { createColumnHelper, rowPaginationFeature, rowSortingFeature, tableFeatures, useTable, type SortingState } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { FormEventHandler } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/shared/form-field";
import { CategoryBadge } from "@/components/shared/category-badge";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { Pagination } from "@/components/shared/pagination";
import { SubmitButton } from "@/components/shared/submit-button";
import { useDatasets } from "@/hooks/api/use-datasets";
import { useCorrectHouse, useHouse, useHouses } from "@/hooks/api/use-houses";
import { categoryOptions, formatScore } from "@/lib/ui/format";
import { getErrorMessage } from "@/lib/api/error";
import type { House, HouseCategory } from "@/types/house";
import { toast } from "sonner";

const correctionSchema = z.object({ kategori_koreksi: z.enum(["baik", "ringan", "sedang", "berat"]).nullable(), catatan: z.string().max(2000).nullable() });
type CorrectionValues = z.infer<typeof correctionSchema>;
const houseFeatures = tableFeatures({ rowPaginationFeature, rowSortingFeature });
const houseColumn = createColumnHelper<typeof houseFeatures, House>();
const houseColumns = houseColumn.columns([
  houseColumn.display({ id: "rank", header: "Urutan", enableSorting: false }),
  houseColumn.accessor("desa", { header: "Desa", cell: info => <>{info.getValue()}<span className="block text-xs font-normal text-muted-foreground">{info.row.original.kecamatan}</span></> }),
  houseColumn.accessor("skor_dinas", { header: "Skor dinas", cell: info => formatScore(info.getValue()) }),
  houseColumn.accessor("kategori_dinas", { header: "Kategori", cell: info => <CategoryBadge category={info.getValue()} /> }),
  houseColumn.display({ id: "correction", header: "Koreksi", enableSorting: false, cell: info => info.row.original.koreksi ? "Sudah dikoreksi" : "Belum dikoreksi" }),
]);
const emptyHouses: House[] = [];

export function HouseList() {
  const datasets = useDatasets({ page: 1, limit: 20 });
  const [datasetId, setDatasetId] = useState<number | null>(null);
  const [category, setCategory] = useState<HouseCategory | "">("");
  const [desa, setDesa] = useState("");
  const [appliedDesa, setAppliedDesa] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "skor_dinas", desc: true }]);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const sort = sorting[0]?.id === "desa" ? "desa" : "skor_dinas";
  const direction = sorting[0]?.desc === false ? "asc" : "desc";
  const houses = useHouses(datasetId ? { dataset_id: datasetId, page, limit: 20, sort, direction, ...(category ? { kategori: category } : {}), ...(appliedDesa ? { desa: appliedDesa } : {}) } : null);
  const detail = useHouse(selectedId);
  const correct = useCorrectHouse();
  const form = useForm<CorrectionValues>({ resolver: zodResolver(correctionSchema), defaultValues: { kategori_koreksi: null, catatan: "" } });
  useEffect(() => { if (detail.data?.data) form.reset({ kategori_koreksi: detail.data.data.koreksi?.kategori_koreksi ?? null, catatan: detail.data.data.koreksi?.catatan ?? "" }); }, [detail.data?.data, form]);
  const save = form.handleSubmit(async values => { if (!selectedId) return; try { await correct.mutateAsync({ id: selectedId, input: values }); toast.success("Koreksi tersimpan."); } catch (error) { toast.error(getErrorMessage(error)); } });
  const datasetRows = datasets.data?.data.filter(row => row.status === "SELESAI") ?? [];
  return <div className="page-stack"><PageHeading title="Urutan rumah" description="Urutan berdasarkan skor dinas. Data model dan SHAP belum tersedia pada tahap ini." />
    <Card><CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_1fr_1fr_auto]"><SelectField id="dataset" label="Dataset selesai" value={datasetId ? String(datasetId) : ""} onChange={value => { setDatasetId(Number(value)); setPage(1); }} options={datasetRows.map(row => ({ value: String(row.id), label: `${row.nama} · ${row.tahun}` }))} placeholder="Pilih dataset" /><SelectField id="kategori" label="Kategori" value={category} onChange={value => { setCategory(value as HouseCategory | ""); setPage(1); }} options={categoryOptions} placeholder="Semua kategori" /><div className="flex flex-col gap-2"><label htmlFor="desa" className="text-sm font-medium">Desa</label><Input id="desa" value={desa} onChange={event => setDesa(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); setAppliedDesa(desa.trim()); setPage(1); } }} placeholder="Cari desa" /></div><div className="flex gap-2 self-end"><Button variant="outline" onClick={() => { setAppliedDesa(desa.trim()); setPage(1); }}>Terapkan</Button><Button variant="outline" onClick={() => { setCategory(""); setDesa(""); setAppliedDesa(""); setSorting([{ id: "skor_dinas", desc: true }]); setPage(1); }}>Reset</Button></div></CardContent></Card>
    {!datasetRows.length && !datasets.isPending ? <DataEmpty description="Belum ada dataset selesai untuk ditampilkan." action={<Button asChild><a href="/dashboard/unggah">Unggah dataset</a></Button>} /> : !datasetId ? <DataEmpty description="Pilih dataset untuk melihat urutan rumah." action={<Button variant="outline" onClick={() => void datasets.refetch()}>Muat ulang</Button>} /> : houses.isPending ? <DataLoading /> : houses.isError ? <DataError error={houses.error} retry={() => void houses.refetch()} /> : !(houses.data?.data.length) ? <DataEmpty description="Tidak ada rumah yang cocok dengan filter ini." action={<Button variant="outline" onClick={() => { setCategory(""); setDesa(""); setAppliedDesa(""); }}>Hapus filter</Button>} /> : <HouseTable rows={houses.data.data} onSelect={setSelectedId} meta={houses.data.meta} page={page} onPage={setPage} sorting={sorting} onSorting={next => { setSorting(next); setPage(1); }} />}
    <Sheet open={selectedId !== null} onOpenChange={open => { if (!open) setSelectedId(null); }}><SheetContent className="w-full overflow-y-auto sm:max-w-xl"><SheetHeader><SheetTitle>Detail rumah</SheetTitle><SheetDescription>Kode anonim dan hasil survei yang tersimpan.</SheetDescription></SheetHeader>{detail.isPending ? <DataLoading /> : detail.isError ? <DataError error={detail.error} retry={() => void detail.refetch()} /> : detail.data?.data ? <HouseDetail house={detail.data.data} form={form} save={save} pending={correct.isPending} /> : null}</SheetContent></Sheet>
  </div>;
}

function HouseTable({ rows, onSelect, meta, page, onPage, sorting, onSorting }: { rows: House[]; onSelect: (id: number) => void; meta?: NonNullable<ReturnType<typeof useHouses>['data']>['meta']; page: number; onPage: (page: number) => void; sorting: SortingState; onSorting: (next: SortingState) => void }) {
  const table = useTable({
    features: houseFeatures, columns: houseColumns, data: rows.length ? rows : emptyHouses,
    state: { sorting, pagination: { pageIndex: page - 1, pageSize: meta?.limit ?? 20 } },
    onSortingChange: updater => { const next = typeof updater === "function" ? updater(sorting) : updater; onSorting(next.slice(0, 1)); },
    onPaginationChange: updater => { const current = { pageIndex: page - 1, pageSize: meta?.limit ?? 20 }; const next = typeof updater === "function" ? updater(current) : updater; onPage(next.pageIndex + 1); },
    manualSorting: true, manualPagination: true, rowCount: meta?.total ?? rows.length,
  });
  return <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Daftar urutan rumah</caption><thead className="bg-muted/50">{table.getHeaderGroups().map(group => <tr key={group.id}>{group.headers.map(header => <th key={header.id} colSpan={header.colSpan} scope="col" aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined} className={`px-5 py-3 ${header.id === "skor_dinas" ? "text-right" : "text-left"}`}>{header.isPlaceholder ? null : <div className="flex items-center gap-1"><button type="button" className="inline-flex min-h-11 items-center gap-2" disabled={!header.column.getCanSort()} onClick={header.column.getToggleSortingHandler()} aria-label={header.column.getCanSort() ? `Urutkan berdasarkan ${String(header.column.columnDef.header)}` : undefined}><table.FlexRender header={header} />{header.column.getCanSort() && (header.column.getIsSorted() === "asc" ? <ArrowUp aria-hidden size={14} /> : header.column.getIsSorted() === "desc" ? <ArrowDown aria-hidden size={14} /> : <ChevronsUpDown aria-hidden size={14} />)}</button></div>}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row => <tr key={row.id} onClick={() => onSelect(row.original.id)} className="cursor-pointer border-t transition-colors hover:bg-muted/30"><td className="px-5 py-4 tabular-nums"><button type="button" className="min-h-11 min-w-11 text-left underline decoration-transparent underline-offset-4 hover:decoration-current" aria-label={`Lihat detail urutan ${(page - 1) * (meta?.limit ?? 20) + row.index + 1}, ${row.original.desa}`} onClick={() => onSelect(row.original.id)}>{(page - 1) * (meta?.limit ?? 20) + row.index + 1}</button></td>{row.getAllCells().slice(1).map(cell => <td key={cell.id} className={`px-5 py-4 ${cell.column.id === "skor_dinas" ? "text-right tabular-nums" : ""}`}><table.FlexRender cell={cell} /></td>)}</tr>)}</tbody></table></div><div className="px-5 pb-5"><Pagination meta={meta} onChange={onPage} /></div></CardContent></Card>;
}

function HouseDetail({ house, form, save, pending }: { house: NonNullable<ReturnType<typeof useHouse>['data']>['data']; form: ReturnType<typeof useForm<CorrectionValues>>; save: FormEventHandler<HTMLFormElement>; pending: boolean }) {
  return <div className="flex flex-col gap-8 px-4 pb-6 sm:px-6"><dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-b pb-6"><div><dt className="text-xs text-muted-foreground">Desa</dt><dd>{house.desa}</dd></div><div><dt className="text-xs text-muted-foreground">Kecamatan</dt><dd>{house.kecamatan}</dd></div><div><dt className="text-xs text-muted-foreground">Skor dinas</dt><dd className="tabular-nums">{formatScore(house.skor_dinas)}</dd></div><div><dt className="text-xs text-muted-foreground">Kategori</dt><dd><CategoryBadge category={house.kategori_dinas} /></dd></div></dl><section className="flex flex-col gap-3"><h3 className="font-heading text-xl">Alasan model</h3><p className="text-sm text-muted-foreground">Hasil SHAP akan tersedia setelah model diterapkan.</p><div className="flex min-h-20 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">Belum tersedia</div></section><form onSubmit={save} className="flex flex-col gap-4 border-t pt-6"><h3 className="font-heading text-xl">Koreksi petugas</h3><SelectField id="kategori_koreksi" label="Kategori koreksi" value={form.watch("kategori_koreksi") ?? ""} onChange={value => form.setValue("kategori_koreksi", value as HouseCategory)} options={categoryOptions} placeholder="Tidak ada koreksi" error={form.formState.errors.kategori_koreksi?.message} /><div className="flex flex-col gap-2"><label htmlFor="catatan" className="text-sm font-medium">Catatan</label><textarea id="catatan" className="min-h-28 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" placeholder="Catatan verifikasi lapangan" {...form.register("catatan")} /></div><SubmitButton pending={pending}>Simpan koreksi</SubmitButton></form></div>;
}
