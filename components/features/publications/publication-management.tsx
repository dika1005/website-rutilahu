"use client";
import { useState } from "react";
import { Check, EyeOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SelectField } from "@/components/shared/form-field";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { MetricRow } from "@/components/shared/metric-row";
import { PageHeading } from "@/components/shared/page-heading";
import { useCreatePublicationDraft, useApprovePublication, usePublicationOverview, useUnpublishPublication } from "@/hooks/api/use-publications";
import { formatDate } from "@/lib/ui/format";
import { getErrorMessage } from "@/lib/api/error";
import { toast } from "sonner";

export function PublicationManagement() {
  const [createOpen, setCreateOpen] = useState(false); const [datasetId, setDatasetId] = useState(""); const [confirming, setConfirming] = useState<number | null>(null);
  const overview = usePublicationOverview(); const create = useCreatePublicationDraft(); const approve = useApprovePublication(); const unpublish = useUnpublishPublication();
  const candidates = overview.data?.data.datasets ?? [];
  const createDraft = async () => { if (!datasetId) return; try { await create.mutateAsync({ dataset_id: Number(datasetId) }); toast.success("Draft publikasi dibuat."); setCreateOpen(false); setDatasetId(""); } catch (error) { toast.error(getErrorMessage(error)); } };
  const approveDraft = async (id: number) => { try { await approve.mutateAsync(id); toast.success("Publikasi disetujui."); } catch (error) { toast.error(getErrorMessage(error)); } };
  const unpublishActive = async () => { if (!confirming) return; try { await unpublish.mutateAsync(confirming); toast.success("Publikasi ditarik."); setConfirming(null); } catch (error) { toast.error(getErrorMessage(error)); } };
  return <div className="page-stack"><PageHeading title="Persetujuan publikasi" description="Tinjau angka agregat sebelum ditampilkan pada halaman publik." action={<Button onClick={() => setCreateOpen(true)}><Plus aria-hidden data-icon="inline-start" />Buat draft</Button>} />
    {overview.isPending ? <DataLoading /> : overview.isError ? <DataError error={overview.error} retry={() => void overview.refetch()} /> : !(overview.data?.data.publications.length) ? <DataEmpty description="Belum ada publikasi untuk ditinjau." action={<Button onClick={() => setCreateOpen(true)}><Plus aria-hidden data-icon="inline-start" />Buat draft</Button>} /> : <div className="flex flex-col gap-5">{overview.data.data.publications.map(publication => <PublicationCard key={publication.id} publication={publication} approve={() => void approveDraft(publication.id)} unpublish={() => setConfirming(publication.id)} pending={approve.isPending || unpublish.isPending} />)}</div>}
    <Dialog open={createOpen} onOpenChange={setCreateOpen}><DialogContent><DialogHeader><DialogTitle>Buat draft publikasi</DialogTitle><DialogDescription>Pilih dataset yang sudah selesai diproses dan memiliki statistik resmi.</DialogDescription></DialogHeader><SelectField id="dataset-publikasi" label="Dataset" value={datasetId} onChange={setDatasetId} options={candidates.map(item => ({ value: String(item.id), label: `${item.nama} · ${item.tahun}` }))} placeholder="Pilih dataset selesai" /><DialogFooter><Button variant="outline" onClick={() => setCreateOpen(false)}>Batal</Button><Button onClick={createDraft} disabled={!datasetId || create.isPending}>Buat draft</Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={confirming !== null} onOpenChange={open => { if (!open) setConfirming(null); }}><DialogContent><DialogHeader><DialogTitle>Tarik publikasi?</DialogTitle><DialogDescription>Angka akan dihapus dari halaman publik. Draft baru perlu dibuat untuk menayangkannya lagi.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setConfirming(null)}>Batal</Button><Button variant="destructive" onClick={unpublishActive} disabled={unpublish.isPending}>Tarik dari publik</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function PublicationCard({ publication, approve, unpublish, pending }: { publication: import("@/types/publication").Publication; approve: () => void; unpublish: () => void; pending: boolean }) {
  return <Card><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>Publikasi {publication.tahun}</CardTitle><CardDescription>Dibuat {formatDate(publication.createdAt)} · Dataset #{publication.datasetId}</CardDescription></div><span className="text-xs text-muted-foreground">{publication.status}</span></div></CardHeader><CardContent className="flex flex-col gap-5"><MetricRow data={publication.data.summary} /><div className="flex flex-wrap gap-3"><Button onClick={approve} disabled={pending || publication.status !== "DRAFT"}><Check aria-hidden data-icon="inline-start" />Setujui</Button><Button variant="outline" onClick={unpublish} disabled={pending || publication.status !== "DISETUJUI"}><EyeOff aria-hidden data-icon="inline-start" />Tarik</Button></div></CardContent></Card>;
}
