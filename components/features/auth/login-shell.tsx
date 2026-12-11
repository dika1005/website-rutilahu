import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function LoginShell({ children }: { children: React.ReactNode }) {
  return <main className="flex min-h-dvh flex-col">
    <header className="public-width flex min-h-20 items-center justify-between gap-4 border-b py-3">
      <Brand />
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost"><Link href="/"><ArrowLeft aria-hidden data-icon="inline-start" />Beranda</Link></Button>
        <ThemeToggle />
      </div>
    </header>
    <div className="public-width grid flex-1 items-center gap-10 py-10 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20 xl:gap-28">
      <aside className="hidden flex-col gap-9 py-12 lg:flex">
        <div className="flex flex-col gap-5">
          <p className="text-sm font-medium text-gold-ink">Disperkimtan Kabupaten Kuningan</p>
          <p className="max-w-xl font-heading text-5xl leading-[1.15] xl:text-6xl">Ruang kerja<br />program bedah rumah.</p>
        </div>
        <Separator className="max-w-lg" />
        <p className="max-w-sm leading-7 text-muted-foreground">Dinas Perumahan, Kawasan Permukiman dan Pertanahan Kabupaten Kuningan.</p>
      </aside>
      <div className="flex justify-center lg:justify-start">
        <section aria-labelledby="login-title" className="paper-panel w-full max-w-lg rounded-xl border p-7 sm:p-10 lg:p-12">
          {children}
        </section>
      </div>
    </div>
    <footer className="public-width py-5 text-xs text-muted-foreground">Pemerintah Kabupaten Kuningan</footer>
  </main>;
}
