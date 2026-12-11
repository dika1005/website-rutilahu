"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDatasetDownload } from "@/hooks/api/use-dataset-research";

export function DatasetExportButton({ id }: { id: number }) {
  const download = useDatasetDownload();
  return <div className="flex flex-col items-start gap-1"><Button type="button" variant="outline" disabled={download.isPending} onClick={() => download.mutate(id)}>
    <Download aria-hidden data-icon="inline-start" />{download.isPending ? "Menyiapkan ekspor…" : "Ekspor penelitian"}
  </Button><p className="text-xs text-muted-foreground">Seluruh dataset · XLSX</p></div>;
}
