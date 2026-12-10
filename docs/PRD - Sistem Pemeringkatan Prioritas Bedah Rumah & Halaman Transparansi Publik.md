# PRD: Sistem Pemeringkatan Prioritas Bedah Rumah dan Halaman Transparansi Publik

Studi kasus: Disperkimtan Kabupaten Kuningan. Penyusun: Dika Ramadani. Status: draf yang diselaraskan dengan rancangan API Tahap 1. Detail teknis: [Keputusan Backend Tahap 1](Keputusan%20Backend%20Tahap%201.md).

## 1. Ringkasan

Aplikasi web untuk membantu petugas Disperkimtan Kabupaten Kuningan mengurutkan rumah tidak layak huni (RTLH) yang perlu didahulukan verifikasinya, lengkap dengan alasan urutan tersebut (XGBoost + SHAP). Dinas juga meminta adanya halaman publik yang menampilkan informasi dan statistik program bedah rumah secara transparan.

Keputusan akhir penerima bantuan tetap menjadi kewenangan dinas. Aplikasi hanya alat bantu.

## 2. Latar Belakang Singkat

- Jumlah RTLH di Kuningan masih sekitar 3.000 unit, sedangkan kuota bantuan 2026 sebanyak 1.393 unit, sehingga dinas harus menentukan prioritas.
- Penilaian tingkat kerusakan memakai rumus dinas dengan bobot struktur 60%, non-struktur 35%, dan kecukupan ruang 5%.
- Dinas berharap ada halaman publik tentang penerimaan bantuan RTLH.

## 3. Tujuan

**Tujuan produk**

1. Menyediakan daftar urutan rumah beserta alasan utama bagi petugas.
2. Menyediakan halaman publik berisi informasi program dan statistik agregat.

**Di luar tujuan**

- Menggantikan keputusan petugas atau menetapkan penerima secara otomatis.
- Mengukur penghematan anggaran atau dampak sosial.

## 4. Pengguna dan Role

| Role | Akses | Kebutuhan utama |
| --- | --- | --- |
| Publik | Tanpa login | Melihat informasi program dan statistik |
| Petugas dinas | Login | Mengunggah data, melihat urutan rumah dan alasan SHAP, mengisi koreksi |
| Admin / Kepala | Login | Mengelola akun dan menyetujui data yang boleh tampil di publik |

## 5. Ruang Lingkup

**Termasuk (MVP)**

- 2 halaman publik: Beranda dan Informasi Program.
- Halaman internal: Unggah Data, Daftar Urutan Rumah dengan panel koreksi, Kelola Akun, dan Persetujuan Publikasi. Dua halaman admin dapat digabung dengan tab; total 7 halaman termasuk login, atau 6 bila digabung.
- Login untuk dua role internal (`PETUGAS` dan `ADMIN`). Publik mengakses tanpa akun.
- Tahap 1 memakai skor dinas; XGBoost dan SHAP pada Tahap 2.

**Tidak termasuk (pengembangan lanjutan)**

- Formulir pengaduan atau aspirasi.
- Daftar penerima di halaman publik.
- Peta interaktif.
- Persetujuan berlapis (operator, verifikator, kepala dipisah).
- Aplikasi survei lapangan.

## 6. Kebutuhan Fungsional

### 6.1 Halaman publik

| Kode | Kebutuhan |
| --- | --- |
| P-01 | Beranda menampilkan snapshot statistik resmi tahunan yang disetujui: jumlah RTLH, kuota, dan realisasi; tidak menghitung total kabupaten dari sampel penelitian |
| P-02 | Beranda menampilkan grafik agregat per kecamatan |
| P-03 | Halaman Informasi Program menjelaskan syarat penerima (Permen PKP No. 6 Tahun 2026), alur pengajuan, dan bobot penilaian 60/35/5 |
| P-04 | Hanya data yang sudah disetujui Admin / Kepala yang tampil |

### 6.2 Halaman internal

| Kode | Kebutuhan |
| --- | --- |
| I-01 | Login dengan pembatasan akses sesuai role |
| I-02 | Unggah data Excel, dengan pemeriksaan kolom wajib, nilai hilang, dan duplikat |
| I-03 | Setelah validasi, worker menghitung skor dan kategori dengan aturan dinas lengkap; hasil kosong sebelum proses dan tanpa ambang kategori rekaan |
| I-04 | Tahap 1 menampilkan urutan skor dinas dalam satu dataset; Tahap 2 memakai urutan model XGBoost |
| I-05 | Pada Tahap 2, setiap rumah menampilkan SHAP lokal dan tersedia SHAP global; field tersebut null pada Tahap 1 |
| I-06 | Petugas dapat mengisi kolom koreksi dan catatan per rumah |
| I-07 | Admin / Kepala menandai data agregat yang boleh dipublikasikan |

## 7. Alur Penggunaan

1. Petugas mengunggah data CPCL (Excel).
2. Sistem memvalidasi unggahan, membuang field pribadi, dan menyimpan fitur anonim. Tombol proses mengantrekan pekerjaan worker; petugas memantau statusnya.
3. Tahap 1 menghasilkan urutan skor dinas. Tahap 2 menambahkan urutan model XGBoost dan alasan SHAP.
4. Petugas meninjau dan mengisi koreksi.
5. Admin / Kepala mengisi sumber statistik resmi tahun terkait, membuat draft snapshot, lalu menyetujuinya. Satu snapshot aktif per tahun; perubahan memerlukan versi baru.
6. Ringkasan agregat tampil di halaman publik.

Data per rumah tidak pernah terhubung langsung ke halaman publik.

## 8. Kebutuhan Non-Fungsional

- **Privasi:** nama, NIK, alamat, koordinat, dan foto tidak dipakai atau disamarkan (UU 27/2022). Halaman publik tidak menampilkan data pribadi maupun skor atau ranking model.
- **Angka kecil:** agregat dengan jumlah sangat kecil ditampilkan sebagai "<5" atau digabung ke level kecamatan agar tidak mudah diidentifikasi.
- **Keamanan:** login berbasis role dan password tersimpan ter-hash.
- **Kemudahan:** antarmuka sederhana, dapat dipakai petugas tanpa latar belakang teknis.
- **Lingkungan data:** data diolah di lingkungan dinas.

## 9. Data

| Data | Sumber | Catatan |
| --- | --- | --- |
| Data CPCL per rumah | Disperkimtan (Excel) | Diperoleh lewat surat pengantar kampus; cakupan 10 desa sesuai persetujuan petugas |
| Skor dan kategori kerusakan | Rumus dinas 60/35/5 | Dipakai sebagai label |
| Air minum dan sanitasi | Formulir survei dinas | Menunggu diberikan dinas |

Catatan: jumlah baris dan sebaran kelas diperiksa sebelum pemodelan.

## 10. Teknologi (usulan)

- Layanan model: Python (FastAPI), XGBoost, SHAP.
- Database: MySQL/MariaDB melalui Prisma ORM 7, sesuai implementasi project.
- Antarmuka dan API: React/Next.js App Router. Pemrosesan dataset memakai worker terpisah di lingkungan dinas.

## 11. Kriteria Keberhasilan

- Petugas dapat mengunggah data dan melihat daftar urutan beserta alasannya tanpa bantuan peneliti.
- Halaman publik menampilkan statistik agregat tanpa data pribadi.
- Kinerja model diukur sesuai Ringkasan Pengajuan Judul (macro-F1, QWK, NDCG@K, dan lainnya).
- Evaluasi pemahaman petugas terhadap penjelasan SHAP (kuis dan skala kemudahan).

## 12. Risiko dan Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Data dari dinas terlambat atau kurang | Mulai dari data contoh/dummy; cakupan dikonfirmasi bersama dinas dan pembimbing |
| Waktu tidak cukup untuk dua bagian sistem | Dahulukan dashboard internal; halaman publik dibuat sederhana |
| Salah paham publik terhadap ranking | Skor dan ranking model tidak ditampilkan di publik |
| Data kecil membuat orang dapat dikenali | Gunakan level kecamatan atau tampilkan "<5" |

## 13. Pengembangan Lanjutan

Formulir pengaduan, daftar penerima yang telah ditetapkan (bila ada dasar hukum), peta interaktif, pemisahan role operator, verifikator, dan kepala dinas, serta integrasi data air minum dan sanitasi setelah masuk rumus penilaian dinas.

## 14. Hal yang Perlu Dikonfirmasi ke Dinas

1. Data agregat apa saja yang boleh ditampilkan ke publik.
2. Apakah daftar penerima boleh dipublikasikan, dan dalam bentuk apa.
3. Siapa yang berwenang menyetujui data sebelum tampil di halaman publik.

4. Rumus sudah dikonfirmasi: `S = 0,6 K + 0,35 N + 0,05 R`; hasil Excel lama dihitung ulang. Kategori mencakup Baik (<1), Ringan (<2), Sedang (<3), dan Berat (>=3).
5. Sumber resmi total RTLH, kuota, realisasi, serta rincian kecamatan dan tanggal acuannya.
6. Cakupan wilayah sampel harus dibedakan secara jelas dari statistik seluruh kabupaten.

## 15. Konfirmasi data dinas

Tahun dalam data sumber adalah tahun penerimaan bantuan, bukan tahun survei atau penilaian. Keduanya disimpan terpisah. Indikator belum menerima bantuan serupa dalam 10 tahun terakhir ditampilkan untuk membantu verifikasi; status bantuan yang kosong tidak dianggap belum menerima. Air minum dan sanitasi dicatat sebagai fitur survei di luar rumus dinas saat ini. Implementasi backend Tahap 1 memakai rumus dinas dan hasil model/SHAP masih null.
