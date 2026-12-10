import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api";
import { formatNumber } from "@/lib/ui/format";
export function Pagination({ meta, onChange, pending = false }: { meta?: PaginationMeta; onChange: (page: number) => void; pending?: boolean }) {
  if (!meta) return null;
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"><p className="text-xs text-muted-foreground tabular-nums">{formatNumber(meta.total)} data · Halaman {meta.page} dari {Math.max(meta.totalPages, 1)}</p><div className="flex gap-2">
    <Button variant="outline" disabled={pending || meta.page <= 1} onClick={() => onChange(meta.page - 1)}>Sebelumnya</Button><Button variant="outline" disabled={pending || meta.page >= meta.totalPages} onClick={() => onChange(meta.page + 1)}>Berikutnya</Button>
  </div></div>;
}
