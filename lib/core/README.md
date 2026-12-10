# Helper backend

Modul di direktori ini memakai `server-only`. Impor langsung dari file yang diperlukan dan gunakan runtime Node.js untuk Prisma serta `node:crypto`. File ini belum membuat endpoint atau menjalankan proses dataset.

| File | Kegunaan |
| --- | --- |
| `env.ts` | Validasi environment database dan JWT secara terpisah; nilai rahasia tidak dicetak pada error. |
| `prisma.ts` | Prisma MySQL/MariaDB, port dari environment, dan singleton saat development. |
| `response.ts` | `successResponse`, `errorResponse`, dan `noContentResponse`. |
| `errors.ts` | `AppError`, error 400/401/403/404/409/422. |
| `api-handler.ts` | `withApiHandler` menangani error aplikasi, Zod, dan konflik Prisma. |
| `jwt.ts` | Token HS256 dengan subject ID pengguna, issuer, audience, expiry, dan ID token. |
| `password.ts` | Hash scrypt dengan salt acak dan pemeriksaan hash menggunakan perbandingan waktu konstan. |
| `auth.ts` | Ekstraksi Bearer token, pemeriksaan akun aktif, dan pembatasan role. |
| `validation.ts` | Validasi ID positif dan body JSON dengan schema Zod. |
| `pagination.ts` | Query `page`/`limit`, `skip`/`take` untuk Prisma, dan metadata paginasi. |

## Konfigurasi

Tambahkan variabel JWT dari `.env.example` ke `.env` yang sudah ada. Buat secret dengan `openssl rand -hex 32`. Secret wajib minimal 32 byte, durasi token default 900 detik. Konfigurasi database terpisah harus menunjuk database yang sama dengan `DATABASE_URL` yang dipakai migrasi.

Next.js memuat `.env` otomatis. Script di luar Next.js harus memuat environment sendiri, misalnya `import "dotenv/config"` sebelum mengimpor helper. Prisma Client harus tersedia di `generated/prisma`; setelah checkout baru jalankan `bunx prisma generate --config prisma7.config.ts`.

## Contoh pemakaian untuk endpoint berikutnya

```ts
import { withApiHandler } from "@/lib/api-handler";
import { requireRole } from "@/lib/core/auth";
import { parsePagination, paginationMeta } from "@/lib/core/pagination";
import { prisma } from "@/lib/db/prisma";
import { successResponse } from "@/lib/core/response";

export const GET = withApiHandler(async (request: Request) => {
  await requireRole(request, "ADMIN");
  const pagination = parsePagination(new URL(request.url).searchParams);
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      skip: pagination.skip,
      take: pagination.take,
      orderBy: { id: "asc" },
      select: { id: true, nama: true, email: true, role: true, aktif: true },
    }),
    prisma.user.count(),
  ]);
  return successResponse(users, { meta: paginationMeta(total, pagination) });
});
```

Parameter route dinamis Next.js berupa Promise: gunakan `await context.params` sebelum `parseId(id)`. `withApiHandler` meneruskan parameter request dan context tanpa mengubahnya. Gunakan wrapper ini untuk Route Handler JSON, bukan Server Action atau handler yang memanggil `redirect()`/`notFound()`.

Respons sukses berbentuk `{ success: true, message, data, meta? }`; error `{ success: false, message, error: { code, details? } }`. Status sukses dapat berupa 200, 201, atau 202. Gunakan 202 untuk proses yang benar-benar sudah dimasukkan ke antrean; helper ini tidak membuat antrean. Status 204 memakai `noContentResponse()`. Seluruh respons memakai `Cache-Control: no-store`.

`parseJsonBody(request, schema)` menerima `application/json`, menolak JSON rusak dengan 400 dan tipe konten lain dengan 415. Schema tidak cocok menghasilkan 422 melalui wrapper. `parsePagination` default ke halaman 1 dengan 20 baris, membatasi `limit` hingga 100, dan menolak bilangan negatif, pecahan, serta parameter kosong.

`signAccessToken(user.id)` menghasilkan token beserta `tokenId`, `expiresAt`, `tokenType`, dan `expiresIn` untuk pembuatan sesi. Gunakan service `login` untuk penerbitan token pengguna; service hanya mengirim `{ token, tokenType, expiresIn, user }` ke pemanggil. Kirim token berikutnya melalui `Authorization: Bearer <token>`. Role tidak diambil dari token: `requireUser` membaca akun dari database setiap request. `requireRole(request, "PETUGAS", "ADMIN")` memberikan akses kepada kedua role secara eksplisit; admin tidak otomatis mewarisi akses petugas.

JWT dihubungkan ke tabel `Session` melalui claim `jti`. Service login menyimpan sesi sebelum token dikembalikan, service logout mencabut sesi, dan `requireUser` memeriksa sesi serta akun setiap request. Migration tabel sesi harus diterapkan sebelum helper ini dipakai. Token lama tanpa sesi ditolak. Cookie autentikasi dan CSRF belum diterapkan; helper saat ini hanya membaca Bearer header. Rate limit login perlu diterapkan pada lapisan API atau infrastruktur.

Password baru minimal 12 karakter, maksimal 1024 byte, tanpa trim atau pemotongan. `verifyPassword` mengembalikan false untuk hash rusak atau format selain scrypt yang dibuat helper ini.

Gunakan `select` eksplisit untuk data yang dikembalikan. `successResponse` bukan penyaring data pribadi; jangan mengirim objek Prisma yang memuat `passwordHash`, nama/NIK/alamat penerima, atau isi mentah Excel. Endpoint publik berikutnya harus membaca publikasi yang disetujui. Validasi Excel, agregasi publik, penanganan sel kecil, dan rumus kategori dinas dibuat saat aturan bisnisnya diimplementasikan.

Jalankan `bun run typecheck`, `bun run lint`, dan `bun test`. Pengujian memakai mock database sehingga tidak membutuhkan koneksi atau mengubah data.
