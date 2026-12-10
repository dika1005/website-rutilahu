# Arah antarmuka

Brief pengguna: dokumen dinas yang tenang, putih dan emas, tanpa ilustrasi, hero pemasaran, atau angka yang diklaim nyata.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1.

Newsreader memberi hierarki editorial pada judul dan angka publik. Manrope menjaga keterbacaan tabel dan formulir. Emas menandai tindakan utama dan navigasi aktif. Teks emas memakai gold-ink. Semua warna berada di app/globals.css dalam OKLCH.

Angka publik dipisahkan garis, bukan kartu dekoratif. Ruang kosong membedakan judul, metrik, dan grafik. Dashboard memakai sidebar untuk pekerjaan berulang dan Sheet pada ponsel. Transisi 150 ms hanya untuk respons kontrol dan panel; reduced motion menonaktifkannya.

page.tsx hanya mengimpor komponen fitur. components/ui berisi primitive shadcn, components/shared berisi pola lintas fitur, components/layout berisi kerangka, dan components/features berisi antarmuka domain. Data contoh hanya muncul setelah tindakan eksplisit dan diberi label.
