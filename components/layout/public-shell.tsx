"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";
export function PublicShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div className="flex min-h-dvh flex-col"><a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:bg-background focus:p-4">Ke konten utama</a>
    <header className="border-b"><div className="public-width flex min-h-24 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3"><Brand /><nav aria-label="Navigasi publik" className="flex items-center gap-3 sm:gap-6">{[{ href: "/", label: "Beranda" }, { href: "/informasi", label: "Informasi program" }].map(link => <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined} className={`flex min-h-11 items-center text-xs transition-colors hover:text-gold-ink sm:text-sm ${path === link.href ? "text-gold-ink underline decoration-primary underline-offset-8" : "text-muted-foreground"}`}>{link.label}</Link>)}<ThemeToggle /></nav></div></header>
    <main id="konten" className="public-width flex-1 py-10 sm:py-16">{children}</main>
    <footer className="border-t"><div className="public-width flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-muted-foreground"><span>Disperkimtan Kabupaten Kuningan</span><Link href="/login" className="flex min-h-11 items-center hover:text-gold-ink">Masuk petugas</Link></div></footer>
  </div>;
}
