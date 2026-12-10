# API Tahap 1 — penggunaan

Backend `/api/v1` sudah mengimplementasikan 23 operasi HTTP tanpa XGBoost/SHAP. Frontend belum dibuat. Semua respons memakai `{ success, message, data }`; daftar berpaginasi menambahkan `meta`. Error memakai `{ success: false, message, error: { code, details? } }`. Detail rumah memakai snake_case; metadata dataset, akun, sumber statistik, dan publikasi memakai nama field Prisma camelCase. Status enum metadata tetap uppercase. `skor_dinas` dikirim sebagai angka, kategori rumah sebagai lowercase, dan hasil ML tetap null.

## Menjalankan

```sh
bun install
bun run db:migrate
bun run db:generate
bun run dev
```

Di terminal lain, jalankan worker yang memproses antrean persisten:

```sh
bun run worker
# Satu iterasi, cocok untuk pemeriksaan manual:
bun run worker --once
```

Script memakai kondisi `react-server` agar helper `server-only` dapat diimpor di luar Next.js. Pada server dinas, jalankan worker dengan pengelola proses yang melakukan restart saat proses gagal. Endpoint proses tetap dapat menyimpan antrean ketika worker mati, tetapi pekerjaan baru selesai setelah worker berjalan. Worker memulihkan pekerjaan `DIPROSES` dengan heartbeat lewat 5 menit menjadi `GAGAL`; petugas dapat mengirim proses ulang. Pekerjaan selesai tidak diproses ulang untuk menjaga konsistensi koreksi dan publikasi.

Migration sesi/statistik dan migration rumus/riwayat bantuan sudah diterapkan pada database lokal saat implementasi. Perintah di atas diperlukan untuk database lain. Tidak ada reset database. Secret JWT lokal ditambahkan tanpa mengubah konfigurasi database yang ada. Jangan commit `.env`.

## Akun awal dan autentikasi

Isi `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` melalui environment lokal lalu jalankan `bun run admin:create`. Password minimal 12 karakter dan maksimal 1024 byte. Script hanya membuat akun baru dan gagal bila email sudah digunakan; tidak menimpa password akun yang ada. Akun admin sungguhan tidak dibuat otomatis, karena identitas dan password harus dipilih pemilik aplikasi.

```http
POST /api/v1/auth/login
Content-Type: application/json

{"email":"petugas@example.test","password":"password-yang-dipilih"}
```

Hasil `data` berisi `token`, `tokenType: "Bearer"`, `expiresIn`, dan `user`. Selanjutnya gunakan `Authorization: Bearer <token>`. Masa berlaku default 15 menit. Login dibatasi 10 percobaan per alamat email per 15 menit melalui database; batas ini termasuk login yang berhasil. Tidak ada refresh token atau registrasi publik. Logout mencabut sesi saat ini. `GET /auth/me` membaca role terkini; perubahan password dan penonaktifan mencabut seluruh sesi akun.

Akses petugas dan admin dipisah secara eksplisit. Admin tidak mendapat endpoint unggah, proses, detail dataset, atau daftar rumah. `GET /datasets` mengizinkan Admin membaca metadata dataset untuk menyusun publikasi; unggah tetap khusus Petugas. Gunakan akun petugas untuk alur rumah. Admin terakhir yang aktif tidak dapat dinonaktifkan atau diturunkan role-nya. `DELETE /users/{id}` melakukan nonaktivasi, bukan penghapusan.

## Unggah Excel

`POST /datasets` memakai multipart form dengan field berikut:

| Field | Isi |
| --- | --- |
| `file` | File `.xlsx`, maksimal 5 MB |
| `nama` | Nama dataset yang aman, maksimal 150 karakter |
| `tahun` | Tahun penilaian, 2000–2100; bukan tahun penerimaan bantuan |
| `kecamatan` | Kecamatan untuk seluruh rumah dalam satu file |
| `desa` | Desa untuk seluruh rumah dalam satu file |
| `is_dummy` | String `true` atau `false`, default `false` |

```sh
curl -X POST http://localhost:3000/api/v1/datasets \
  -H "Authorization: Bearer TOKEN_PETUGAS" \
  -F 'file=@/path/data.xlsx' \
  -F 'nama=Survei Ciawilor' -F 'tahun=2026' \
  -F 'kecamatan=Ciawigebang' -F 'desa=Ciawilor' -F 'is_dummy=false'
```

Parser mendukung dua format:

1. Template CPCL dinas seperti `Ciawigebang-Ciawilor.xlsx`: dua baris header, data mulai baris 3, input bahan J/K/L, kolom-balok M, ruang P, status T, tahun bantuan U. Nilai N/O/Q/R dihitung ulang, bukan dipercaya. Baris kosong yang hanya berisi formula bawaan diabaikan. Template ini tidak memiliki air minum, sanitasi, dan jumlah penghuni; ketiganya disimpan null.
2. Template satu baris header dengan kolom di tabel berikut. Gunakan format ini untuk menambahkan fitur survei. Nama kolom huruf kecil dengan underscore, pilihan bahan/kerusakan sesuai ejaan tabel. Semua kolom numerik harus berupa angka Excel, bukan teks rentang seperti `0-2` atau formula.

| Kolom | Aturan |
| --- | --- |
| `atap` | Wajib: `Asbes`, `Multiroof`, `Genteng` |
| `dinding` | Wajib: `Bilik`, `GRC`, `Tembok` |
| `lantai` | Wajib: `Tanah`, `Plesteran`, `Tegel`, `Keramik` |
| `kolom_balok`, `kecukupan_ruang` | Wajib: `Baik`, `Rusak Ringan`, `Rusak Sedang`, `Rusak Berat`, `Tidak Ada` |
| `kode_rumah` | Opsional UUID anonim; bila kosong dibuat otomatis. Jangan isi NIK/nomor legalitas |
| `desil` | Opsional angka bulat 1–10 |
| `pekerjaan`, `kepemilikan`, `legalitas_lahan` | Opsional teks kategori, tanpa identitas atau nomor dokumen |
| `penghasilan` | Opsional angka nominal; kosong tetap null |
| `luas_bangunan` | Opsional angka positif |
| `jumlah_penghuni` | Opsional angka bulat positif |
| `sumber_air_minum`, `sanitasi` | Opsional teks kategori hasil survei |
| `status_penanganan` | Opsional: `sudah ditangani`, `belum ditangani`; kosong berarti belum diketahui |
| `tahun_bantuan_terakhir` | Opsional tahun penerimaan bantuan terakhir; tidak boleh bertentangan dengan status belum ditangani |

Kolom lain, termasuk nama, NIK, alamat, jenis kelamin, dan nomor legalitas, tidak ikut disimpan. File asli juga tidak disimpan; nama file yang masuk database selalu generik. Laporan hanya menyimpan nomor baris, nama field, dan pesan aman. Kolom bertipe teks yang diizinkan tetap harus diisi kategori yang tidak mengandung identitas. Jangan masukkan data pribadi ke nama dataset, catatan koreksi, atau sumber statistik.

Batas parser: 5.000 baris data, 100 kolom, 32 MB isi arsip setelah ekstraksi. Formula pada input ditolak. Baris dengan kode UUID duplikat ditandai tidak valid. Tanpa kode anonim stabil, parser tidak dapat membedakan dua rumah dengan fitur sama dari duplikat; fitur identik tidak otomatis dihapus. Checksum dipakai untuk pelacakan file, bukan larangan mengunggah ulang.

Respons unggah status 201 memuat dataset dan laporan validasi. Baris valid disimpan anonim; baris gagal tidak disimpan sebagai rumah. Bila ada baris gagal, perbaiki file dan unggah dataset baru. Endpoint proses hanya menerima dataset dengan seluruh baris valid dan sekurangnya satu rumah.

## Proses dan daftar rumah

```http
POST /api/v1/datasets/ID/process
Authorization: Bearer TOKEN_PETUGAS
```

Mengembalikan 202 setelah status `MENUNGGU` tersimpan. Permintaan berulang saat `MENUNGGU`/`DIPROSES` tidak membuat pekerjaan tambahan. Polling `GET /datasets/ID` untuk status, atau baca daftar `GET /datasets?page=1&limit=20`. Status berhasil `SELESAI`; kegagalan `GAGAL` dengan pesan aman.

Rumus yang sudah dikonfirmasi:

- Poin atap: Asbes 1; Multiroof/Genteng 3.
- Poin dinding: Bilik/GRC 1; Tembok 3.
- Poin lantai: Tanah 1; Plesteran 2; Tegel/Keramik 3.
- Jumlah poin non-struktural 3 menghasilkan tingkat berat (3); jumlah 4–6 sedang (2); jumlah 7–9 ringan (1).
- Tingkat kolom-balok dan ruang: Baik 0; Ringan 1; Sedang 2; Berat 3; Tidak Ada 4.
- `S = (60 K + 35 N + 5 R) / 100`. Kategori: `S < 1` baik, `< 2` ringan, `< 3` sedang, sisanya berat. Rentang rumus 0–4; nilai lama 4,75 tidak terjangkau setelah koreksi bobot.
- Tidak membulatkan sebelum menentukan kategori. Semua komponen integer sehingga hasil tepat dua desimal. Skor/poin lama dan kategori O/Q/R di Excel diabaikan, termasuk nilai yang diketik manual.
- Desil, pekerjaan, penghasilan, luas, kepemilikan, legalitas, air minum, sanitasi, dan riwayat bantuan tidak memengaruhi rumus ini.

Dua baris contoh Ciawilor lolos validasi; skor hasil perhitungan ulang 3,20 (berat) dan 2,75 (sedang). File contoh hanya diperiksa oleh parser selama implementasi, tidak diimpor ke database aplikasi.

```http
GET /api/v1/houses?dataset_id=ID&kategori=berat&desa=Ciawilor&sort=skor_dinas&direction=desc&page=1&limit=20
GET /api/v1/houses/ID
PUT /api/v1/houses/ID/correction
```

`dataset_id` wajib untuk daftar; rumah hanya dibaca setelah dataset selesai. `sort` menerima `skor_dinas` atau `desa`; `direction` menerima `asc` atau `desc`. Default skor menurun, lalu ID menaik untuk nilai sama. `kategori`: `baik`, `ringan`, `sedang`, `berat`. Limit maksimal 100.

Body koreksi: `{"kategori_koreksi":"sedang","catatan":"Hasil peninjauan petugas"}`. Keduanya boleh null untuk mengosongkan koreksi. Koreksi tidak mengganti skor asli dinas dan tidak mengubah snapshot publikasi.

`memenuhi_jeda_bantuan` dihitung dengan tahun dataset sebagai acuan: minimal 10 tahun sejak bantuan terakhir menghasilkan true. Riwayat belum diketahui menghasilkan null. Tahun bantuan yang lebih baru dari tahun acuan juga menghasilkan null dan perlu diverifikasi. Indikator bukan penetapan kelayakan atau penerima; rumah tetap dapat ditinjau petugas, termasuk yang sudah ditangani.

## Statistik resmi dan publikasi

`GET /publications` menampilkan seluruh status snapshot publikasi dan daftar metadata dataset `SELESAI` untuk membantu Admin memilih sumber draft. Endpoint tidak mengembalikan daftar rumah.

Admin mengisi sumber resmi untuk tahun yang sama dengan dataset:

```http
PUT /api/v1/program-statistics/2026
Authorization: Bearer TOKEN_ADMIN
Content-Type: application/json

{
  "total_rtlh": 100,
  "kuota": 20,
  "realisasi": 10,
  "sumber": "Rekap agregat dinas tahun 2026",
  "is_dummy": true,
  "per_kecamatan": [
    {"kecamatan":"Contoh","total_rtlh":100,"kuota":20,"realisasi":10}
  ]
}
```

Angka bulat tidak negatif; masing-masing total harus sama dengan penjumlahan kecamatan. Sumber statistik tidak diambil dari jumlah rumah sampel. `GET /program-statistics/2026` membaca sumber internal.

```http
POST /api/v1/publications/draft
Authorization: Bearer TOKEN_ADMIN
Content-Type: application/json

{"dataset_id":123}
```

Dataset harus selesai. Draft menyalin sumber statistik resmi tahun dataset menjadi snapshot. `GET /publications/draft?dataset_id=123` membaca draft. `PUT /publications/ID/approve` menyetujui dan menarik versi aktif sebelumnya pada tahun sama dalam satu transaksi. `PUT /publications/ID/unpublish` menarik snapshot aktif; versi yang ditarik tidak disetujui ulang, buat draft baru. Konflik transaksi mengembalikan 409 dan dapat dicoba ulang.

Publik hanya dapat membaca snapshot yang disetujui:

```http
GET /api/v1/public/summary?tahun=2026
GET /api/v1/public/stats/kecamatan?tahun=2026
GET /api/v1/public/program-info
```

Jika tahun tidak diberikan, dipilih tahun publikasi aktif terbaru. Kedua respons statistik menyertakan ID publikasi, tahun, dan `is_dummy`; frontend sebaiknya memakai tahun yang sama. Belum ada publikasi menghasilkan 404, bukan angka nol.

Dummy pada dataset atau statistik membuat snapshot bertanda dummy. Angka kecil 1–4 di summary menjadi `<5`. Bila salah satu rincian kecamatan mempunyai angka 1–4, seluruh tabel rincian disembunyikan (`per_kecamatan: []`) sehingga nilai tidak dapat ditebak dari pengurangan total. Nol tetap nol. Tidak ada skor rumah, SHAP, ranking, koreksi, atau data individu di respons publik.

## Verifikasi dan batas implementasi

```sh
bun run typecheck
bun run lint
bun test
bun run test:integration
```

Test integrasi memerlukan MySQL dan migration terbaru. Script membuat akun/dataset/statistik sintetis sementara pada tahun 2099, memeriksa route handlers dengan database nyata, lalu membersihkan data buatannya. Script menolak berjalan bila tahun uji sudah digunakan. Secret JWT untuk test hanya ada di proses tersebut.

Yang sudah tersedia: migration lokal, seluruh API Tahap 1, worker pemeringkatan dinas, seed admin, dan pengujian alur. Yang belum tersedia: halaman antarmuka, ML/XGBoost, SHAP, dan pemeringkatan model. Air minum/sanitasi tersimpan untuk riset; pengaruhnya belum dapat disimpulkan sebelum evaluasi model. Informasi persyaratan publik memuat hanya ketentuan yang sudah diberikan dinas, tanpa menyatakan telah memverifikasi dokumen hukum baru.
