import { Check, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricRow } from "@/components/shared/metric-row";
import { formatDate } from "@/lib/ui/format";
import type { Publication, PublicationStatus } from "@/types/publication";

const statusLabels: Record<PublicationStatus, string> = { DRAFT: "Menunggu persetujuan", DISETUJUI: "Tayang", DITARIK: "Ditarik" };

export function PublicationCard({ publication, approve, unpublish, pending }: { publication: Publication; approve: () => void; unpublish: () => void; pending: boolean }) {
  return <Card id={`publikasi-${publication.id}`} className="scroll-mt-28">
    <CardHeader>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1"><CardTitle><h2>Publikasi {publication.tahun}</h2></CardTitle><CardDescription>Dibuat {formatDate(publication.createdAt)} · Dataset #{publication.datasetId}</CardDescription></div>
        <div className="flex flex-wrap gap-2"><Badge variant="secondary">{statusLabels[publication.status]}</Badge>{publication.isDummy && <Badge variant="outline">Data contoh</Badge>}</div>
      </div>
    </CardHeader>
    <CardContent className="flex flex-col gap-5">
      <MetricRow data={publication.data.summary} />
      {publication.status === "DRAFT" && <Button onClick={approve} disabled={pending} className="w-fit"><Check aria-hidden data-icon="inline-start" />Setujui</Button>}
      {publication.status === "DISETUJUI" && <Button variant="outline" onClick={unpublish} disabled={pending} className="w-fit"><EyeOff aria-hidden data-icon="inline-start" />Tarik dari publik</Button>}
    </CardContent>
  </Card>;
}
