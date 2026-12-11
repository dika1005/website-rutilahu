# Catatan verifikasi UI

Pemeriksaan selesai pada 11 Desember 2026 untuk halaman publik, login, dashboard admin, dan dashboard petugas.

## Perbaikan hasil audit

- Login memakai kontrol tampil/sembunyikan password dan normalisasi email yang selaras dengan server.
- Dashboard admin dan petugas memakai komponen ringkasan, akses cepat, serta konfigurasi menu bersama. Setiap role hanya melihat menu pekerjaannya.
- Statistik program dipisahkan dari dialog publikasi. Riwayat dataset dipisahkan dari formulir unggah dan menyediakan filter status.
- Ringkasan petugas diperbarui bersama saat ada dataset dalam antrean atau diproses, termasuk jumlah selesai dan hasil terbaru.
- Sidebar desktop tetap pada viewport. Tampilan ponsel memakai menu samping dan ringkasan yang lebih singkat.
- Tautan menuju draft atau hasil validasi menunggu konten selesai dimuat sebelum menggulir ke tujuan.
- Dialog pembuatan draft menjelaskan langkah berikutnya saat belum ada dataset selesai. Publikasi contoh diberi penanda dan label status yang dapat dibaca pengguna.
- Teks tautan emas serta garis input light mode diperjelas kontrasnya.

## Pemeriksaan yang selesai

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript, ESLint, dan pemeriksaan whitespace | Lolos |
| Tes unit Bun | 33 tes lolos |
| Integrasi API dengan MySQL lokal | Login/RBAC, XLSX anonim, worker, skor, koreksi, statistik, pergantian dan penarikan publikasi lolos |
| Build produksi Next.js | Kompilasi, TypeScript, dan prerender seluruh route lolos |
| Runtime pengembangan | Tidak ada error kompilasi atau runtime pada pemeriksaan Next.js MCP |
| Alur petugas dengan Excel sintetis | Unggah, validasi, antre proses, hasil rumah, koreksi, dan filter riwayat lolos |
| Alur admin dengan akun sementara | Simpan statistik, buat draft, dan tautan dari dashboard ke draft lolos |
| Aksi publikasi pada build produksi | Buat draft, setujui, batal tarik, dan tarik lolos dengan API mock terisolasi |
| Respons API lambat atau gagal | Tujuan hash tetap ditemukan setelah data dimuat; tombol coba lagi memulihkan data |
| Responsivitas | Route internal diperiksa pada lebar 320, 390, 768, 1024, dan 1440 piksel; tidak ada overflow halaman |
| Tema | Halaman publik, login, serta dashboard admin dan petugas diperiksa pada light/dark mode |

Akun, dataset, statistik, dan draft sintetis dibersihkan setelah pengujian. Server produksi untuk pemeriksaan dihentikan; server pengembangan yang sudah berjalan tetap tersedia.

Pemrosesan dataset membutuhkan worker yang berjalan terpisah melalui `bun run worker`. Perintah menjalankan dan memeriksa build tersedia di README.
