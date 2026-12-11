# Lapisan API untuk antarmuka

Alur pemanggilan: komponen fitur → hook → service → API client → `/api/v1`.

| Lokasi | Tanggung jawab |
| --- | --- |
| `types/` | Kontrak request, respons, paginasi, dan DTO per fitur; dapat diimpor dari client tanpa Prisma atau `server-only`. |
| `lib/api/endpoints.ts` | Awalan API dan seluruh path endpoint. |
| `lib/api/client.ts` | Fetch, query string, JSON, FormData, Bearer token, pembatalan request, dan pembacaan envelope respons. |
| `lib/api/error.ts` | `ApiError`: status HTTP, kode, pesan, dan galat per field. |
| `lib/api/session.ts` | Token di memori/sessionStorage per tab dan pemberitahuan perubahan sesi. |
| `services/` | Request per fitur, metode HTTP, payload, dan tipe respons; tidak mengatur UI atau cache. |
| `lib/query/` | Query key, konfigurasi cache/retry, dan interval polling. |
| `hooks/api/` | Query, mutasi, loading/error, polling, pembatalan, dan invalidasi cache. |
| `components/providers/query-provider.tsx` | Satu QueryClient per instance aplikasi; sudah dipasang di root layout. |

Service frontend di `services/` berbeda dari service backend di `lib/modules/`: backend tetap menjalankan aturan bisnis, otorisasi, dan transaksi database.

## Instalasi

```bash
bun install
```

Dependensi baru: `@tanstack/react-query`, dipasang menggunakan `bun add @tanstack/react-query`.

## Hook yang tersedia

| Fitur | Hook |
| --- | --- |
| Sesi | `useApiSession`, `useCurrentUser`, `useLogin`, `useLogout` |
| Dataset | `useDatasets`, `useDataset`, `useDatasetOverview`, `useUploadDataset`, `useProcessDataset` |
| Rumah | `useHouses`, `useHouse`, `useCorrectHouse` |
| Pengguna | `useUsers`, `useCreateUser`, `useUpdateUser`, `useDeactivateUser` |
| Publik | `usePublicSummary`, `usePublicDistricts`, `useProgramInfo` |
| Publikasi | `usePublicationOverview`, `usePublicationDrafts`, `useCreatePublicationDraft`, `useApprovePublication`, `useUnpublishPublication` |
| Statistik resmi | `useProgramStatistics`, `useSaveProgramStatistics` |

Hook mengembalikan hasil TanStack Query. Gunakan `data?.data` untuk isi respons, `data?.meta` untuk paginasi, `isLoading` untuk request awal, `isFetching` untuk pembaruan, `error` untuk galat, dan `refetch()` untuk coba lagi. Mutasi menyediakan `mutate`, `mutateAsync`, `isPending`, `error`, dan `reset`.

`useDatasetOverview` mengembalikan data gabungan langsung pada `data`: `recent`, `total`, `completed`, `inProgress`, dan `latestCompleted`. Service menggabungkan request daftar yang sudah tersedia; hook memperbarui seluruh ringkasan setiap dua detik selama ada antrean/proses, sehingga jumlah selesai dan hasil terbaru ikut berubah bersama.

`page.tsx` cukup mengimpor komponen fitur. Komponen fitur mengimpor hook, bukan menulis URL endpoint, `fetch`, atau pengaturan Authorization sendiri.

## Contoh daftar rumah

```tsx
"use client";

import { useHouses } from "@/hooks/api/use-houses";

// Dipakai di komponen fitur, bukan di page.tsx.
const houses = useHouses({ dataset_id: datasetId, page, limit: 20, kategori, desa });
const rows = houses.data?.data ?? [];
const pagination = houses.data?.meta;
```

Panggil `useHouses(null)` atau `useHouse(null)` saat belum ada pilihan; hook menunggu ID. Hook baca juga menerima opsi `{ enabled: false }` bila tampilan belum siap. Hook privat menunggu token. Role tetap diperiksa oleh server; `enabled` hanya mengendalikan request dari UI.

## Contoh login dan koreksi

```tsx
const login = useLogin();
await login.mutateAsync({ email, password });
// Token disimpan hook; komponen dapat mengarahkan pengguna sesuai role dari respons.

const correction = useCorrectHouse();
await correction.mutateAsync({
  id: houseId,
  input: { kategori_koreksi: "sedang", catatan: "Hasil verifikasi lapangan." },
});
```

Gunakan hook di tingkat atas komponen React. Contoh di atas menunjukkan pemakaiannya di dalam komponen, bukan pemanggilan di tingkat modul. Navigasi, toast, dan pemetaan galat ke React Hook Form tetap menjadi tanggung jawab komponen fitur. `ApiError.fieldErrors()` menyediakan pasangan nama field/pesan untuk pemetaan tersebut.

## Perilaku cache dan sesi

- Cache privat memiliki scope baru setiap sesi; pergantian akun dan logout menghapus query sesi sebelumnya. Respons 401 dari endpoint privat mengakhiri sesi yang membuat request tersebut. Kegagalan login tidak menghapus sesi lain.
- Token tidak dikirim ke endpoint publik maupun login, tidak menjadi query key, dan tidak memakai variabel `NEXT_PUBLIC_*`. Tidak ada token refresh; setelah kedaluwarsa pengguna login kembali sesuai API saat ini.
- Logout merevoke sesi di server sebelum menghapus token lokal. Jika koneksi gagal, error dikembalikan agar pengguna dapat mencoba lagi.
- Galat jaringan dan 5xx pada query dicoba ulang sekali. Galat 4xx dan mutasi tidak dicoba ulang otomatis agar unggahan atau perubahan tidak terkirim dua kali.
- Query list dibedakan berdasarkan paginasi dan filter. Ganti filter sambil mengembalikan `page` ke 1 di komponen tabel. Hook tidak mengarang parameter sorting yang belum didukung backend.
- Detail dataset memeriksa status setiap dua detik hanya saat `MENUNGGU` atau `DIPROSES`. Setelah enqueue berhasil, detail dan daftar diperbarui; polling berhenti pada status lain. Worker backend tetap harus dijalankan melalui `bun run worker`.
- Koreksi memperbarui detail dan membatalkan cache daftar rumah. Perubahan pengguna memperbarui daftar serta `/auth/me`. Persetujuan atau penarikan publikasi membatalkan cache publik.
- Statistik resmi disimpan tanpa mengubah snapshot draft atau publikasi lama. Buat draft baru untuk mempublikasikan revisi statistik.
- Respons publik 404 tetap berupa `ApiError`; UI menerjemahkannya sebagai keadaan belum ada publikasi. ML dan SHAP yang `null` tetap `null`.

API client memeriksa envelope dan metadata paginasi. DTO domain adalah kontrak TypeScript; validasi payload bisnis tetap dilakukan backend. Tidak ada endpoint fiktif untuk daftar publikasi yang belum disediakan backend.
