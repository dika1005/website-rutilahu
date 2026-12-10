# Bedah Rumah Kabupaten Kuningan

Antarmuka publik dan dashboard internal untuk sistem pemeringkatan prioritas bedah rumah Disperkimtan Kabupaten Kuningan.

## Menjalankan proyek

Gunakan Bun 1.4 atau yang lebih baru.

```bash
bun install
cp .env.example .env
bun run db:generate
bun run db:migrate
bun run dev
```

Buka `http://localhost:3000`. Untuk memproses antrean dataset di lingkungan lokal, jalankan worker pada terminal lain:

```bash
bun run worker
```

## Perintah penting

```bash
bun run lint
bun run typecheck
bun test
bun run test:integration
bun run build
```

`test:integration` menggunakan database lokal dan membersihkan akun, dataset, statistik, serta publikasi sintetis setelah selesai. Kredensial admin baru dibuat hanya jika `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` diisi, melalui `bun run admin:create`.

## Struktur client

- `app/` hanya berisi route dan layout; `page.tsx` adalah komposisi tipis.
- `components/ui/` berisi primitive shadcn.
- `components/shared/` berisi pola lintas fitur seperti heading, state data, metrik, badge kategori, form field, dan paginasi.
- `components/features/` berisi tampilan publik, autentikasi, upload, rumah, pengguna, dan publikasi.
- `services/` berisi request per fitur.
- `hooks/api/` berisi query dan mutasi TanStack Query.
- `types/` berisi kontrak API client.
- `lib/api/` berisi client HTTP, endpoint, sesi, dan error.

Detail penggunaan lapisan API ada di [docs/Arsitektur Client API.md](docs/Arsitektur%20Client%20API.md).
