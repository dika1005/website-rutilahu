# Rencana persiapan web dan integrasi ML/SHAP

Tanggal: 11 Desember 2026. Status: rencana pengembangan bertahap. Sebagian persiapan web telah dikerjakan; lihat [verifikasi implementasi](Verifikasi%20Persiapan%20Web.md) untuk batas dan hasil pemeriksaannya. Bagian lain tetap merupakan usulan.

Dokumen ini melengkapi [PRD penelitian](PRD%20-%20Sistem%20Pemeringkatan%20Prioritas%20Bedah%20Rumah%20%26%20Halaman%20Transparansi%20Publik.md), [keputusan backend Tahap 1](Keputusan%20Backend%20Tahap%201.md), dan [arsitektur client API](Arsitektur%20Client%20API.md). Sasaran pengembangan adalah membantu petugas meninjau rumah dan menyiapkan data penelitian, dengan tetap mempertahankan keputusan akhir pada dinas.

## 1. Batas rencana

Pekerjaan awal tetap menggunakan Next.js, Prisma ORM 7, MySQL/MariaDB, worker Bun, dan komponen antarmuka yang sudah ada. Tidak diperlukan perpindahan framework, database, atau penambahan Redis untuk antrean saat ini.

Dokumen ini membedakan tiga waktu pengerjaan:

- **Sebelum ML:** perbaikan operasional dan fitur yang langsung bermanfaat untuk data serta peninjauan skor dinas.
- **Menjelang integrasi ML:** kontrak fitur, versi model, dan riwayat hasil setelah metode penelitian dipastikan.
- **Setelah model dievaluasi:** layanan prediksi, SHAP, perbandingan hasil, dan pengujian pemahaman petugas.

Rencana tidak menetapkan algoritme ranking, bobot sosial, fitur final, ambang akurasi, atau penerima bantuan sebelum ada dasar penelitian dan persetujuan yang diperlukan.

## 2. Kondisi kode saat dokumen dibuat

| Bagian | Yang tersedia | Batas yang ditemukan |
| --- | --- | --- |
| Unggah | Excel CPCL dan format tabel, validasi, penyimpanan anonim | Satu unggahan memakai satu kecamatan/desa dari formulir |
| Antrean | Status persisten di tabel `Dataset`, pengambilan pekerjaan secara bersyarat | Worker harus dijalankan terpisah; belum ada indikator kesehatan worker di web |
| Penilaian | Rumus dinas 60/35/5, snapshot konfigurasi, skor dan kategori | Belum ada model ML atau perhitungan SHAP |
| Urutan | Dataset selesai, urutan skor menurun, filter kategori/desa | Cakupan urutan satu dataset; skor sama diurutkan dengan ID |
| Detail rumah | API mengirim komponen fisik, fitur sosial, dan riwayat bantuan | Panel web baru menampilkan sebagian kecil data tersebut |
| Koreksi | Kategori dan catatan per rumah, petugas dan waktu pembaruan | Perubahan memakai upsert; belum ada riwayat setiap revisi atau status verifikasi terpisah |
| Model | Kolom `versiModel`, `shapGlobal`, `skorPrioritas`, `rankModel`, `kategoriModel`, `alasanUtama` | Kolom awal saja; kontrak, worker, API, dan tampilan belum lengkap untuk Tahap 2 |
| Publikasi | Statistik resmi tahunan, snapshot, persetujuan dan penarikan | Statistik resmi tetap terpisah dari sampel rumah dan prediksi |

Sumber pemeriksaan: `scripts/dataset-worker.ts`, `lib/modules/datasets/`, `lib/modules/houses/`, `components/features/upload/`, `components/features/houses/`, `types/`, dan `prisma/schema.prisma`.

Sebagian dokumen lama masih menyebut frontend belum dibuat atau memberi contoh skor 78,5. Kode sekarang sudah memiliki frontend dan menggunakan skala skor dinas 0–4. Dokumen lama perlu diperbarui sebelum menjadi acuan implementasi berikutnya. Angka contoh SHAP dalam dokumen lama bukan hasil penelitian.

## 3. Fitur sebelum ML, menurut prioritas

Urutan berikut merupakan urutan implementasi, bukan syarat bahwa semua fitur harus selesai sebelum penelitian model dapat dimulai.

| ID | Prioritas | Pekerjaan | Manfaat | Besar perubahan relatif |
| --- | --- | --- | --- | --- |
| W-01 | P0 | Menjalankan dan memantau worker | Antrean tidak tertahan tanpa penjelasan | Sedang: operasional, backend, UI kecil |
| W-02 | P0 | Memperjelas status dan kelanjutan proses | Petugas mengetahui tindakan berikutnya | Kecil: UI dan metadata yang sudah ada |
| W-03 | P1 | Detail rumah dan rincian skor dinas | Petugas bisa meninjau hasil sebelum ada SHAP | Kecil: sebagian besar data sudah ada di API |
| W-04 | P1 | Template Excel dan kamus data | Mengurangi kesalahan unggah dan kategori tidak seragam | Sedang: pembuatan template dan dokumentasi |
| W-05 | P1 | Ringkasan kelengkapan dataset | Mengetahui data apa yang masih perlu dikumpulkan | Sedang: agregasi dan UI |
| W-06 | P1 | Ekspor data penelitian anonim | Memakai data aplikasi di notebook secara terlacak | Sedang: endpoint dan manifest ekspor |
| W-07 | P2 | Status peninjauan dan riwayat koreksi | Membedakan rumah yang sudah diperiksa dan yang hanya belum dikoreksi | Sedang: perubahan schema/API/UI |
| W-08 | Bersyarat | Kelompok dataset lintas desa | Menetapkan cakupan sampel dan calon ranking bersama | Sedang–besar: perlu keputusan unit analisis |

P0 mengatasi hambatan alur sekarang. P1 mendukung kerja petugas dan pengumpulan data penelitian. P2 dapat menyusul ketika kebutuhan peninjauan sudah jelas.

### W-01. Menjalankan dan memantau worker

**Masalah:** status `MENUNGGU` tidak membuktikan worker aktif. `heartbeatPada` pada dataset hanya menggambarkan pekerjaan tertentu, bukan kesehatan worker saat tidak ada pekerjaan. Pemulihan pekerjaan kedaluwarsa sekarang juga dilakukan oleh worker; ketika seluruh worker mati, pemulihan baru berjalan setelah worker hidup kembali.

Implementasi minimum:

1. Sediakan petunjuk menjalankan web dan worker pada dua terminal. Untuk server dinas, sediakan satu konfigurasi pengelola proses sesuai lingkungan yang dipakai, dengan restart otomatis dan log.
2. Tambahkan tabel kecil, misalnya `WorkerHeartbeat`, berisi ID instance, jenis worker, waktu mulai, dan waktu terakhir aktif. Tulis heartbeat berkala saat idle maupun sedang bekerja; heartbeat pekerjaan tetap terpisah untuk menjaga kepemilikan proses.
3. Tambahkan endpoint internal, misalnya `GET /api/v1/processing/health`, yang hanya mengirim status ringkas dan waktu heartbeat. Petugas dapat membaca indikator; jangan kirim hostname, kredensial, atau stack trace.
4. Tampilkan status “Aktif”, “Tidak ada heartbeat terbaru”, atau “Status belum dapat diperiksa”. Kegagalan request kesehatan tidak boleh dianggap bukti worker mati. Ambang kedaluwarsa dibuat konfigurasi dan diuji terhadap interval heartbeat.
5. Simpan log terstruktur untuk pengambilan pekerjaan, keberhasilan, kegagalan, dan waktu proses. Log menggunakan ID dataset/proses dan kode galat aman; jangan mencatat isi Excel atau variabel environment.

Status kesehatan tidak mengubah dataset secara langsung. Antrean boleh tetap tersimpan ketika worker belum aktif. Tombol proses menjelaskan keadaan tersebut dan tidak menjanjikan estimasi selesai yang belum dapat dihitung.

**Kriteria selesai:** hentikan worker, masukkan satu pekerjaan, pastikan antrean tetap ada dan UI menjelaskan keadaan; hidupkan worker, pastikan pekerjaan selesai satu kali. Dua worker tidak boleh menyelesaikan pekerjaan yang sama dua kali. Heartbeat proses yang kehilangan kepemilikan tidak boleh memperpanjang atau menimpa pekerjaan pengganti.

### W-02. Memperjelas status dan kelanjutan proses

Gunakan halaman unggah/validasi dan riwayat dataset yang sudah ada; tidak perlu menambah menu.

- Tampilkan tahapan validasi, antre, pemrosesan, dan hasil beserta waktu yang tersedia.
- Untuk antrean, tampilkan sejak kapan menunggu serta indikator worker. Jangan tampilkan persentase proses rekaan.
- Ketika Urutan rumah kosong tetapi ada dataset menunggu, arahkan petugas ke dataset tersebut di riwayat. Jelaskan bahwa unggah ulang tidak diperlukan.
- Tampilkan pesan kegagalan aman dan aksi proses ulang hanya untuk status yang diizinkan service sekarang.
- Bedakan “semua baris valid untuk rumus dinas” dari “fitur penelitian lengkap”.

**Kriteria selesai:** petugas dapat membedakan file tidak valid, antrean menunggu worker, proses berjalan, proses gagal, dan hasil selesai. Tautan melanjutkan mengarah ke dataset yang benar. Klik proses berulang tidak menambah pekerjaan ganda.

### W-03. Detail rumah dan rincian skor dinas

Perluas `components/features/houses/house-detail.tsx` dengan field yang sudah dikirim API:

- Bahan atap, dinding, lantai, kondisi kolom/balok, serta kecukupan ruang.
- Tingkat struktur, nonstruktur, ruang, bobot masing-masing, skor akhir, dan kategori dinas.
- Desil, pekerjaan, penghasilan, luas bangunan, jumlah penghuni, kepemilikan, legalitas lahan, air minum, serta sanitasi jika tersedia.
- Status penanganan, tahun bantuan terakhir, tahun acuan dataset, dan indikator jeda bantuan.

Gunakan judul “Rincian penilaian dinas”. Penjelasan deterministik ini sudah dapat dibuat sebelum SHAP. Frontend membaca skor yang tersimpan; jika perlu menampilkan langkah konversi bahan, gunakan aturan bersama atau snapshot versi aturan, bukan salinan rumus independen di UI.

Nilai null ditampilkan sebagai “Belum diketahui”, bukan nol, bukan “Tidak”, dan bukan kegagalan model. Indikator bantuan bukan keputusan kelayakan penerima. Untuk nilai skor sama, jelaskan bahwa urutan ID saat ini hanya membuat tampilan konsisten, bukan prioritas substantif.

**Kriteria selesai:** angka komponen dan total selaras dengan backend pada contoh serta nilai batas kategori; fitur tambahan tidak mengubah rumus 60/35/5. Field kosong dan riwayat bantuan tidak diketahui ditampilkan dengan benar.

### W-04. Template Excel dan kamus data

Tambahkan tombol unduh template pada halaman unggah. Gunakan ExcelJS yang sudah terpasang untuk membuat format satu baris header yang cocok dengan parser saat ini. Lembar data kosong; contoh sintetis, jika disediakan, berada di file terpisah dan jelas bertanda contoh.

Template memuat kolom wajib yang sudah ada dan kolom penelitian opsional. Petunjuk ditempatkan di lembar berbeda agar tidak dibaca sebagai rumah. Sel input numerik menggunakan angka Excel; jangan memasukkan formula pada kolom input. Tanggal acuan menggunakan tahun penilaian dari formulir, sedangkan tahun bantuan tetap kolom tersendiri.

Kamus data mencatat nama kolom, arti, tipe, satuan, kategori yang diperbolehkan, arti kosong, sumber, dan peran penelitian sementara. Daftar kategori untuk pekerjaan, sanitasi, air minum, kepemilikan, dan legalitas harus ditetapkan dari data dinas; schema saat ini masih menerima teks bebas pada field tersebut. Jangan mengubahnya menjadi enum buatan sebelum variasi data diperiksa.

Kode rumah opsional saat ini berbentuk UUID. Untuk kunjungan atau unggahan ulang, gunakan kembali UUID anonim dari sumber yang dikelola dinas. UUID otomatis pada setiap unggahan tidak cukup untuk mengenali rumah yang sama antarfile. Pemetaan kembali ke identitas warga, jika dibutuhkan petugas, tetap dikelola dinas di luar aplikasi ini.

**Kriteria selesai:** template kosong tidak menghasilkan rumah contoh; file yang diisi sesuai petunjuk lolos parser. File CPCL lama tetap didukung. Daftar wajib/opsional cocok dengan schema backend.

### W-05. Ringkasan kelengkapan dataset

Tambahkan bagian pada detail validasi atau hasil dataset, bukan dashboard analitik baru.

Isi awal:

- Jumlah rumah, wilayah, tahun, dan penanda data contoh.
- Jumlah/persentase nilai kosong per fitur opsional.
- Distribusi kategori dinas setelah perhitungan selesai.
- Distribusi nilai kategori teks untuk menemukan variasi penulisan yang perlu ditinjau.
- Peringatan tahun bantuan yang lebih baru daripada tahun penilaian, serta luas per penghuni yang tidak dapat dihitung karena salah satu input kosong.

Hitung ringkasan dari seluruh rumah dalam dataset melalui backend, bukan hanya halaman tabel yang sedang dibuka. Endpoint usulan: `GET /api/v1/datasets/{id}/quality`, khusus Petugas mengikuti akses detail dataset sekarang.

Sebut hasilnya “Kelengkapan data”. Jangan memberi label “Siap ML” berdasarkan persentase arbitrer. Fitur yang belum diwajibkan model tetap opsional untuk skor dinas. Koreksi data sumber dilakukan lewat unggahan revisi sesuai alur saat ini; fitur mengedit input rumah langsung di web belum diperlukan.

**Kriteria selesai:** jumlah kosong/terisi sesuai data tersimpan; null dibedakan dari nol; rumah di luar halaman pertama ikut dihitung. Tidak ada imputasi atau normalisasi tersembunyi yang mengubah data sumber.

### W-06. Ekspor data penelitian anonim

Tambahkan ekspor internal khusus Petugas, misalnya `GET /api/v1/datasets/{id}/export`, hanya untuk dataset selesai pada versi awal. Gunakan XLSX dengan lembar `rumah`, `kamus_data`, dan `metadata` agar dapat dibaca di notebook dan diperiksa petugas. Data besar mengikuti batas unggahan sekarang dan pengujian penggunaan memori.

Kolom utama: ID dataset, UUID rumah, wilayah, tahun penilaian, fitur anonim, skor/kategori dinas, serta koreksi dalam kolom terpisah. Null tetap kosong; kode kategori serta versi ekspor didokumentasikan. Jika format CSV ditambahkan kemudian, tetapkan penanganan formula spreadsheet untuk seluruh teks yang berasal dari pengguna.

Metadata memuat ID sumber, waktu ekspor, jumlah baris, penanda dummy, versi schema ekspor, dan konfigurasi penilaian yang tersimpan. Ekspor fitur penelitian dan label diberi peran yang jelas dalam kamus data. Catatan bebas petugas dan identitas akun tidak disertakan secara default; koreksi belum dianggap label tervalidasi.

Ekspor tidak memasukkan file asli, nama, NIK, alamat, atau data sesi. Fitur anonim dan wilayah tetap merupakan data internal penelitian, tidak otomatis aman untuk dibagikan ke publik. Endpoint memeriksa role di server; Admin tidak otomatis mendapat akses rumah karena role saat ini memang dipisahkan.

**Kriteria selesai:** ekspor mencakup seluruh dataset dan dapat dicocokkan dengan jumlah rumah, bukan hanya halaman pertama. Nilai dan kategori sama dengan API. Akun tanpa akses ditolak, ekspor tidak memakai endpoint publik, dan fitur dummy dapat dikenali.

### W-07. Status peninjauan dan riwayat koreksi

Ketiadaan koreksi tidak membuktikan rumah belum diperiksa: petugas bisa setuju dengan hasil awal. Tambahkan status `BELUM_DITINJAU`/`SUDAH_DITINJAU` yang terpisah dari ada/tidaknya koreksi, disertai petugas dan waktu tinjau.

Pertahankan `Koreksi` sebagai nilai terbaru dan tambahkan tabel riwayat perubahan jika kebutuhan ini dikerjakan. Simpan nilai sebelum/sesudah, ID rumah, pelaku, dan waktu secara transaksional. Menandai sudah ditinjau tidak otomatis mengesahkan koreksi sebagai label pelatihan. Jika input dataset direvisi lewat unggahan baru, status tinjau tidak otomatis diwariskan tanpa pemeriksaan.

**Kriteria selesai:** rumah tanpa perubahan kategori tetap bisa ditandai ditinjau; revisi koreksi dapat dilacak; skor dinas asli tidak berubah. Tidak ada pelatihan otomatis dari koreksi.

### W-08. Kelompok dataset lintas desa

Kerjakan hanya setelah cakupan ranking penelitian disepakati. Jika penelitian hanya mengevaluasi per desa, fitur ini dapat ditunda. Jika sampel 10 desa perlu ditinjau bersama, sumber file tetap satu desa dan ditambahkan entitas `KelompokPenilaian` dengan relasi ke dataset yang dipilih.

Kelompok mencatat nama, tahun, cakupan desa, anggota, dan versi keanggotaan/snapshot ketika diproses atau diekspor. Pilih satu revisi sumber per desa/periode yang dimaksud dan jangan menggabungkan dummy dengan data nyata. Sebelum mengunci kelompok, periksa konflik UUID antarfile. Checksum yang sama hanya peringatan unggahan berulang; UUID yang dibuat ulang tidak menyelesaikan duplikasi lintas dataset.

Tampilkan jumlah rumah dan desa dalam cakupan. Jangan menyebutnya ranking seluruh kabupaten jika sumbernya hanya sampel penelitian. Urutan bersama harus dihitung ulang dari seluruh anggota, bukan menyambung nomor urut lokal tiap desa. Untuk hasil ML, anggota harus menggunakan model dan transformasi fitur yang sama.

**Kriteria selesai:** kelompok dapat mereproduksi daftar sumber yang sama; perubahan keanggotaan tidak mengubah hasil historis; rumah tidak terhitung dua kali karena revisi unggahan yang sama.

## 4. Keputusan penelitian sebelum kontrak model dibuat

PRD menyebut skor/kategori dinas sebagai label dan schema menyebut fitur nonfisik sebagai rezim utama model. Hal berikut perlu disepakati dengan pembimbing dan dinas sebelum implementasi prediksi:

| Keputusan | Yang perlu ditulis | Dampak terhadap aplikasi |
| --- | --- | --- |
| Target model | Prediksi kategori, skor kerusakan, atau relevansi untuk ranking | Menentukan arti hasil, metrik, dan penjelasan SHAP |
| Kelompok fitur | Nonfisik utama; penggunaan fitur fisik sebagai pembanding bila sesuai metode | Menentukan kontrak input dan batas interpretasi |
| Cakupan urutan | Per desa, gabungan sampel, atau periode tertentu | Menentukan entitas kelompok dan penyimpanan rank |
| Pembentukan ranking | Bagaimana keluaran model diubah menjadi skor/urutan dan penanganan seri | Menghindari ranking hanya dari nama kategori |
| Sumber label | Rumus dinas, penilaian ahli, atau koreksi yang sudah disahkan | Menentukan versi label dan prosedur evaluasi |
| Evaluasi | Macro-F1/QWK untuk keluaran kategorikal; relevansi dan kelompok untuk NDCG@K jika digunakan | Menentukan bukti model layak ditampilkan |
| Unit pemisahan data | Rumah yang sama, desa, atau periode sesuai pertanyaan penelitian | Mencegah data rumah/revisi yang sama masuk latih dan uji |

Keluaran model yang dilatih terhadap kategori kerusakan harus diberi nama yang menjelaskan target tersebut. Jika diurutkan, nyatakan bahwa itu urutan berdasarkan prediksi kerusakan, sampai ada dasar yang disepakati untuk istilah prioritas penanganan.

Label/skor dinas dan turunannya tidak dimasukkan kembali sebagai fitur untuk memprediksi target yang sama. Menggunakan komponen fisik pembentuk rumus sebagai fitur perlu dijelaskan sebagai eksperimen mempelajari aturan deterministik; hasilnya tidak membuktikan model memperbaiki keputusan dinas. Penggunaan fitur nonfisik memerlukan evaluasi tersendiri dan tidak membuktikan hubungan sebab-akibat.

Imputasi, encoding, pemilihan fitur, dan penyetelan model dipelajari pada data latih sesuai pembagian evaluasi. ID, UUID, dan penanda dummy dipakai untuk pelacakan, bukan fitur prediksi. Putuskan penggunaan wilayah dan riwayat bantuan menurut tujuan serta ketersediaan pada waktu prediksi; jangan memasukkan informasi yang baru diketahui setelah keputusan yang hendak diprediksi.

Dua baris contoh cukup untuk memeriksa alur perangkat lunak, belum cukup menjadi bukti kinerja model. Jumlah data memadai dan ambang keberhasilan ditentukan dari rancangan evaluasi serta distribusi kelas, bukan dari kelulusan validasi Excel.

## 5. Persiapan teknis menjelang integrasi ML

### 5.1. Pisahkan sumber dari riwayat pemrosesan

Saat ini satu `Dataset.status` mewakili penilaian dinas dan dataset selesai tidak boleh diproses ulang. Pertahankan perilaku itu untuk Tahap 1. Sebelum model versi pertama dihubungkan, tambahkan riwayat seperti berikut; nama final mengikuti konvensi project:

| Entitas usulan | Isi minimum |
| --- | --- |
| `Pemrosesan` | Jenis DINAS/MODEL, status pekerjaan, sumber dataset atau kelompok, versi schema fitur, versi aturan/model, waktu, percobaan dan identitas lease |
| `HasilPrediksi` | Pemrosesan dan rumah, keluaran model, kategori jika relevan, rank dalam cakupan proses, SHAP lokal |
| Metadata model | ID versi, checksum artefak, target, fitur/transformasi, versi label, referensi evaluasi, konfigurasi SHAP |

Hubungan sumber harus tidak ambigu: satu proses memilih dataset atau snapshot kelompok. Terapkan constraint hasil unik per pasangan pemrosesan–rumah dan validasi setiap rumah termasuk cakupan sumber. Hasil dinas, model, dan koreksi tidak saling menimpa.

Versi model awal dapat dikelola sebagai manifest konfigurasi yang disertakan saat deployment. Tidak perlu langsung membuat layar unggah model atau registry model lengkap. Perubahan versi menghasilkan pemrosesan baru. Kolom model yang sudah ada dapat menjadi kompatibilitas sementara, tetapi sumber hasil historis harus jelas dan tidak ditulis oleh dua jalur berbeda.

Untuk data lama, catat pemrosesan dinas berdasarkan metadata yang memang tersedia, tanpa mengarang versi model atau waktu. Migrasi bersifat menambah; hindari reset database dan jangan mengubah referensi publikasi lama.

### 5.2. Tetapkan kontrak Python sebelum menghubungkan worker

Latih dan evaluasi di notebook/script terpisah. Layanan Python internal memuat model serta transformasi yang sudah disimpan, lalu menerima permintaan inferensi dari worker. Browser tidak menghubungi Python langsung.

Permintaan minimum memuat ID pemrosesan, versi model, versi schema fitur, daftar ID rumah, dan fitur yang disepakati. Respons mengembalikan identitas yang sama, prediksi, serta penjelasan. Worker memeriksa kesesuaian versi, jumlah/keunikan ID, angka finite, bentuk keluaran, dan cakupan sebelum menyimpan hasil.

Kontrak harus membedakan fitur wajib yang hilang, nilai opsional yang ditangani pipeline, kategori baru, layanan tidak tersedia, dan galat internal. Penanganan nilai kosong berasal dari pipeline tersimpan, bukan aturan baru di frontend. Jangan memakai prediksi dummy sebagai pengganti kegagalan produksi.

### 5.3. Sesuaikan worker untuk pekerjaan lebih lama

Perhitungan Python dan SHAP dilakukan di luar transaksi database. Tulis hasil dalam batch atau staging bila diperlukan, lalu tandai pemrosesan selesai hanya setelah hasil lengkap dan tervalidasi. Hasil parsial tidak boleh muncul sebagai hasil lengkap.

Tambahkan heartbeat berkala, timeout, retry terbatas untuk kegagalan sementara, dan pemeriksaan lease sebelum setiap penulisan/aktivasi hasil. Heartbeat di dalam transaksi panjang belum tentu terlihat oleh pengawas sampai commit; rancang heartbeat yang benar-benar terlihat dan tidak memperpanjang proses yang sudah kehilangan lease. Jangan sekadar menaikkan timeout transaksi sekarang untuk menampung seluruh waktu ML.

Status penilaian dinas dan status model dibedakan. Jika dinas selesai tetapi layanan model gagal, hasil dinas tetap dapat dibaca dengan penjelasan bahwa prediksi model belum tersedia. Retry model tidak menghapus skor dinas, koreksi, atau hasil versi sebelumnya.

**Kriteria integrasi:** layanan Python dihentikan lalu dipulihkan; proses dapat dicoba ulang tanpa hasil ganda. Respons dengan ID/versi salah ditolak. Hasil versi lama tetap dapat dibaca setelah versi baru diproses.

## 6. Tampilan setelah model siap

Tabel rumah menyediakan pilihan hasil dinas atau hasil model yang jelas sumber dan versinya. Filter kategori mengikuti sumber hasil yang dipilih. Urutan default model baru diaktifkan setelah metode ranking dan evaluasi disepakati. Panel detail menampilkan prediksi dan penjelasan dari pemrosesan yang sama dengan tabel.

SHAP lokal perlu menyimpan nama fitur, nilai input, kontribusi numerik, nilai dasar, keluaran yang dijelaskan, dan satuannya. Untuk klasifikasi, sebutkan kelas yang dijelaskan; jangan memperlakukan SHAP kelas tertentu sebagai penjelasan ranking keseluruhan tanpa definisi. Kontribusi positif/negatif tidak otomatis berarti layak/tidak layak bantuan atau persentase.

SHAP global dihitung pada cakupan dataset/kelompok dan versi model tertentu. Jika memakai rerata absolut kontribusi, tampilkan sebagai besarnya kontribusi, bukan arah atau sebab. Tampilkan jumlah rumah, cakupan, dan versi model. Hasil ini tetap internal.

Rancangan API perlu menambahkan hasil pemrosesan, pemilihan versi/cakupan, dan penjelasan global. `skorPrioritas` sudah ada di schema tetapi belum dikirim oleh mapper rumah saat ini; `versiModel` dan `shapGlobal` juga belum masuk `datasetSelect`. Panel SHAP saat ini masih placeholder tetap. Menambahkan nilai database saja belum cukup untuk menyelesaikan integrasi.

Pengujian pemahaman SHAP mengikuti instrumen penelitian: gunakan tugas dan pertanyaan yang disetujui pembimbing, catat versi model serta tampilan yang diuji. Pengumpulan hasil dapat memakai instrumen terpisah; formulir penelitian di web baru ditambahkan jika memang diperlukan.

## 7. Urutan implementasi yang disarankan

### Paket A: menyelesaikan alur operasional sekarang

Kerjakan W-01 dan W-02, lalu perbarui dokumentasi menjalankan proyek. Uji unggah, validasi, antre, worker berhenti/hidup, hasil, dan retry. Selesai ketika petugas dapat membedakan antrean yang belum dikerjakan dari kegagalan tanpa harus membuka terminal.

### Paket B: melengkapi peninjauan dan data penelitian

Kerjakan W-03 sampai W-06. Gunakan data contoh terpisah untuk menguji field kosong dan ekspor, lalu evaluasi kelengkapan data dinas yang diizinkan. W-07 menyusul jika status peninjauan dibutuhkan. Selesai ketika petugas dapat memeriksa komponen skor dan peneliti dapat mereproduksi data ekspor beserta versinya.

### Paket C: menetapkan metode dan cakupan

Lengkapi keputusan pada bagian 4 serta kamus fitur/label. Kerjakan W-08 hanya jika ranking atau ekspor gabungan desa diperlukan. Bekukan snapshot data untuk eksperimen agar perubahan unggahan berikutnya tidak mengubah sampel secara diam-diam.

### Paket D: menghubungkan model yang telah dievaluasi

Tambahkan riwayat pemrosesan dan manifest model, tetapkan kontrak Python, perkuat worker, lalu hubungkan hasil ML/SHAP ke API dan UI. Jalankan uji kegagalan serta reproduksi hasil. Setelah itu lakukan evaluasi pemahaman petugas sesuai metode penelitian.

## 8. Pemeriksaan dan perlengkapan

| Keperluan | Yang disiapkan |
| --- | --- |
| Pengembangan sebelum ML | Web, database, worker; konfigurasi lokal tetap di `.env` tanpa dicantumkan dalam ekspor/dokumen |
| Operasional server | Pengelola proses sesuai OS, log, backup database, dan pemeriksaan pemulihan backup di lingkungan terpisah |
| Pengumpulan data | Template sesuai parser, kamus kategori dari dinas, UUID stabil bila tersedia, daftar cakupan desa/periode |
| Penelitian | Snapshot/manifest ekspor, definisi label dan fitur, pembagian evaluasi, notebook dan dependensi yang dapat direproduksi |
| Integrasi model | Artefak model dan pipeline, checksum/versi, kontrak request/response, timeout/retry, contoh uji sintetis terpisah |

Jalankan lint, typecheck, tes yang relevan, dan pemeriksaan runtime untuk perubahan aplikasi. Uji integrasi database menggunakan lingkungan terpisah dan data sintetis; keberhasilan tes unit bukan bukti worker produksi aktif atau model akurat. Uji ekspor mencakup kebocoran field di luar daftar yang diizinkan dan kesesuaian jumlah seluruh baris.

## 9. Pekerjaan yang dapat ditunda

Belum perlu menambah pelatihan otomatis dari unggahan, pemilihan model oleh petugas, layar eksperimen lengkap, edit massal data sumber, notifikasi WhatsApp/email, peta rumah, aplikasi survei, atau formulir pengaduan. Fitur tersebut menambah alur tanpa menyelesaikan hambatan penilaian dan pengumpulan data saat ini.

Halaman publik tetap menampilkan statistik resmi yang disetujui. Ranking, fitur rumah, koreksi, dan SHAP tidak masuk publikasi. Perluasan internal dalam dokumen ini tidak mengubah alur persetujuan publik yang sudah ada.
