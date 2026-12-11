"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const navigation = [
  { href: "/", label: "Beranda" },
  { href: "/informasi", label: "Informasi program" },
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="flex min-h-dvh flex-col">
    <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4">Ke konten utama</a>
    <header className="sticky top-0 z-40 border-b bg-background/95">
      <div className="public-width flex h-20 items-center justify-between gap-6 py-3">
        <Brand />
        <nav aria-label="Navigasi publik" className="hidden items-center gap-7 md:flex">
          {navigation.map(link => <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined} className={`flex min-h-11 items-center text-sm transition-colors hover:text-gold-ink ${path === link.href ? "font-medium text-gold-ink" : "text-muted-foreground"}`}>{link.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/login" className="hidden min-h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 md:flex">Masuk petugas</Link>
          <ThemeToggle />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="md:hidden" aria-label="Buka menu publik"><Menu aria-hidden /></Button></SheetTrigger>
            <SheetContent side="right" className="flex w-80 max-w-[calc(100vw-2rem)] flex-col">
              <SheetHeader><SheetTitle>Navigasi</SheetTitle></SheetHeader>
              <nav aria-label="Navigasi publik" className="flex flex-col gap-1 px-4">
                {navigation.map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={path === link.href ? "page" : undefined} className={`flex min-h-12 items-center border-b px-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${path === link.href ? "font-medium text-gold-ink" : "text-muted-foreground"}`}>{link.label}</Link>)}
                <Link href="/login" onClick={() => setMenuOpen(false)} className="mt-4 flex min-h-12 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Masuk petugas</Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    <main id="konten" className="public-content public-width flex-1 py-8 sm:py-12 lg:py-16">{children}</main>
    <footer className="border-t bg-background/65">
      <div className="public-width flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-medium">Disperkimtan Kabupaten Kuningan</p><p className="text-xs text-muted-foreground">Informasi program perbaikan rumah dan prioritas penanganan.</p><a href="https://disperkimtan.kuningankab.go.id/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-gold-ink">Situs resmi dinas<span className="sr-only"> (tab baru)</span></a></div>
        <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <Link href="/" className="flex min-h-11 items-center hover:text-gold-ink">Beranda</Link>
          <Link href="/informasi" className="flex min-h-11 items-center hover:text-gold-ink">Informasi program</Link>
          <Link href="/login" className="flex min-h-11 items-center hover:text-gold-ink">Masuk petugas</Link>
        </nav>
      </div>
    </footer>
  </div>;
}
