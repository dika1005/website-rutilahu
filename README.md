# Bedah Rumah Kabupaten Kuningan

Antarmuka publik dan dashboard internal untuk sistem pemeringkatan prioritas bedah rumah Disperkimtan Kabupaten Kuningan.

## Menjalankan proyek

Gunakan Bun 1.4 atau yang lebih baru.

```bash
bun install
cp .env.example .env
bun run db:generate
bun run db:migrate
bun run dev
```

Buka `http://localhost:3000`. Untuk memproses antrean dataset di lingkungan lokal, jalankan worker pada terminal lain:

```bash
bun run worker
```

Setelah memperbarui kode, jalankan `bun run db:generate` dan `bun run db:migrate`, lalu mulai ulang web dan worker agar memakai Prisma Client terbaru. Migrasi heartbeat hanya menambah tabel pemantauan; tidak mengubah rumah atau hasil penilaian.

Worker mengirim heartbeat setiap 10 detik. Riwayat dataset menampilkan layanan aktif bila heartbeat masih baru (maksimal 45 detik); status yang gagal diperiksa ditampilkan terpisah. Petunjuk operasional ada di [Operasional worker](docs/Operasional%20Worker.md).

## Perintah penting

```bash
bun run lint
bun run typecheck
bun test
bun run test:integration
bun run build
```

Jika server pengembangan masih berjalan, gunakan folder build terpisah agar cache pengembangan tetap tersedia:

```bash
NEXT_BUILD_DIR=.next/production-check bun run build
NEXT_BUILD_DIR=.next/production-check bun run start --port 3100
```

`test:integration` menggunakan database lokal dan membersihkan akun, dataset, statistik, serta publikasi sintetis setelah selesai. Kredensial admin baru dibuat hanya jika `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` diisi, melalui `bun run admin:create`.

## Struktur client

- `app/` hanya berisi route dan layout; `page.tsx` adalah komposisi tipis.
- `components/ui/` berisi primitive shadcn.
- `components/shared/` berisi pola lintas fitur seperti heading, state data, metrik, badge kategori, form field, dan paginasi.
- `components/features/` berisi tampilan publik, autentikasi, upload, rumah, pengguna, dan publikasi.
- `services/` berisi request per fitur.
- `hooks/api/` berisi query dan mutasi TanStack Query.
- `types/` berisi kontrak API client.
- `lib/api/` berisi client HTTP, endpoint, sesi, dan error.

Detail penggunaan lapisan API ada di [docs/Arsitektur Client API.md](docs/Arsitektur%20Client%20API.md).

Rencana fitur sebelum ML, persiapan data penelitian, dan integrasi model tersedia di [Rencana persiapan web dan integrasi ML/SHAP](docs/Rencana%20Persiapan%20Web%20dan%20Integrasi%20ML%20SHAP.md). Dokumen tersebut berisi usulan bertahap, bukan daftar fitur yang sudah diimplementasikan.

## Menu dan alur kerja

Admin memiliki menu Dashboard, Statistik program, Publikasi, dan Kelola akun. Isi statistik untuk tahun dataset, buat draft publikasi, lalu tinjau dan setujui angkanya.

Petugas memiliki menu Dashboard, Unggah data, Riwayat dataset, dan Urutan rumah. Unggah Excel, periksa laporan validasi, proses dataset, lalu tinjau hasil dan isi koreksi. Riwayat dataset menyediakan filter status dan tautan untuk melanjutkan setiap unggahan. Dashboard memperbarui ringkasan otomatis selama ada dataset dalam antrean atau diproses.

Halaman unggah menyediakan template XLSX kosong beserta petunjuk dan kamus data. Bagian kelengkapan data menghitung seluruh rumah yang tersimpan pada dataset; validasi yang lolos belum menyatakan data siap ML. Dataset selesai dapat diekspor untuk penelitian, lengkap dengan kamus data dan metadata sumber, tanpa catatan bebas atau identitas petugas. Detail rumah menampilkan komponen skor serta data sosial dan riwayat bantuan yang tersedia.

Konfigurasi menu bersama berada di `lib/ui/dashboard.ts`. Setiap `page.tsx` hanya merender komponen fitur; autentikasi, cache, dan request tetap melalui hook dan service.
