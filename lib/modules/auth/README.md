# Auth module

`auth.schema.ts` memvalidasi login, `auth.repository.ts` membaca kredensial dan mengelola sesi, sedangkan `auth.service.ts` menjalankan login/logout. Login menyimpan Session dengan jti dan expiry JWT yang sama; token hanya dikembalikan setelah penyimpanan berhasil. Logout mencabut sesi tersebut. Helper requireUser memeriksa sesi dan akun terkini. Route masih stub 501 sampai tahap implementasi API.
