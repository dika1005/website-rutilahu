"use client";
import { DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { useProgramInfo } from "@/hooks/api/use-public";

export function PublicProgramSections({ showHeading = false }: { showHeading?: boolean }) {
  const query = useProgramInfo();
  const info = query.data?.data;

  if (query.isPending) return <DataLoading />;
  if (query.isError) return <DataError error={query.error} retry={() => void query.refetch()} />;
  if (!info) return null;

  return <div className="flex flex-col gap-12 sm:gap-16">
    {showHeading && <PageHeading title="Informasi program" description={info.keterangan} />}
    <section id="penilaian" className="scroll-mt-28 grid gap-7 border-t pt-8 sm:pt-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-14">
      <div className="flex flex-col gap-4">
        <h2 className="text-3xl leading-tight sm:text-4xl">Dasar penilaian dinas</h2>
        <p className="text-muted-foreground">Skor menggabungkan kondisi struktur, bagian non-struktural, dan kecukupan ruang sesuai bobot penilaian dinas.</p>
        <p className="font-heading text-2xl text-gold-ink sm:text-3xl">{info.rumus}</p>
      </div>
      <div className="paper-panel flex flex-col gap-5 rounded-lg border p-5 sm:p-7">
        <dl className="flex flex-col gap-5">
          {[["Kolom dan balok", info.bobot.struktur], ["Atap, dinding, dan lantai", info.bobot.non_struktur], ["Kecukupan ruang", info.bobot.kecukupan_ruang]].map(([label, weight]) => {
            const percent = Number(weight) * 100;
            return <div key={String(label)} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4"><dt className="text-sm">{label}</dt><dd className="font-medium tabular-nums">{percent}%</dd></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} /></div>
            </div>;
          })}
        </dl>
        <div className="border-t pt-4 text-sm leading-6 text-muted-foreground">
          <p>{info.catatan}</p>
        </div>
      </div>
    </section>

    <section id="syarat" className="scroll-mt-28 grid gap-6 border-t pt-8 sm:pt-10 lg:grid-cols-[minmax(15rem,.7fr)_minmax(0,1.3fr)] lg:gap-12">
      <div className="flex flex-col gap-3"><h2 className="text-3xl leading-tight sm:text-4xl">Syarat penerima</h2><p className="text-muted-foreground">Persyaratan akhir dan kelayakan diverifikasi oleh pemerintah desa dan dinas.</p></div>
      <ul className="flex flex-col divide-y border-y">
        {info.syarat.map(item => <li key={item} className="py-5 text-base leading-7">{item}</li>)}
      </ul>
    </section>

    <section id="alur" className="scroll-mt-28 grid gap-6 border-t pt-8 sm:pt-10 lg:grid-cols-[minmax(15rem,.7fr)_minmax(0,1.3fr)] lg:gap-12">
      <div className="flex flex-col gap-3"><h2 className="text-3xl leading-tight sm:text-4xl">Alur penanganan</h2><p className="text-muted-foreground">Urutan pengajuan hingga penetapan penerima bantuan.</p></div>
      <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {info.alur.map((item, index) => <li key={item} className="flex min-h-20 items-start gap-4 border-t pt-4">
          <span className="font-heading text-2xl leading-none text-gold-ink">{String(index + 1).padStart(2, "0")}</span>
          <span className="max-w-prose leading-6">{item}</span>
        </li>)}
      </ol>
    </section>
  </div>;
}
