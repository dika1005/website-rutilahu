"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataError, DataLoading } from "@/components/shared/data-state";
import { PageHeading } from "@/components/shared/page-heading";
import { useProgramInfo } from "@/hooks/api/use-public";

export function ProgramInfo() {
  const query = useProgramInfo();
  if (query.isPending) return <DataLoading />;
  if (query.isError) return <DataError error={query.error} retry={() => void query.refetch()} />;
  const info = query.data?.data;
  if (!info) return null;
  return <div className="page-stack"><PageHeading title="Informasi program" description={info.keterangan} />
    <Tabs defaultValue="syarat" className="flex flex-col gap-6"><TabsList className="w-full justify-start"><TabsTrigger value="syarat">Syarat</TabsTrigger><TabsTrigger value="alur">Alur</TabsTrigger><TabsTrigger value="penilaian">Penilaian</TabsTrigger></TabsList>
      <TabsContent value="syarat"><Card><CardHeader><CardTitle>Syarat penerima</CardTitle></CardHeader><CardContent><ul className="flex flex-col gap-4">{info.syarat.map(item => <li key={item} className="border-l-2 border-primary pl-4">{item}</li>)}</ul></CardContent></Card></TabsContent>
      <TabsContent value="alur"><Card><CardHeader><CardTitle>Alur pengajuan</CardTitle></CardHeader><CardContent><ol className="flex flex-col gap-4">{info.alur.map((item, index) => <li key={item} className="flex gap-4"><span className="font-heading text-xl text-gold-ink">{index + 1}</span><span>{item}</span></li>)}</ol></CardContent></Card></TabsContent>
      <TabsContent value="penilaian"><Card><CardHeader><CardTitle>Bobot penilaian</CardTitle></CardHeader><CardContent className="flex flex-col gap-5"><div className="overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Bobot rumus penilaian dinas</caption><thead><tr className="border-b"><th className="px-3 py-3 text-left font-medium">Komponen</th><th className="px-3 py-3 text-right font-medium">Bobot</th></tr></thead><tbody>{[["Kolom dan balok", info.bobot.struktur], ["Non-struktural", info.bobot.non_struktur], ["Kecukupan ruang", info.bobot.kecukupan_ruang]].map(([label, weight]) => <tr key={String(label)} className="border-b"><th className="px-3 py-3 text-left font-normal">{label}</th><td className="px-3 py-3 text-right tabular-nums">{Number(weight) * 100}%</td></tr>)}</tbody></table></div><p className="font-heading text-xl text-gold-ink">{info.rumus}</p><p className="text-sm text-muted-foreground">{info.catatan}</p><p className="text-sm text-muted-foreground">Sumber air minum dan sanitasi dicatat dalam survei, tetapi belum masuk rumus dinas.</p></CardContent></Card></TabsContent>
    </Tabs>
  </div>;
}
