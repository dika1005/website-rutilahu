"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { TextField } from "@/components/shared/form-field";
import { PageHeading } from "@/components/shared/page-heading";
import { StatisticsForm } from "./statistics-form";

export function StatisticsPage() {
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const validYear = /^\d{4}$/.test(year) && Number(year) >= 2000 && Number(year) <= 2100;

  return <div className="page-stack">
    <PageHeading title="Statistik program" description="Kelola sumber angka resmi sebelum membuat draft publikasi." />
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,.65fr)]">
      <Card>
        <CardHeader><CardTitle><h2>Angka program tahunan</h2></CardTitle><CardDescription>Pilih tahun yang sama dengan dataset survei.</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-6">
          <FieldGroup className="max-w-xs"><TextField id="tahun-program" label="Tahun program" type="number" min={2000} max={2100} value={year} onChange={event => setYear(event.target.value)} error={validYear ? undefined : "Isi tahun 2000–2100."} /></FieldGroup>
          {validYear && <StatisticsForm key={year} year={Number(year)} />}
        </CardContent>
      </Card>
      <aside className="flex flex-col gap-5 border-t pt-6 xl:border-t-0 xl:pt-0">
        <h2 className="text-2xl">Dari statistik ke publikasi</h2>
        <p className="leading-7 text-muted-foreground">Angka ini berasal dari rekap program dinas. Total kabupaten dijumlahkan dari data per kecamatan.</p>
        <p className="leading-7 text-muted-foreground">Perubahan yang disimpan belum tampil di publik. Buat draft baru dan tinjau angkanya sebelum menyetujui publikasi.</p>
        <Button asChild variant="outline" className="w-fit"><Link href="/dashboard/publikasi">Lanjut ke publikasi</Link></Button>
      </aside>
    </div>
  </div>;
}
