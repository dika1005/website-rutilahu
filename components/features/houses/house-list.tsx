"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { SortingState } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/shared/form-field";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { Pagination } from "@/components/shared/pagination";
import { useDataset, useDatasets } from "@/hooks/api/use-datasets";
import { useCorrectHouse, useHouse, useHouses } from "@/hooks/api/use-houses";
import { categoryOptions } from "@/lib/ui/format";
import { getErrorMessage } from "@/lib/api/error";
import { datasetUploadHref, parseDatasetId } from "@/lib/ui/dataset";
import { HouseTable } from "./house-table";
import { HouseDetail, correctionFormSchema, type CorrectionValues } from "./house-detail";
import type { HouseCategory } from "@/types/house";
import { toast } from "sonner";
import { DatasetExportButton } from "@/components/features/upload/dataset-export-button";

export function HouseList() {
  const params = useSearchParams();
  const [datasetPage, setDatasetPage] = useState(1);
  const datasets = useDatasets({ page: datasetPage, limit: 100, status: "SELESAI" });
  const [selection, setSelection] = useState<number | null>(null);
  const requestedId = selection ?? parseDatasetId(params.get("dataset_id"));
  const requested = useDataset(requestedId);
  const datasetRows = datasets.data?.data ?? [];
  const datasetId = requestedId ?? datasetRows[0]?.id ?? null;
  const [category, setCategory] = useState<HouseCategory | "">("");
  const [desa, setDesa] = useState("");
  const [appliedDesa, setAppliedDesa] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "skor_dinas", desc: true }]);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const sort = sorting[0]?.id === "desa" ? "desa" : "skor_dinas";
  const direction = sorting[0]?.desc === false ? "asc" : "desc";
  const ready = requestedId === null || requested.data?.data.status === "SELESAI";
  const houses = useHouses(datasetId && ready ? { dataset_id: datasetId, page, limit: 20, sort, direction, ...(category ? { kategori: category } : {}), ...(appliedDesa ? { desa: appliedDesa } : {}) } : null);
  const detail = useHouse(selectedId);
  const correct = useCorrectHouse();
  const form = useForm<CorrectionValues>({ resolver: zodResolver(correctionFormSchema), defaultValues: { kategori_koreksi: null, catatan: "" } });
  useEffect(() => { if (detail.data?.data) form.reset({ kategori_koreksi: detail.data.data.koreksi?.kategori_koreksi ?? null, catatan: detail.data.data.koreksi?.catatan ?? "" }); }, [detail.data?.data, form]);
  const save = form.handleSubmit(async values => { if (!selectedId) return; try { await correct.mutateAsync({ id: selectedId, input: values }); toast.success("Koreksi tersimpan."); } catch (error) { toast.error(getErrorMessage(error)); } });
  const options = [...datasetRows];
  if (requested.data?.data.status === "SELESAI" && !options.some(row => row.id === requestedId)) options.unshift(requested.data.data);
  const reset = () => { setCategory(""); setDesa(""); setAppliedDesa(""); setSorting([{ id: "skor_dinas", desc: true }]); setPage(1); };
  return <div className="page-stack"><PageHeading title="Urutan rumah" description="Pilih dataset yang selesai diproses. Skor dinas tertinggi tampil lebih dahulu; klik nomor urutan untuk detail dan koreksi." action={datasetId && ready ? <DatasetExportButton id={datasetId} /> : undefined} />
    <Card><CardContent className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto]">
      <SelectField id="dataset" label="Dataset selesai" value={datasetId ? String(datasetId) : ""} onChange={value => { setSelection(Number(value)); setSelectedId(null); reset(); window.history.replaceState(null, "", `/dashboard/rumah?dataset_id=${value}`); }} options={options.map(row => ({ value: String(row.id), label: `${row.nama} · ${row.tahun}${row.isDummy ? " · Contoh" : ""}` }))} placeholder="Pilih dataset" />
      <SelectField id="kategori" label="Kategori" value={category || "all"} onChange={value => { setCategory(value === "all" ? "" : value as HouseCategory); setPage(1); }} options={[{value:"all", label:"Semua kategori"}, ...categoryOptions]} />
      <div className="flex flex-col gap-2"><label htmlFor="house-desa-filter" className="text-sm font-medium">Desa</label><Input id="house-desa-filter" value={desa} onChange={event => setDesa(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); setAppliedDesa(desa.trim()); setPage(1); } }} placeholder="Cari desa" maxLength={100} /></div>
      <div className="flex gap-2 self-end"><Button variant="outline" onClick={() => { setAppliedDesa(desa.trim()); setPage(1); }}>Terapkan</Button><Button variant="outline" onClick={reset}>Reset</Button></div>
      {(datasets.data?.meta.totalPages ?? 0) > 1 && <div className="col-span-full"><Pagination meta={datasets.data?.meta} onChange={setDatasetPage} /></div>}
    </CardContent></Card>
    {datasets.isPending || (requestedId && requested.isPending) ? <DataLoading />
      : datasets.isError ? <DataError error={datasets.error} retry={() => void datasets.refetch()} />
      : requestedId && requested.isError ? <DataError error={requested.error} retry={() => void requested.refetch()} />
      : requestedId && !ready ? <DataEmpty title="Dataset belum siap" description="Selesaikan validasi dan pemrosesan sebelum melihat urutan rumah." action={<Button asChild><Link href={datasetUploadHref(requestedId)}>Lihat status dataset</Link></Button>} />
      : !datasetId ? <DataEmpty title="Belum ada hasil pemrosesan" description="Hasil muncul setelah status dataset Selesai. Jika sudah mengunggah, buka riwayat untuk melihat validasi dan antrean; tidak perlu mengunggah ulang." action={<Button asChild><Link href="/dashboard/dataset">Lihat riwayat dataset</Link></Button>} />
      : houses.isPending ? <DataLoading /> : houses.isError ? <DataError error={houses.error} retry={() => void houses.refetch()} />
      : !houses.data.data.length ? <DataEmpty description="Tidak ada rumah yang cocok dengan filter ini." action={<Button variant="outline" onClick={reset}>Hapus filter</Button>} />
      : <HouseTable rows={houses.data.data} onSelect={setSelectedId} meta={houses.data.meta} page={page} onPage={setPage} sorting={sorting} onSorting={next => { setSorting(next); setPage(1); }} />}
    <Sheet open={selectedId !== null} onOpenChange={open => { if (!open) setSelectedId(null); }}><SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-xl"><SheetHeader><SheetTitle>Detail rumah</SheetTitle><SheetDescription>Kode anonim dan hasil survei yang tersimpan.</SheetDescription></SheetHeader>{detail.isPending ? <DataLoading /> : detail.isError ? <DataError error={detail.error} retry={() => void detail.refetch()} /> : detail.data?.data ? <HouseDetail house={detail.data.data} form={form} save={save} pending={correct.isPending} /> : null}</SheetContent></Sheet>
  </div>;
}
