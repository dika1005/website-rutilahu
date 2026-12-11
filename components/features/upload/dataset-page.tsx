"use client";

import Link from "next/link";
import { useState } from "react";
import { FileUp } from "lucide-react";
import { useDatasets } from "@/hooks/api/use-datasets";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { SelectField } from "@/components/shared/form-field";
import { PageHeading } from "@/components/shared/page-heading";
import { DatasetHistory } from "./dataset-history";
import { ProcessingHealth } from "@/components/shared/processing-health";
import type { DatasetStatus } from "@/types/dataset";
import { datasetStatusLabels } from "@/lib/ui/dataset";

const statusOptions = [
  { value: "all", label: "Semua status" },
  ...Object.entries(datasetStatusLabels).map(([value, label]) => ({ value, label })),
];

export function DatasetPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const query = useDatasets({ page, limit: 10, ...(status === "all" ? {} : { status: status as DatasetStatus }) });

  return <div className="page-stack">
    <PageHeading title="Riwayat dataset" description="Pantau seluruh unggahan. Buka validasi untuk melanjutkan proses atau lihat hasil dataset yang selesai." action={<Button asChild><Link href="/dashboard/unggah"><FileUp aria-hidden data-icon="inline-start" />Unggah dataset</Link></Button>} />
    <div className="flex flex-wrap items-end justify-between gap-4"><FieldGroup className="w-full max-w-xs"><SelectField id="filter-status" label="Status dataset" value={status} onChange={value => { setStatus(value); setPage(1); }} options={statusOptions} /></FieldGroup><ProcessingHealth /></div>
    <DatasetHistory query={query} onPage={setPage} filtered={status !== "all"} />
  </div>;
}
