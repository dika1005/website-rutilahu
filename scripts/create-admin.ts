import "dotenv/config";
import { z } from "zod";
import { prisma } from "../lib/db/prisma";
import { createUserSchema } from "../lib/modules/users/user.schema";
import { hashPassword } from "../lib/core/password";
try {
  const input = createUserSchema.parse({ nama: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: "ADMIN" });
  await prisma.user.create({ data: { nama: input.nama, email: input.email, passwordHash: await hashPassword(input.password), role: "ADMIN" } });
  console.log("Akun admin berhasil dibuat.");
} catch (error) {
  console.error(error instanceof z.ZodError ? "ADMIN_NAME, ADMIN_EMAIL, atau ADMIN_PASSWORD tidak valid." : "Admin gagal dibuat; periksa koneksi dan email yang sudah terdaftar.");
  process.exitCode = 1;
} finally { await prisma.$disconnect(); }
