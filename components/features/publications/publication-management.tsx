"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataEmpty, DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { useApprovePublication, usePublicationOverview, useUnpublishPublication } from "@/hooks/api/use-publications";
import { useHashScroll } from "@/hooks/use-hash-scroll";
import { getErrorMessage } from "@/lib/api/error";
import { CreatePublicationDialog } from "./create-publication-dialog";
import { PublicationCard } from "./publication-card";

export function PublicationManagement() {
  const [createOpen, setCreateOpen] = useState(false);
  const [confirming, setConfirming] = useState<number | null>(null);
  const overview = usePublicationOverview();
  const approve = useApprovePublication();
  const unpublish = useUnpublishPublication();
  useHashScroll(overview.isSuccess ? "publications" : undefined);

  const approveDraft = async (id: number) => {
    try {
      await approve.mutateAsync(id);
      toast.success("Publikasi disetujui.");
    } catch (error) { toast.error(getErrorMessage(error)); }
  };
  const unpublishActive = async () => {
    if (!confirming) return;
    try {
      await unpublish.mutateAsync(confirming);
      toast.success("Publikasi ditarik.");
      setConfirming(null);
    } catch (error) { toast.error(getErrorMessage(error)); }
  };

  return <div className="page-stack">
    <PageHeading title="Persetujuan publikasi" description="Tinjau angka agregat sebelum ditampilkan pada halaman publik." action={
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline"><Link href="/dashboard/statistik">Statistik program</Link></Button>
        <Button onClick={() => setCreateOpen(true)}><Plus aria-hidden data-icon="inline-start" />Buat draft</Button>
      </div>
    } />
    {overview.isPending ? <DataLoading />
      : overview.isError ? <DataError error={overview.error} retry={() => void overview.refetch()} />
      : !overview.data.data.publications.length ? <DataEmpty description="Belum ada publikasi untuk ditinjau." action={<Button onClick={() => setCreateOpen(true)}><Plus aria-hidden data-icon="inline-start" />Buat draft</Button>} />
      : <div className="flex flex-col gap-5">{overview.data.data.publications.map(publication => <PublicationCard
        key={publication.id}
        publication={publication}
        approve={() => void approveDraft(publication.id)}
        unpublish={() => setConfirming(publication.id)}
        pending={approve.isPending || unpublish.isPending}
      />)}</div>}
    <CreatePublicationDialog open={createOpen} onOpenChange={setCreateOpen} />
    <Dialog open={confirming !== null} onOpenChange={open => { if (!open && !unpublish.isPending) setConfirming(null); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tarik publikasi?</DialogTitle>
          <DialogDescription>Publikasi ini akan ditarik dari halaman publik. Buat draft baru untuk menayangkan revisinya.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setConfirming(null)} disabled={unpublish.isPending}>Batal</Button>
          <Button variant="destructive" onClick={unpublishActive} disabled={unpublish.isPending} aria-busy={unpublish.isPending}>{unpublish.isPending ? "Menarik publikasi…" : "Tarik dari publik"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>;
}
