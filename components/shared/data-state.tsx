import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/error";
import { cn } from "cn";

export function DataLoading({ chart = false }: { chart?: boolean }) {
  return <div role="status" aria-label="Memuat data" className="flex flex-col gap-4 py-6"><span className="sr-only">Memuat data…</span>
    {chart ? <Skeleton className="h-72 w-full" /> : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
  </div>;
}
export function DataError({ error, retry }: { error: unknown; retry?: () => void }) {
  return <Alert variant="destructive"><AlertTitle>Data belum dimuat</AlertTitle><AlertDescription className="flex flex-col items-start gap-3">{getErrorMessage(error)}{retry && <Button variant="outline" onClick={retry}>Coba lagi</Button>}</AlertDescription></Alert>;
}
export function DataEmpty({ title = "Belum ada data", description, action, className }: { title?: string; description: string; action?: React.ReactNode; className?: string }) {
  return <Empty className={cn("min-h-56 rounded-lg border", className)}><EmptyHeader><EmptyTitle>{title}</EmptyTitle><EmptyDescription>{description}</EmptyDescription></EmptyHeader>{action && <EmptyContent>{action}</EmptyContent>}</Empty>;
}
