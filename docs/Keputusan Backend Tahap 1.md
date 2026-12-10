# Keputusan backend Tahap 1

Dokumen ini melengkapi PRD dan rancangan API. Implementasi memakai Next.js App Router, Prisma ORM 7, dan MySQL/MariaDB. Model XGBoost dan SHAP tetap Tahap 2.

## Autentikasi

- Publik tidak memiliki akun atau role database. Akun internal hanya `PETUGAS` dan `ADMIN`; admin tidak otomatis mewarisi akses petugas.
- Login menerbitkan JWT dan menyimpan `Session.id` yang sama dengan claim `jti`. Database hanya menyimpan identitas sesi, bukan token mentah.
- JWT dan sesi memakai waktu kedaluwarsa yang sama. Setiap request internal memeriksa tanda tangan JWT, sesi yang belum dicabut, waktu kedaluwarsa, akun aktif, dan role terkini.
- Logout mencabut sesi tersebut. Penonaktifan akun menolak seluruh request berikutnya; service pengelolaan akun juga harus mencabut seluruh sesi ketika akun dinonaktifkan atau password diubah agar sesi lama tidak hidup kembali setelah reaktivasi.
- Token diterbitkan hanya setelah sesi berhasil disimpan. Token lama sebelum tabel sesi dibuat tidak lagi diterima.
- Saat API login dibuat, tambahkan rate limit dan seed admin melalui script lokal, tanpa endpoint registrasi publik.

## Unggah dan pemrosesan dataset

1. Unggah memvalidasi Excel dan menyimpan hanya field yang diizinkan ke `Rumah`. `komponenFisik` adalah input anonim terstruktur; seluruh skor hasil perhitungan boleh `null` sebelum diproses.
2. Nama file disimpan setelah disanitasi atau diganti nama generik. Nama, NIK, alamat, koordinat, foto, nilai mentah baris gagal, dan isi file asli tidak disimpan. Laporan validasi hanya berisi nomor baris, kode kolom, dan pesan yang aman.
3. `jumlahBaris` adalah jumlah baris data, tanpa header/baris kosong. `jumlahBarisValid + jumlahBarisInvalid` harus sama dengannya. Baris tidak valid tidak disimpan sebagai rumah. Checksum dipakai untuk mendeteksi unggahan berulang; bukan constraint unik global karena file yang sama dapat sah untuk tahun berbeda.
4. `POST /datasets/{id}/process` mensyaratkan seluruh baris valid, setidaknya satu rumah, dan konfigurasi penilaian dinas lengkap. Ketiadaan aturan menghasilkan `409 SCORING_CONFIG_REQUIRED`, bukan skor atau kategori rekaan.
5. Perubahan `DIUNGGAH/GAGAL → MENUNGGU` dilakukan secara atomik. Request diulang saat `MENUNGGU/DIPROSES` tidak menambah pekerjaan baru. Dataset `SELESAI` tidak diproses ulang di MVP; unggah dataset baru untuk revisi agar koreksi dan publikasi sebelumnya tetap dapat dilacak.
6. `Dataset` menjadi antrean persisten untuk worker Node.js terpisah. Worker mengambil `MENUNGGU` menggunakan conditional update menjadi `DIPROSES`, mengisi `prosesId`, waktu mulai, heartbeat, serta menaikkan `percobaanProses`. Hanya satu worker berhasil mengambil pekerjaan itu.
7. Hasil skor dan status `SELESAI` ditulis dalam satu transaksi setelah seluruh perhitungan valid. Worker memeriksa `prosesId` sebelum commit agar pekerjaan lama yang kehilangan lease tidak menimpa hasil baru. Kegagalan menghasilkan `GAGAL` dengan pesan aman dan waktu selesai. Watchdog menandai pekerjaan dengan heartbeat kedaluwarsa sebagai gagal; retry meminta proses baru.
8. Endpoint mengembalikan 202 hanya setelah status antrean tersimpan. Worker/watchdog harus berjalan sebelum endpoint proses diaktifkan. Tidak menjalankan pekerjaan panjang sebagai Promise yang dilepas dari request.
9. `GET /datasets/{id}` menjadi endpoint polling yang mengembalikan status dan metadata proses. `GET /houses?dataset_id=...` wajib memilih dataset `SELESAI`; detail/koreksi juga memeriksa dataset selesai. Urutan Tahap 1 `skorDinas DESC, id ASC`; Tahap 2 `rankModel ASC, id ASC` dalam satu dataset.

`konfigurasiPenilaian` adalah snapshot aturan yang disahkan dinas, disimpan saat antrean dibuat dan tidak berubah selama proses. Isinya harus memiliki versi aturan, bobot 60/35/5, skala komponen, pemetaan komponen fisik, penanganan nilai hilang, pembulatan, batas kategori, dan arah prioritas. Nilai batas kategori belum ditentukan sampai dinas memberikan rumus lengkap. Skor komponen pada tabel adalah hasil normalisasi, bukan tempat menyimpan nilai mentah yang belum diperiksa.

Schema dan kontrak ini menyiapkan antrean; worker, watchdog, validasi Excel, serta perhitungan belum diimplementasikan.

## Statistik program dan publikasi

- `StatistikProgram` menyimpan satu sumber resmi per tahun: total RTLH, kuota, realisasi, agregat per kecamatan, sumber, penanda dummy, serta admin yang memperbarui. Angka harus bulat dan tidak negatif; konsistensi total dan rincian diperiksa service. Angka yang belum diketahui tidak diisi nol secara otomatis.
- Admin membaca/mengubah sumber melalui `GET/PUT /program-statistics/{tahun}`. Data sampel rumah tidak digunakan untuk menggantikan angka resmi kabupaten.
- `perKecamatan` menggunakan daftar objek `{ kecamatan, total_rtlh, kuota, realisasi }`. `sumber` hanya referensi sumber agregat yang diizinkan; bukan data pribadi.
- `POST /publications/draft` menerima `dataset_id`, mengambil statistik resmi tahun dataset, dan membuat snapshot baru dengan `data = { summary, perKecamatan, sumber, cakupan }`. Jika statistik belum ada, kembalikan konflik. `GET /publications/draft?dataset_id=...` hanya membaca daftar draft; GET tidak membuat atau mengubah data.
- Summary memuat total resmi; bila statistik dataset penelitian juga disertakan, namai `jumlah_sampel` dan beri cakupan secara eksplisit. Skor, ranking, koreksi, serta fitur rumah tidak ikut snapshot publik.
- Snapshot membawa `isDummy = dataset.isDummy || statistik.isDummy`. Penanda ini dikirim ke frontend sebagai `is_dummy` dan terlihat jelas. Satu lingkungan/tahun memakai satu sumber statistik, sehingga contoh dan sumber resmi tidak dicampur dalam satu baris statistik.
- Snapshot yang sudah disetujui tidak diedit. Perubahan sumber memerlukan draft dan persetujuan baru. Tidak ada constraint satu publikasi per dataset karena revisi snapshot diperbolehkan.
- `tahunAktif` nullable dan unik: saat approve, nilainya sama dengan `tahun`; pada DRAFT/DITARIK nilainya `null`. Approval mengganti versi lama dalam satu transaksi: versi lama ditarik, kunci tahun dibebaskan, versi baru disetujui. Unique index mencegah dua publikasi aktif pada tahun sama; konflik transaksi harus di-retry atau dikembalikan 409. `ditarikPada` dan `ditarikOlehId` mencatat penarikan.
- Pembacaan publik menggunakan `tahunAktif` dan status `DISETUJUI` sekaligus. Bila `tahun` tidak diberikan, pilih tahun aktif terbaru dan kirim tahun serta ID publikasi pada kedua respons. Jika tidak ada publikasi, kembalikan 404, bukan angka nol. Kedua endpoint menerima `tahun` yang sama supaya frontend tidak mencampur periode.
- Agregat kecil 1–4 harus disamarkan sebelum snapshot publik disimpan. Nilai 0 boleh tetap 0. Jangan kirim nilai mentah di properti tersembunyi. Periksa kemungkinan angka ditebak dari selisih total dan rincian; bila perlu samarkan sel lain atau gabungkan rincian. Schema JSON divalidasi dengan daftar field yang diizinkan.

Constraint unik menjamin keunikan tahun aktif, sedangkan kesesuaian `tahunAktif`, `tahun`, dan `status` wajib dijaga oleh service transaksional. Service statistik dan publikasi belum diimplementasikan.

## Persiapan database

Migration `20261211000000_prepare_stage_one` menambahkan tabel sesi dan statistik program, metadata dataset/publikasi, serta mengizinkan skor hasil proses kosong. Migration tidak menghapus tabel atau baris lama. Index checksum tidak unik dan revisi publikasi tetap diperbolehkan.

Migration ini belum diterapkan ke database. Jalankan `bunx --bun prisma migrate deploy --config prisma7.config.ts`, lalu `bunx --bun prisma generate --config prisma7.config.ts` setelah meninjau SQL. Tidak perlu reset database.

Publikasi lama mendapat `tahunAktif = null` sehingga tidak otomatis tampil lewat kontrak baru; admin perlu meninjau dan menyetujuinya kembali. Metadata jumlah baris valid/invalid lama default 0 dan perlu direkonsiliasi sebelum dataset lama diproses. Periksa penanda dummy pada data lama sebelum mengaktifkan API.

Status implementasi: schema, migration, service sesi login/logout, dan helper otorisasi tersedia. Route masih stub 501 sampai tahap implementasi API berikutnya. Dokumen ini bukan pernyataan bahwa seluruh endpoint sudah bekerja.
