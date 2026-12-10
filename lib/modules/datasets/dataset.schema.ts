import { z } from "zod";
import { componentsSchema } from "./scoring";
export const uploadMetadataSchema = z.object({
  nama: z.string().trim().min(1).max(150), tahun: z.coerce.number().int().min(2000).max(2100),
  kecamatan: z.string().trim().min(1).max(100), desa: z.string().trim().min(1).max(100),
  is_dummy: z.enum(["true", "false"]).default("false").transform(v => v === "true"),
}).strict();
const text = z.string().trim().min(1).max(100).nullable();
export const uploadRowSchema = z.object({
  kodeRumah: z.uuid(),
  desil: z.number().int().min(1).max(10).nullable(), pekerjaan: text,
  penghasilan: z.number().min(0).max(9999999999.99).nullable(),
  luasBangunan: z.number().positive().max(999999.99).nullable(),
  jumlahPenghuni: z.number().int().positive().max(1000).nullable(),
  kepemilikan: z.string().trim().min(1).max(50).nullable(), legalitasLahan: z.string().trim().min(1).max(50).nullable(),
  sumberAirMinum: text, sanitasi: text,
  sudahDitangani: z.boolean().nullable(), tahunBantuanTerakhir: z.number().int().min(1900).max(2100).nullable(),
  komponenFisik: componentsSchema,
}).superRefine((v, ctx) => {
  if (v.tahunBantuanTerakhir !== null && v.sudahDitangani === false)
    ctx.addIssue({ code: "custom", path: ["tahunBantuanTerakhir"], message: "Tahun bantuan bertentangan dengan status belum ditangani." });
});
export type UploadMetadata = z.infer<typeof uploadMetadataSchema>;
export type UploadRow = z.infer<typeof uploadRowSchema>;
