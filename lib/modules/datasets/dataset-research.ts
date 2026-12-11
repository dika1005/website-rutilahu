import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { NotFoundError } from "@/lib/core/errors";
import type { DatasetQuality } from "@/types/dataset-research";
import { optionalResearchFields } from "./data-dictionary";

const researchHouseSelect = {
  id: true, kodeRumah: true, kecamatan: true, desa: true, komponenFisik: true,
  desil: true, pekerjaan: true, penghasilan: true, luasBangunan: true, jumlahPenghuni: true,
  kepemilikan: true, legalitasLahan: true, sumberAirMinum: true, sanitasi: true,
  sudahDitangani: true, tahunBantuanTerakhir: true,
  skorStruktur: true, skorNonStruktur: true, skorRuang: true, skorDinas: true, kategoriDinas: true,
  koreksi: { select: { kategoriKoreksi: true } },
} satisfies Prisma.RumahSelect;

export async function readDatasetResearch(id: number) {
  return prisma.$transaction(async tx => {
    const dataset = await tx.dataset.findUnique({ where: { id }, select: {
      id: true, nama: true, tahun: true, status: true, isDummy: true, createdAt: true,
      jumlahBarisValid: true, konfigurasiPenilaian: true,
    } });
    if (!dataset) throw new NotFoundError();
    const houses = await tx.rumah.findMany({ where: { datasetId: id }, select: researchHouseSelect, orderBy: { id: "asc" } });
    return { dataset, houses };
  }, { isolationLevel: "RepeatableRead" });
}

export type DatasetResearch = Awaited<ReturnType<typeof readDatasetResearch>>;

export function summarizeDataset({ dataset, houses }: DatasetResearch): DatasetQuality {
  const locations = new Map<string, DatasetQuality["locations"][number]>();
  for (const house of houses) {
    const key = JSON.stringify([house.kecamatan, house.desa]);
    const location = locations.get(key) ?? { kecamatan: house.kecamatan, desa: house.desa, count: 0 };
    location.count++;
    locations.set(key, location);
  }
  const futureAssistance = houses.filter(house => house.tahunBantuanTerakhir !== null && house.tahunBantuanTerakhir > dataset.tahun).length;
  const missingSpaceInputs = houses.filter(house => house.luasBangunan === null || house.jumlahPenghuni === null).length;
  return {
    total: houses.length,
    locations: [...locations.values()],
    fields: optionalResearchFields.map(field => {
      const filled = houses.filter(house => house[field.key] !== null).length;
      return { field: field.column, label: field.label, filled, missing: houses.length - filled };
    }),
    categories: dataset.status === "SELESAI" ? (["baik", "ringan", "sedang", "berat"] as const).map(category => ({ category, count: houses.filter(house => house.kategoriDinas?.toLowerCase() === category).length })) : null,
    warnings: [
      ...(futureAssistance ? [`${futureAssistance} rumah memiliki tahun bantuan setelah tahun penilaian; perlu diverifikasi.`] : []),
      ...(missingSpaceInputs ? [`Luas per penghuni belum dapat dihitung untuk ${missingSpaceInputs} rumah karena luas bangunan atau jumlah penghuni belum tersedia.`] : []),
    ],
  };
}
