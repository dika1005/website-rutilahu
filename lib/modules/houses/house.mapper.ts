import type { Prisma } from "@/generated/prisma/client";
import { assistanceEligibility } from "@/lib/modules/datasets/scoring";
export type HouseWithCorrection = Prisma.RumahGetPayload<{ include: { koreksi: true } }>;
export function mapHouse(h: HouseWithCorrection, tahun: number) {
  return { id: h.id, dataset_id: h.datasetId, kode_rumah: h.kodeRumah, kecamatan: h.kecamatan, desa: h.desa,
    skor_dinas: h.skorDinas?.toNumber() ?? null, kategori_dinas: h.kategoriDinas?.toLowerCase() ?? null,
    skor_struktur: h.skorStruktur?.toNumber() ?? null, skor_non_struktur: h.skorNonStruktur?.toNumber() ?? null,
    skor_ruang: h.skorRuang?.toNumber() ?? null, komponen_fisik: h.komponenFisik,
    desil: h.desil, pekerjaan: h.pekerjaan, penghasilan: h.penghasilan?.toNumber() ?? null,
    luas_bangunan: h.luasBangunan?.toNumber() ?? null, jumlah_penghuni: h.jumlahPenghuni,
    kepemilikan: h.kepemilikan, legalitas_lahan: h.legalitasLahan,
    sumber_air_minum: h.sumberAirMinum, sanitasi: h.sanitasi,
    sudah_ditangani: h.sudahDitangani, tahun_bantuan_terakhir: h.tahunBantuanTerakhir,
    memenuhi_jeda_bantuan: assistanceEligibility(h.tahunBantuanTerakhir, tahun, h.sudahDitangani),
    rank_model: h.rankModel, kategori_model: h.kategoriModel?.toLowerCase() ?? null, alasan_utama: h.alasanUtama,
    koreksi: h.koreksi ? { kategori_koreksi: h.koreksi.kategoriKoreksi?.toLowerCase() ?? null,
      catatan: h.koreksi.catatan, petugas_id: h.koreksi.petugasId, updated_at: h.koreksi.updatedAt } : null };
}
