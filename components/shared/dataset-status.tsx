import { Badge } from "@/components/ui/badge";
import { datasetStatusLabels } from "@/lib/ui/dataset";
import type { DatasetStatus } from "@/types/dataset";

export function DatasetStatusBadge({ status }: { status: DatasetStatus }) {
  return <Badge variant={status === "GAGAL" ? "destructive" : status === "SELESAI" ? "secondary" : "outline"}>{datasetStatusLabels[status]}</Badge>;
}
