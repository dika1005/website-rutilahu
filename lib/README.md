# Struktur backend

`app/api/v1` mengikuti URL publik API. Setiap `route.ts` hanya menjadi adapter HTTP: membaca request, menjalankan validasi dan otorisasi, memanggil service domain, lalu mengembalikan response.

Kode lintas domain berada di `lib/core`. Akses database berada di `lib/db`. Kode bisnis dikelompokkan di `lib/modules`, sehingga schema, repository, service, dan mapper untuk satu fitur tetap berdekatan.

Seluruh route Tahap 1 sudah tersambung ke validasi, otorisasi, service, dan database. Jalankan `bun run worker` agar dataset yang mengantre diproses. Dokumentasi request dan template ada di `docs/API Tahap 1 - Penggunaan.md`. ML/SHAP belum diterapkan.

File helper lama di root `lib` dipertahankan sebagai re-export sementara agar import yang sudah ada tidak rusak. Kode baru gunakan `@/lib/core/*`, `@/lib/db/prisma`, dan `@/lib/modules/*`.
