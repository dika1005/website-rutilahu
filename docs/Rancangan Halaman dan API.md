# Rancangan Halaman dan API

**Sistem Pemeringkatan Prioritas Bedah Rumah, Disperkimtan Kabupaten Kuningan**

Dokumen ini merangkum halaman, role, dan API. Detail keputusan schema dan kontrak ada di [Keputusan Backend Tahap 1](Keputusan%20Backend%20Tahap%201.md). API dibagi dua tahap: **Tahap 1** dikerjakan sekarang (tanpa model), **Tahap 2** dikerjakan setelah model XGBoost dan SHAP matang.

---

## 1. Role

| Role | Login | Tugas |
| --- | --- | --- |
| Publik | Tidak | Melihat informasi dan statistik program |
| Petugas Dinas | Ya | Unggah data, lihat urutan rumah, isi koreksi |
| Admin / Kepala | Ya | Kelola akun, setujui data yang tampil di publik |

---

## 2. Halaman (7)

| No | Halaman | Akses | Isi |
| --- | --- | --- | --- |
| 1 | Beranda publik | Publik | Jumlah RTLH, kuota, realisasi, grafik per kecamatan |
| 2 | Informasi program | Publik | Syarat penerima, alur pengajuan, bobot penilaian 60/35/5 |
| 3 | Login | Semua | Form login |
| 4 | Unggah data | Petugas | Unggah Excel, laporan validasi, tombol proses |
| 5 | Daftar urutan rumah | Petugas | Tabel urutan; klik satu rumah membuka panel samping berisi detail, alasan SHAP, dan form koreksi |
| 6 | Kelola akun | Admin | Tambah, ubah, nonaktifkan pengguna |
| 7 | Persetujuan publikasi | Admin | Tinjau angka agregat lalu setujui atau tarik dari publik |

Halaman 6 dan 7 dapat digabung menjadi satu halaman Admin dengan dua tab (total 6 halaman).

---

## 3. API Tahap 1: dikerjakan sekarang (tanpa ML)

Awalan: `/api/v1`

### 3.1 Autentikasi

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| POST | `/auth/login` | Login, mengembalikan token | Semua |
| POST | `/auth/logout` | Logout | Login |
| GET | `/auth/me` | Data pengguna dan role | Login |

### 3.2 Publik (hanya membaca data yang sudah disetujui)

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| GET | `/public/summary` | Jumlah RTLH, kuota, realisasi | Publik |
| GET | `/public/stats/kecamatan` | Data agregat per kecamatan untuk grafik | Publik |
| GET | `/public/program-info` | Teks syarat, alur, bobot (boleh statis di frontend) | Publik |

### 3.3 Data dan daftar rumah (Petugas)

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| POST | `/datasets` | Unggah Excel, mengembalikan laporan validasi | Petugas |
| GET | `/datasets` | Daftar dataset yang pernah diunggah | Petugas; Admin metadata read-only untuk publikasi |
| GET | `/datasets/{id}` | Detail status validasi dan polling proses | Petugas |
| POST | `/datasets/{id}/process` | **Tahap 1:** hitung skor dan kategori dinas (60/35/5) | Petugas |
| GET | `/houses` | Daftar rumah pada `dataset_id` wajib dan selesai diproses; skor dinas menurun, ID menaik untuk skor sama; filter kategori dan desa; paginasi | Petugas |
| GET | `/houses/{id}` | Detail rumah (kolom SHAP masih `null`) | Petugas |
| PUT | `/houses/{id}/correction` | Simpan koreksi dan catatan petugas | Petugas |

### 3.4 Pengelolaan (Admin)

| Method | Endpoint | Fungsi | Akses |
| --- | --- | --- | --- |
| GET | `/users` | Daftar pengguna | Admin |
| POST | `/users` | Tambah pengguna | Admin |
| PUT | `/users/{id}` | Ubah data atau role | Admin |
| DELETE | `/users/{id}` | Nonaktifkan pengguna | Admin |
| GET | `/program-statistics/{tahun}` | Baca sumber statistik program resmi tahunan | Admin |
| PUT | `/program-statistics/{tahun}` | Simpan sumber total RTLH, kuota, realisasi, dan rincian kecamatan | Admin |
| GET | `/publications` | Tinjau semua publikasi dan dataset selesai yang siap dibuat draft | Admin |
| POST | `/publications/draft` | Buat snapshot baru dari dataset dan statistik resmi tahun yang sama | Admin |
| GET | `/publications/draft` | Baca daftar draft; filter `dataset_id`, tanpa membuat data | Admin |
| PUT | `/publications/{id}/approve` | Setujui sehingga tampil di publik | Admin |
| PUT | `/publications/{id}/unpublish` | Tarik kembali dari publik | Admin |

**Total Tahap 1 setelah penyesuaian: 24 operasi HTTP pada 19 path.**

---

## 4. API Tahap 2: dikerjakan setelah model siap (ML + SHAP)

Endpoint proses dan rumah memakai kontrak yang sama; endpoint SHAP global ditambahkan pada Tahap 2.

| Method | Endpoint | Perubahan di Tahap 2 |
| --- | --- | --- |
| POST | `/datasets/{id}/process` | Menjalankan XGBoost, lalu menyimpan urutan, kategori model, dan hasil SHAP ke database |
| GET | `/houses` | Urutan memakai `rank_model` (bukan lagi skor dinas) |
| GET | `/houses/{id}` | Kolom `alasan_utama` (SHAP lokal) terisi |
| GET | `/explain/global` | **Baru:** faktor dominan keseluruhan (SHAP global) |

---

## 5. Contoh respons

### 5.1 `GET /houses/{id}` pada Tahap 1

Kolom model sudah disiapkan tetapi bernilai `null`, sehingga frontend tidak perlu diubah saat Tahap 2.

```json
{
  "id": 101,
  "desa": "Ciawilor",
  "skor_dinas": 78.5,
  "kategori_dinas": "berat",
  "rank_model": null,
  "kategori_model": null,
  "alasan_utama": null,
  "koreksi": null
}
```

### 5.2 `GET /houses/{id}` pada Tahap 2

```json
{
  "id": 101,
  "desa": "Ciawilor",
  "skor_dinas": 78.5,
  "kategori_dinas": "berat",
  "rank_model": 12,
  "kategori_model": "berat",
  "alasan_utama": [
    {"fitur": "desil", "pengaruh": "+0.31"},
    {"fitur": "sanitasi", "pengaruh": "+0.18"},
    {"fitur": "luas_per_penghuni", "pengaruh": "+0.09"}
  ],
  "koreksi": null
}
```

Nama, NIK, dan alamat tidak ikut dalam respons.

---

## 6. Catatan rancangan

1. **Layanan model terpisah.** XGBoost dijalankan sebagai layanan internal (FastAPI) yang hanya dipanggil backend. Tidak dibuka ke luar.
2. **Model dimuat sekali.** Cukup melatih di notebook, menyimpan file model, lalu memuatnya saat layanan dinyalakan.
3. **SHAP dihitung saat proses data, bukan saat halaman dibuka.** Hasilnya disimpan di database; `GET /houses/{id}` hanya membaca.
4. **Proses tidak sinkron.** `POST /datasets/{id}/process` menyimpan status `MENUNGGU` pada antrean dataset persisten dan membalas 202. Worker terpisah menjalankan proses; frontend polling `GET /datasets/{id}`. Route tidak diaktifkan sebelum worker tersedia.
5. **Pembatasan role di server.** Setiap endpoint internal memeriksa role. Endpoint `/public/*` hanya membaca tabel publikasi yang sudah disetujui, bukan tabel data rumah.
6. **Data pribadi tidak disimpan.** Kolom nama, NIK, dan alamat dibuang atau disamarkan saat validasi unggahan.
7. **Angka kecil di publik.** Agregat dengan jumlah sangat kecil ditampilkan sebagai "\<5" atau digabung ke level kecamatan.
8. **Data dummy** dipakai untuk menguji tampilan dengan penanda `is_dummy` yang berasal dari dataset/sumber statistik dan dibawa ke snapshot. Tahap 1 juga dapat mengolah data nyata dengan rumus dinas yang sudah dikonfirmasi; ketiadaan model tidak mengubah data nyata menjadi dummy.
9. **Sesi persisten.** JWT memiliki sesi database; logout mencabut sesi, request memeriksa akun aktif dan role terkini.
10. **Sumber statistik terpisah.** Total RTLH kabupaten, kuota, dan realisasi berasal dari `StatistikProgram`, bukan jumlah baris sampel 10 desa.
11. **Versi publikasi.** Satu snapshot aktif per tahun, ditandai `tahunAktif` unik. Snapshot approved tidak diedit. Approval pengganti dan penarikan dilakukan dalam transaksi.
12. **Parameter publik.** Kedua endpoint statistik menerima `tahun` opsional; tanpa tahun memakai periode aktif terbaru. Respons menyertakan tahun, ID publikasi, dan `is_dummy`.
13. **Kontrak respons.** Contoh rumah di atas merupakan isi properti `data` dalam envelope `{ success, message, data }`. Field database camelCase dan enum uppercase dipetakan menjadi snake_case dan kategori lowercase. Prisma Decimal dikonversi eksplisit menjadi angka; `null` hasil model tetap dipertahankan.
14. **Aturan skor dikonfirmasi.** Rumus `S = 0,6 K + 0,35 N + 0,05 R`; kategori <1 baik, <2 ringan, <3 sedang, selebihnya berat pada rentang 0–4. Skor lama di Excel dihitung ulang.
15. **Riwayat bantuan.** Tahun penerimaan bantuan disimpan terpisah dari tahun penilaian dataset. Status kosong tetap belum diketahui. Indikator jeda 10 tahun tidak masuk rumus dinas.
16. **Implementasi Tahap 1 tersedia.** Seluruh route sudah tersambung. Panduan request, template Excel, worker, dan akun awal ada di [API Tahap 1 - Penggunaan](API%20Tahap%201%20-%20Penggunaan.md).

---

## 7. Urutan pengerjaan

1. Rancang database (ERD).
2. Kerjakan API Tahap 1 beserta 7 halaman.
3. Latih dan finalkan model di notebook setelah data dinas lengkap.
4. Sambungkan model dan SHAP (Tahap 2).
