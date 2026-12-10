import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PublicHomeHero() {
  return <section className="paper-panel grid gap-10 rounded-xl border p-6 sm:p-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,.7fr)] lg:items-end lg:gap-16 lg:p-14">
    <div className="flex flex-col items-start gap-6">
      <h1 className="max-w-4xl text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">Informasi prioritas perbaikan rumah di Kabupaten Kuningan</h1>
      <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Pantau angka program yang telah disetujui, pahami dasar penilaian dinas, dan baca tahapan penanganannya.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><a href="#statistik">Lihat ringkasan program</a></Button>
        <Button asChild variant="outline"><Link href="/informasi">Buka informasi lengkap</Link></Button>
      </div>
    </div>
    <aside className="relative isolate flex flex-col gap-5 overflow-hidden border-t border-border/80 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
      <div aria-hidden="true" className="contour-mark pointer-events-none absolute -right-12 -top-10 size-64 rounded-full opacity-60" />
      <p className="relative z-10 text-sm font-medium">Data publik yang disetujui</p>
      <p className="relative z-10 text-sm leading-6 text-muted-foreground">Angka program ditampilkan setelah persetujuan admin. Data yang dapat mengidentifikasi pemilik rumah tidak ditampilkan di halaman ini.</p>
      <Link href="/informasi#penilaian" className="relative z-10 flex min-h-11 items-center text-sm font-medium text-gold-ink underline decoration-primary/60 underline-offset-4 hover:decoration-gold-ink">Pelajari dasar penilaian dinas</Link>
    </aside>
  </section>;
}
