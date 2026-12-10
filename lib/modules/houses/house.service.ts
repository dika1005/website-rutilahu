import "server-only";
import { prisma } from "@/lib/db/prisma";
import { ConflictError, NotFoundError } from "@/lib/core/errors";
import { getHouse } from "./house.repository";
import { mapHouse } from "./house.mapper";
import type { correctionSchema } from "./house.schema";
import type { Kategori } from "@/generated/prisma/enums";
import type { z } from "zod";
export async function readHouse(id: number) {
  const h = await getHouse(id);
  if (!h) throw new NotFoundError();
  if (h.dataset.status !== "SELESAI") throw new ConflictError("Dataset belum selesai diproses.");
  return mapHouse(h, h.dataset.tahun);
}
export async function saveCorrection(id: number, input: z.infer<typeof correctionSchema>, userId: number) {
  await readHouse(id);
  const data = { kategoriKoreksi: (input.kategori_koreksi?.toUpperCase() as Kategori | undefined) ?? null,
    catatan: input.catatan, petugasId: userId };
  await prisma.koreksi.upsert({ where: { rumahId: id }, create: { rumahId: id, ...data }, update: data });
  return readHouse(id);
}
