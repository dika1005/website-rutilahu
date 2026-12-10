import "server-only";
import { NotFoundError } from "@/lib/core/errors";
import { activePublication } from "./public.repository";
import { publicSnapshotSchema } from "@/lib/modules/publications/publication.schema";
export async function readPublic(tahun?: number) {
  const pub = await activePublication(tahun);
  if (!pub) throw new NotFoundError("Belum ada publikasi yang disetujui untuk periode ini.");
  return { publication_id: pub.id, tahun: pub.tahun, is_dummy: pub.isDummy, ...publicSnapshotSchema.parse(pub.data) };
}
export const programInfo = {
  judul: "Program Bedah Rumah Kabupaten Kuningan",
  bobot: { struktur: 0.6, non_struktur: 0.35, kecukupan_ruang: 0.05 },
  rumus: "S = 0,6 K + 0,35 N + 0,05 R",
  keterangan: "Pemeringkatan membantu peninjauan petugas; keputusan penerima tetap menjadi kewenangan dinas.",
  syarat: ["Belum menerima bantuan serupa perbaikan rumah dalam 10 tahun terakhir.", "Persyaratan lain diverifikasi langsung oleh dinas."],
  alur: ["Pengajuan melalui pemerintah desa dan dinas", "Verifikasi data dan survei lapangan", "Peninjauan prioritas oleh dinas", "Penetapan penerima oleh pihak berwenang"],
  fitur_survei: ["sumber air minum", "sanitasi"],
  catatan: "Air minum dan sanitasi dicatat sebagai fitur survei; belum dimasukkan ke skor dinas.",
};
