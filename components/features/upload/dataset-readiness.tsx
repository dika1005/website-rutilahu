"use client";

import { useState } from "react";
import { useDatasetQuality } from "@/hooks/api/use-dataset-research";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/ui/format";
import type { Dataset } from "@/types/dataset";

export function DatasetReadiness({ dataset }: { dataset: Dataset }) {
  const [open, setOpen] = useState(false);
  const query = useDatasetQuality(dataset, open);
  return <details className="rounded-lg border" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary className="px-4 py-3 text-sm font-medium">Kelengkapan data penelitian</summary>
    <div className="flex flex-col gap-4 px-4 pb-4">
      <p className="max-w-2xl text-xs text-muted-foreground">Validasi Excel memeriksa kebutuhan skor dinas. Ringkasan ini membantu memeriksa fitur tambahan; belum menentukan kesiapan atau kelayakan model ML.</p>
      {query.isPending ? <Skeleton className="h-32 w-full" /> : query.isError ? <div className="flex flex-wrap items-center gap-3"><p className="text-sm text-muted-foreground">Ringkasan belum dapat dimuat.</p><Button variant="outline" onClick={() => void query.refetch()}>Coba lagi</Button></div> : <>
        <p className="text-sm">{formatNumber(query.data.data.total)} rumah tersimpan{dataset.isDummy ? " · Data contoh" : ""}. Nilai kosong tetap berarti belum diketahui.</p>
        <div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Kelengkapan fitur opsional seluruh rumah dalam dataset</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 text-left font-medium">Fitur opsional</th><th scope="col" className="px-3 py-2 text-right font-medium">Terisi</th><th scope="col" className="py-2 text-right font-medium">Kosong</th></tr></thead>
          <tbody>{query.data.data.fields.map(field => <tr key={field.field} className="border-b last:border-0"><th scope="row" className="py-2 text-left font-normal">{field.label}</th><td className="px-3 py-2 text-right tabular-nums">{formatNumber(field.filled)}</td><td className="py-2 text-right tabular-nums">{formatNumber(field.missing)}</td></tr>)}</tbody>
        </table></div>
        {query.data.data.categories && <div className="flex flex-col gap-2"><h3 className="text-sm font-medium">Sebaran kategori dinas</h3><dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{query.data.data.categories.map(row => <div key={row.category}><dt className="text-xs text-muted-foreground capitalize">{row.category}</dt><dd className="tabular-nums">{formatNumber(row.count)}</dd></div>)}</dl></div>}
        {query.data.data.warnings.length > 0 && <ul className="flex list-disc flex-col gap-1 pl-4 text-xs text-muted-foreground">{query.data.data.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
      </>}
    </div>
  </details>;
}
