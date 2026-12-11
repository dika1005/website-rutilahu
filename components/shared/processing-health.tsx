"use client";

import { useWorkerHealth } from "@/hooks/api/use-dataset-research";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ProcessingHealth() {
  const query = useWorkerHealth();
  const label = query.isPending ? "Memeriksa…" : query.isError ? "Belum dapat diperiksa" : query.data.data.status === "ACTIVE" ? "Aktif" : "Belum terpantau aktif";
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
    <span>Layanan pemrosesan</span><Badge variant="outline">{label}</Badge>
    {query.isError && <Button type="button" variant="link" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>Periksa lagi</Button>}
  </div>;
}
