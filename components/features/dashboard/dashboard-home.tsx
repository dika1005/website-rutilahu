"use client";
import Link from "next/link";
import { ArrowRight, FileSpreadsheet, Home, ShieldCheck, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeading } from "@/components/shared/page-heading";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/api/use-auth";
export function DashboardHome() {
  const user = useCurrentUser();
  const items = user.data?.data.role === "ADMIN"
    ? [
        {
          href: "/dashboard/publikasi",
          label: "Tinjau publikasi",
          description: "Periksa angka agregat sebelum tampil di publik.",
          icon: ShieldCheck,
        },
        {
          href: "/dashboard/akun",
          label: "Kelola akun",
          description: "Atur akses petugas dan admin.",
          icon: Users,
        },
      ]
    : [
        {
          href: "/dashboard/unggah",
          label: "Unggah data",
          description: "Validasi data survei lapangan.",
          icon: FileSpreadsheet,
        },
        {
          href: "/dashboard/rumah",
          label: "Lihat urutan rumah",
          description: "Buka daftar prioritas berdasarkan skor dinas.",
          icon: Home,
        },
      ];

  return (
    <div className="page-stack">
      <PageHeading
        title="Dasbor"
        description="Pilih pekerjaan yang ingin dilanjutkan."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map(({ href, label, description, icon: Icon }) => (
          <Card key={href}>
            <CardHeader>
              <Icon aria-hidden size={18} className="text-gold-ink" />
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">{description}</p>
              <Button asChild variant="outline" className="w-fit">
                <Link href={href}>
                  Buka <ArrowRight aria-hidden data-icon="inline-end" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
