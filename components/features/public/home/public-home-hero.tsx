import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

export function PublicHomeHero() {
  return <section aria-labelledby="profil-dinas" className="paper-panel grid gap-9 rounded-xl border p-6 sm:p-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(17rem,.65fr)] lg:items-end lg:gap-16 lg:p-12">
    <div className="flex flex-col items-start gap-6">
      <h1 id="profil-dinas" className="max-w-4xl text-4xl leading-[1.1] sm:text-5xl lg:text-[3.5rem]">Dinas Perumahan, Kawasan Permukiman dan Pertanahan</h1>
      <p className="text-base font-medium text-gold-ink">Pemerintah Kabupaten Kuningan</p>
      <p className="max-w-2xl text-base leading-7 text-muted-foreground">Disperkimtan menangani urusan perumahan, kawasan permukiman, dan pertanahan di Kabupaten Kuningan. Halaman ini menyajikan informasi program bedah rumah serta ringkasan penanganan RTLH.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><a href="#statistik">Lihat ringkasan program</a></Button>
        <Button asChild variant="outline"><Link href="/informasi">Informasi program</Link></Button>
      </div>
    </div>
    <aside className="flex flex-col gap-4 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
      <h2 className="text-2xl">Tentang instansi</h2>
      <p className="leading-7 text-muted-foreground">Kenali layanan, kegiatan, dan informasi kelembagaan melalui situs Disperkimtan.</p>
      <Button asChild variant="link" className="w-fit justify-start px-0"><a href="https://disperkimtan.kuningankab.go.id/" target="_blank" rel="noopener noreferrer">Situs resmi dinas<span className="sr-only"> (tab baru)</span><ArrowUpRight aria-hidden data-icon="inline-end" /></a></Button>
    </aside>
  </section>;
}
