const sections = [
  { href: "#statistik", label: "Ringkasan program" },
  { href: "#sebaran", label: "Sebaran kecamatan" },
  { href: "#penilaian", label: "Dasar penilaian" },
  { href: "#syarat", label: "Syarat penerima" },
  { href: "#alur", label: "Alur penanganan" },
];

export function PublicHomeNavigation() {
  return <nav aria-label="Bagian beranda" className="-mx-5 overflow-x-auto border-y px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
    <ul className="flex min-w-max items-center gap-2 py-2 sm:gap-5">
      {sections.map(section => <li key={section.href}><a href={section.href} className="flex min-h-11 items-center px-3 text-sm text-muted-foreground transition-colors hover:text-gold-ink focus-visible:text-gold-ink">{section.label}</a></li>)}
    </ul>
  </nav>;
}
