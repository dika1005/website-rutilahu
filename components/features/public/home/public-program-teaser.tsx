import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function PublicProgramTeaser() {
  return <section className="paper-panel flex flex-col gap-6 rounded-lg border p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
    <div className="flex max-w-3xl flex-col gap-3">
      <h2 className="text-2xl leading-tight sm:text-3xl">Syarat dan alur program</h2>
      <p className="text-muted-foreground">Baca ketentuan penerima, tahapan pengajuan, dan penjelasan bobot penilaian di halaman informasi program.</p>
    </div>
    <Link href="/informasi#syarat" className="flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-gold-ink underline decoration-primary/60 underline-offset-4 hover:decoration-gold-ink">
      Lihat syarat dan alur <ArrowUpRight aria-hidden size={16} />
    </Link>
  </section>;
}
