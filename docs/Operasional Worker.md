# Operasional worker dataset

Web dan worker memakai database dan konfigurasi `.env` yang sama, tetapi berjalan sebagai dua proses. Worker mengambil antrean dari tabel `Dataset`; Redis tidak diperlukan pada implementasi saat ini.

## Pengembangan lokal

Setelah ada pembaruan schema:

```bash
bun run db:generate
bun run db:migrate
```

Mulai ulang server web dan worker agar Prisma Client baru termuat. Jalankan pada terminal berbeda:

```bash
bun run dev
```

```bash
bun run worker
```

`bun run worker --once` menjalankan satu iterasi dan keluar; perintah tersebut dapat memproses satu dataset yang sedang antre. Gunakan worker berkelanjutan untuk penggunaan normal. Ctrl+C meminta worker berhenti setelah pekerjaan berjalan berakhir; jangan hentikan paksa kecuali diperlukan.

## Membaca indikator

| Indikator | Makna | Tindakan |
| --- | --- | --- |
| Aktif | Setidaknya satu worker mengirim heartbeat dalam 45 detik terakhir | Tunggu pekerjaan selesai; status dataset diperbarui otomatis |
| Belum terpantau aktif | Tidak ada heartbeat terbaru dari worker yang belum berhenti | Pengelola memeriksa proses, koneksi database, migrasi, dan log |
| Belum dapat diperiksa | Pemeriksaan API gagal | Periksa koneksi/sesi lalu coba lagi; belum membuktikan worker mati |

Heartbeat dikirim setiap 10 detik, termasuk saat tidak ada pekerjaan. Web memeriksa kesehatan setiap 10 detik. Setelah proses dihentikan secara normal, baris instance ditandai berhenti. Worker versi lama yang belum mengirim heartbeat tidak dihitung aktif; mulai ulang memakai kode terbaru.

Kesehatan worker berbeda dari status dataset. Dataset menunggu tetap tersimpan walaupun worker mati. Jangan unggah ulang untuk mengatasi antrean. Jika dataset gagal, baca pesan dan gunakan proses ulang sesuai aturan aplikasi.

Worker yang hidup kembali memeriksa pekerjaan `DIPROSES` dengan heartbeat pekerjaan lewat 5 menit dan menandainya gagal. Selama semua worker mati, pemeriksaan itu juga belum berjalan. Worker heartbeat layanan bukan pengganti lease pekerjaan.

## Server dinas

Pengelola menyiapkan dua layanan: web (`bun run start` setelah build) dan worker (`bun run worker`). Keduanya memakai akun OS non-root, direktori proyek, serta konfigurasi database yang sesuai. Gunakan pengelola proses yang tersedia di server, misalnya systemd pada Linux, dengan restart otomatis dan penyimpanan log.

Contoh unit systemd berikut merupakan template yang harus disesuaikan pengelola, bukan konfigurasi yang sudah dipasang oleh aplikasi:

```ini
[Unit]
Description=Rutilahu dataset worker
After=network.target

[Service]
Type=simple
User=<akun-layanan>
WorkingDirectory=<direktori-proyek>
ExecStart=<path-absolut-bun> run worker
Restart=on-failure
RestartSec=5
TimeoutStopSec=150
KillSignal=SIGTERM

[Install]
WantedBy=multi-user.target
```

Worker memuat `.env` dari direktori kerja; batasi akses file tersebut ke akun yang diperlukan. Jangan menyalin kredensial ke log atau unit publik. Systemd menangkap stdout/stderr; periksa melalui `journalctl -u <nama-layanan>`. Database harus tersedia ketika layanan mulai; kegagalan awal akan membuat worker keluar dengan status gagal agar dapat dimulai ulang.

Periksa kembali waktu penghentian jika pengolahan kemudian melibatkan ML/SHAP yang lebih lama. Template ini mengikuti pemrosesan dinas saat ini, bukan rancangan timeout ML final.

## Pemeriksaan sesudah deployment

1. Terapkan migrasi tambahan, generate Prisma Client, dan restart kedua layanan.
2. Buka riwayat sebagai Petugas; pastikan layanan menjadi aktif.
3. Unggah data sintetis yang diberi penanda contoh dan pastikan validasi, proses, serta hasil bekerja.
4. Hentikan worker pada lingkungan uji; pastikan indikator membedakan layanan tidak aktif dari galat API. Hidupkan kembali dan pastikan antrean berlanjut.
5. Periksa unduhan template dan ekspor menggunakan akun Petugas; Admin tidak mendapat akses ekspor rumah.

Backup serta pemulihan database tetap menjadi tanggung jawab operasional. Jangan menjalankan reset database untuk memperbaiki indikator worker.
