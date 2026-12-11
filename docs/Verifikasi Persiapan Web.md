# Verifikasi persiapan web sebelum ML

Perubahan menambahkan pemantauan worker, status dan waktu proses, panduan/template Excel, kelengkapan fitur opsional, ekspor penelitian, serta detail rumah yang lebih lengkap. Rumus dinas, penyimpanan koreksi, pemisahan role, dan alur publikasi tetap memakai service yang ada.

## Hasil pemeriksaan

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript dan ESLint | Lolos |
| Tes unit | 39 lolos; termasuk template dengan parser lama, null/nol/false, ekspor, dan autentikasi unduhan |
| Integrasi MySQL dan route handler | Lolos untuk alur lama serta endpoint kesehatan, template, kelengkapan, ekspor, dan penolakan role Admin pada data penelitian |
| Build produksi | Kompilasi, TypeScript, dan generasi route lolos dengan folder output terpisah |
| Runtime Next.js MCP | Tidak ada compilation issues, config errors, atau session errors pada akhir pemeriksaan server uji |
| Browser dengan data sintetis | Unggah, validasi, kelengkapan, proses worker, hasil, ekspor, detail dan penyimpanan koreksi berhasil |
| Worker berhenti/hidup | UI menampilkan belum terpantau aktif setelah berhenti, lalu aktif setelah worker dijalankan kembali |
| Ekspor melebihi satu halaman | 25 rumah diekspor lengkap, termasuk data setelah halaman pertama berisi maksimal 20 rumah |
| Ponsel | Panel detail memakai lebar penuh pada 320 piksel, tanpa overflow horizontal; 390 piksel juga diperiksa |
| Tema dan keyboard | Light/dark diperiksa; Tab tetap dalam panel dan Escape menutup panel |
| Audit axe pada panel | Tidak ada pelanggaran otomatis; ada pemeriksaan manual untuk fokus Radix dan latar gradien yang tidak dapat dinilai penuh oleh axe |

Pemeriksaan ini bukan evaluasi ML/SHAP dan tidak membuktikan akurasi model. Belum ada model yang diintegrasikan. Data dan akun sintetis browser dibersihkan setelah pemeriksaan.

## Alasan penataan

Palet, font, sidebar, dan primitive shadcn mengikuti `DESIGN.md`. Tombol template memakai varian outline agar tindakan utama tetap validasi. Rincian sosial, riwayat bantuan, panduan, dan kelengkapan memakai disclosure untuk menahan kepadatan halaman. Komponen skor selalu terlihat agar hasil dapat ditinjau tanpa menunggu SHAP. Ekspor menyebut seluruh dataset agar pengguna tidak mengira file hanya memuat hasil filter.

Dial tetap ENERGY 1 / RHYTHM 2 / MOTION 1. Tidak ada ilustrasi, navigasi baru, animasi dekoratif, atau statistik rekaan yang ditambahkan.

## Pemeriksaan desain

- PASS, fungsi dan akses: tombol template/ekspor melakukan unduhan terautentikasi; endpoint dibatasi role, state pending/error ditangani; data sintetis dipakai untuk pengujian.
- PASS, tujuan visual: komponen, warna semantik, tipografi, dan jarak mengikuti desain yang tersedia; disclosure memisahkan rincian tambahan dari tindakan utama.
- PASS, hierarki: judul halaman dan tindakan utama tetap menjadi fokus; aksen emas memakai token proyek; detail skor memakai nilai backend.
- PASS, ketahanan: build dan runtime lolos, alur unggah/koreksi diuji, panel diperiksa dalam dua tema, ukuran ponsel, dan keyboard. Audit otomatis memiliki batas yang dicatat di tabel.

## Pengaktifan setelah pembaruan

Migrasi tambahan membuat tabel `worker_heartbeats`, tanpa mengubah tabel rumah atau skor. Prisma Client telah digenerate dan migrasi diterapkan pada database lokal saat pengerjaan. Server lama yang masih menyimpan instance Prisma sebelum regenerasi perlu dimulai ulang satu kali. Worker harus memakai kode terbaru agar mengirim heartbeat; petunjuk di [Operasional Worker](Operasional%20Worker.md).

Persiapan berikutnya mengikuti [rencana integrasi ML/SHAP](Rencana%20Persiapan%20Web%20dan%20Integrasi%20ML%20SHAP.md). Status peninjauan/riwayat revisi koreksi, pengelompokan lintas desa, distribusi kategori teks, versi hasil model, dan layanan Python belum ditambahkan pada tahap ini.
