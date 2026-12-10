const steps = [
  { title: "Unggah dan validasi", text: "Pilih Excel, isi wilayah dan tahun pendataan, lalu periksa laporan. Perbaiki baris yang keliru sebelum melanjutkan." },
  { title: "Proses skor dinas", text: "Tekan Proses dataset setelah semua baris valid. Tunggu status Selesai; proses berjalan di latar belakang." },
  { title: "Tinjau urutan rumah", text: "Buka hasil dataset yang selesai, periksa detail rumah, lalu simpan koreksi bila diperlukan." },
];

export function DatasetWorkflow() {
  return <ol aria-label="Alur pengolahan dataset" className="grid gap-5 rounded-lg border p-5 md:grid-cols-3">
    {steps.map((step, index) => <li key={step.title} className="flex gap-3">
      <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-sm text-accent-foreground">{index + 1}</span>
      <div className="flex flex-col gap-1"><h2 className="text-sm font-medium">{step.title}</h2><p className="text-sm text-muted-foreground">{step.text}</p></div>
    </li>)}
  </ol>;
}
