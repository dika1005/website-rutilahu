import { Button } from "@/components/ui/button";

export function PublicHomeHero() {
  return <section aria-labelledby="profil-dinas" className="public-hero grid gap-9 rounded-xl border bg-card p-6 sm:p-10 lg:p-12">
    <div className="flex flex-col items-start gap-6">
      <h1 id="profil-dinas" className="max-w-4xl text-4xl leading-[1.1] sm:text-5xl lg:text-[3.5rem]">Dinas Perumahan, Kawasan Permukiman dan Pertanahan</h1>
      <p className="text-base font-medium text-gold-ink">Pemerintah Kabupaten Kuningan</p>
      <p className="max-w-2xl text-base leading-7 text-muted-foreground">Informasi program bedah rumah dan ringkasan penanganan RTLH di Kabupaten Kuningan.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><a href="#statistik">Lihat ringkasan program</a></Button>
      </div>
    </div>
  </section>;
}
