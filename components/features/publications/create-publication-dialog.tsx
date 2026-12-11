"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useCreatePublicationDraft, usePublicationOverview } from "@/hooks/api/use-publications";
import { getErrorMessage } from "@/lib/api/error";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { SelectField } from "@/components/shared/form-field";

export function CreatePublicationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [datasetId, setDatasetId] = useState("");
  const overview = usePublicationOverview({ enabled: open });
  const create = useCreatePublicationDraft();
  const candidates = overview.data?.data.datasets ?? [];
  const changeOpen = (value: boolean) => {
    if (create.isPending) return;
    if (!value) setDatasetId("");
    onOpenChange(value);
  };
  const createDraft = async () => {
    if (!datasetId) return;
    try {
      await create.mutateAsync({ dataset_id: Number(datasetId) });
      toast.success("Draft publikasi dibuat.");
      setDatasetId("");
      onOpenChange(false);
    } catch (error) { toast.error(getErrorMessage(error)); }
  };

  return <Dialog open={open} onOpenChange={changeOpen}>
    <DialogContent>
      <DialogHeader><DialogTitle>Buat draft publikasi</DialogTitle><DialogDescription>Gunakan dataset selesai dan statistik program untuk tahun yang sama.</DialogDescription></DialogHeader>
      {overview.isPending ? <DataLoading />
        : overview.isError ? <DataError error={overview.error} retry={() => void overview.refetch()} />
        : !candidates.length ? <DataEmpty className="min-h-40 border-0 px-0" title="Belum ada dataset selesai" description="Minta petugas menyelesaikan validasi dan pemrosesan dataset. Setelah itu, dataset akan tersedia di sini." />
        : <SelectField id="dataset-publikasi" label="Dataset" value={datasetId} onChange={setDatasetId} disabled={create.isPending} options={candidates.map(item => ({ value: String(item.id), label: `${item.nama} · ${item.tahun}${item.isDummy ? " · Data contoh" : ""}` }))} placeholder="Pilih dataset selesai" />}
      <DialogFooter>
        <Button variant="outline" onClick={() => changeOpen(false)} disabled={create.isPending}>Batal</Button>
        <Button onClick={createDraft} disabled={!datasetId || !candidates.length || overview.isError || create.isPending} aria-busy={create.isPending}>{create.isPending ? "Membuat draft…" : "Buat draft"}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}
