"use client";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { createColumnHelper, rowPaginationFeature, rowSortingFeature, tableFeatures, useTable, type SortingState } from "@tanstack/react-table";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge } from "@/components/shared/category-badge";
import { Pagination } from "@/components/shared/pagination";
import { formatScore } from "@/lib/ui/format";
import type { House } from "@/types/house";
import type { useHouses } from "@/hooks/api/use-houses";
const houseFeatures = tableFeatures({ rowPaginationFeature, rowSortingFeature });
const houseColumn = createColumnHelper<typeof houseFeatures, House>();
const houseColumns = houseColumn.columns([
  houseColumn.display({ id: "rank", header: "Urutan", enableSorting: false }),
  houseColumn.accessor("desa", { header: "Desa", cell: info => <>{info.getValue()}<span className="block text-xs font-normal text-muted-foreground">{info.row.original.kecamatan}</span></> }),
  houseColumn.accessor("skor_dinas", { header: "Skor dinas", cell: info => formatScore(info.getValue()) }),
  houseColumn.accessor("kategori_dinas", { header: "Kategori", enableSorting: false, cell: info => <CategoryBadge category={info.getValue()} /> }),
  houseColumn.display({ id: "correction", header: "Koreksi", enableSorting: false, cell: info => info.row.original.koreksi ? "Sudah dikoreksi" : "Belum dikoreksi" }),
]);
const emptyHouses: House[] = [];

export function HouseTable({ rows, onSelect, meta, page, onPage, sorting, onSorting }: { rows: House[]; onSelect: (id: number) => void; meta?: NonNullable<ReturnType<typeof useHouses>['data']>['meta']; page: number; onPage: (page: number) => void; sorting: SortingState; onSorting: (next: SortingState) => void }) {
  const table = useTable({
    features: houseFeatures, columns: houseColumns, data: rows.length ? rows : emptyHouses,
    state: { sorting, pagination: { pageIndex: page - 1, pageSize: meta?.limit ?? 20 } },
    onSortingChange: updater => { const next = typeof updater === "function" ? updater(sorting) : updater; onSorting(next.slice(0, 1)); },
    onPaginationChange: updater => { const current = { pageIndex: page - 1, pageSize: meta?.limit ?? 20 }; const next = typeof updater === "function" ? updater(current) : updater; onPage(next.pageIndex + 1); },
    manualSorting: true, manualPagination: true, rowCount: meta?.total ?? rows.length,
  });
  return <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Daftar urutan rumah</caption><thead className="bg-muted/50">{table.getHeaderGroups().map(group => <tr key={group.id}>{group.headers.map(header => <th key={header.id} colSpan={header.colSpan} scope="col" aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined} className={`px-5 py-3 ${header.id === "skor_dinas" ? "text-right" : "text-left"}`}>{header.isPlaceholder ? null : <div className="flex items-center gap-1"><button type="button" className="inline-flex min-h-11 items-center gap-2" disabled={!header.column.getCanSort()} onClick={header.column.getToggleSortingHandler()} aria-label={header.column.getCanSort() ? `Urutkan berdasarkan ${String(header.column.columnDef.header)}` : undefined}><table.FlexRender header={header} />{header.column.getCanSort() && (header.column.getIsSorted() === "asc" ? <ArrowUp aria-hidden size={14} /> : header.column.getIsSorted() === "desc" ? <ArrowDown aria-hidden size={14} /> : <ChevronsUpDown aria-hidden size={14} />)}</button></div>}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row => <tr key={row.id} onClick={() => onSelect(row.original.id)} className="cursor-pointer border-t transition-colors hover:bg-muted/30"><td className="px-5 py-4 tabular-nums"><button type="button" className="min-h-11 min-w-11 text-left underline decoration-transparent underline-offset-4 hover:decoration-current" aria-label={`Lihat detail urutan ${(page - 1) * (meta?.limit ?? 20) + row.index + 1}, ${row.original.desa}`} onClick={() => onSelect(row.original.id)}>{(page - 1) * (meta?.limit ?? 20) + row.index + 1}</button></td>{row.getAllCells().slice(1).map(cell => <td key={cell.id} className={`px-5 py-4 ${cell.column.id === "skor_dinas" ? "text-right tabular-nums" : ""}`}><table.FlexRender cell={cell} /></td>)}</tr>)}</tbody></table></div><div className="px-5 pb-5"><Pagination meta={meta} onChange={onPage} /></div></CardContent></Card>;
}

