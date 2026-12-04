# 10 — Security & Authentication Planning (Phase 09)

## 1. Threat Model Singkat (Public vs Admin)

| Permukaan | Aset yang Dilindungi | Ancaman Utama | Kontrol Utama |
|---|---|---|---|
| **Public Website & Public API** | Ketersediaan layanan, integritas data pesanan, privasi data pemesan | Spam/bot pre-order, *price tampering* dari payload client, XSS pada input catatan pelanggan, scraping berlebihan | Rate limiting IP, kalkulasi harga server-side, sanitasi/escaping output HTML otomatis Astro, validasi Zod ketat |
| **Admin Dashboard & Admin API** | Akun staf/pemilik, katalog & harga, data pribadi pelanggan di orders, sistem file server | Brute-force login, session hijacking, privilege escalation antar-role, CSRF, malicious file upload (SVG XSS / polyglot PHP/script), path traversal | Argon2id (`Bun.password`), opaque `HttpOnly` session di DB, RBAC middleware di setiap route, magic-byte check + `sharp` re-encoding, audit log |

---

## 2. Autentikasi & Manajemen Sesi Admin (`[DECISION-05]`)

1. **Password Hashing:**
   - Menggunakan **`Bun.password.hash(password, { algorithm: "argon2id" })`** dan verifikasi via `Bun.password.verify`.
   - Kebijakan password minimal: panjang `10`–`128` karakter (mengutamakan *passphrase* yang kuat, tanpa aturan simbol aneh yang mempersulit user, namun menolak password umum/lemah dasar).
2. **Opaque Session Token + Server-Side Store (`admin_sessions`):**
   - Saat login berhasil, server menghasilkan 32 byte acak kriptografis (`crypto.getRandomValues`), mengirim token mentah di cookie `chikopi_session`, dan hanya menyimpan **SHA-256 hash** token tersebut di `admin_sessions.token_hash` (sehingga kebocoran read-only DB sekalipun tidak langsung membocorkan token sesi aktif).
   - Atribut Cookie:
     - `HttpOnly`: `true` (tidak bisa dibaca JavaScript `document.cookie`)
     - `SameSite`: `Lax` (melindungi dari CSRF lintas situs pada mutasi POST/PUT/PATCH/DELETE, namun tetap lancar saat membuka link langsung ke `/admin`)
     - `Secure`: `true` saat `NODE_ENV=production` (wajib HTTPS di produksi; `false` hanya di `localhost` dev)
     - `Path`: `/`
   - Masa berlaku sesi: **24 jam** (`expires_at`), dengan perpanjangan *sliding* terbatas (maksimal 7 hari sejak dibuat, atau login ulang jika password/role diubah).
   - **Instant Revocation:** Logout, penonaktifan akun (`is_active = false`), perubahan role, atau penggantian password otomatis menghapus baris di `admin_sessions`.

---

## 3. Otorisasi (RBAC) & Proteksi Endpoint

- Setiap endpoint `/api/v1/admin/*` (kecuali `/auth/login`) melewati `authMiddleware` lalu `requireRole([...])`.
- Astro middleware (`apps/web/src/middleware.ts`) melakukan pengecekan awal pada setiap request `/admin/*` (kecuali `/admin/login`) dengan meneruskan cookie ke `/api/v1/admin/auth/me` sebelum merender halaman.
- **Anti-Lockout Guard:** Sistem menolak permintaan menonaktifkan akun atau menurunkan role apabila akun tersebut adalah satu-satunya `owner` yang masih aktif (`409 Conflict`).

---

## 4. Proteksi Input, SQL Injection, XSS, & CSRF

1. **SQL Injection:** Seluruh query database menggunakan **Drizzle ORM** parameterized queries / query builder. Penggunaan `sql.raw()` dengan input pengguna **dilarang keras**.
2. **XSS (Cross-Site Scripting):**
   - Astro secara default melakukan HTML-escaping untuk ekspresi `{variable}`. Penggunaan `set:html` dihindari; blok konten (`content_blocks`) memakai field teks terstruktur (bukan raw HTML dari WYSIWYG bebas).
   - Seluruh input teks (`customerNotes`, `description`, `altText`) di-trim dan dibatasi panjangnya oleh Zod; URL eksternal (`google_maps_url`, `instagram_url`, `canonical_url`) divalidasi hanya mengizinkan skema `https://` atau `http://` (menolak `javascript:` atau `data:`).
3. **CSRF (Cross-Site Request Forgery):**
   - Kombinasi cookie `SameSite=Lax` + **verifikasi header `Origin` / `Referer`** pada middleware Elysia untuk setiap request mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) yang membawa cookie sesi admin: hanya mengizinkan origin yang cocok dengan `APP_ORIGIN` (`https://chikopi.id`).
4. **Security Headers (Reverse Proxy & Astro Middleware):**
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY` (atau `SAMEORIGIN` bila perlu, default `DENY`)
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Content-Security-Policy`: dikonfigurasi terukur (`default-src 'self'`, `img-src 'self' data:`, `script-src 'self' 'unsafe-inline'` atau nonce bila diperlukan Astro island, tanpa `unsafe-eval`).
   - Khusus `/admin/*`: `X-Robots-Tag: noindex, nofollow` dan `Cache-Control: no-store`.

---

## 5. Rate Limiting & CORS

- **Rate Limiting (per IP, menggunakan header proxy terpercaya `X-Forwarded-For` hanya jika di belakang reverse proxy yang dikonfigurasi):**
  - `POST /api/v1/admin/auth/login`: maks `10` percobaan per `15 menit` per IP (+ kunci sementara per email target bila gagal berulang).
  - `POST /api/v1/public/orders`: maks `10` pesanan per `15 menit` per IP.
  - `POST /api/v1/public/orders/preview`: maks `60` request per `5 menit` per IP.
  - Endpoint publik `GET` umum: batas wajar anti-flooding (mis. `300` req/menit per IP).
- **CORS:**
  - Di produksi (`NODE_ENV=production`), Astro dan Elysia berada di bawah **origin yang sama** lewat reverse proxy, sehingga CORS lintas origin dinonaktifkan/dibatasi ketat hanya ke `APP_ORIGIN`. Di pengembangan lokal (`localhost:4321` ↔ `localhost:3000`), daftar origin whitelist eksplisit di `.env` (`CORS_ORIGINS=http://localhost:4321`).

---

## 6. Keamanan File Upload (`/api/v1/admin/uploads`)

1. **Whitelist Ketat (Tanpa SVG!):** Hanya menerima `image/jpeg`, `image/png`, dan `image/webp`. **SVG dilarang** di upload user/admin karena dapat menyisipkan skrip XSS.
2. **Batas Ukuran:** Maksimal `5 MB` per file di level Elysia body parser & reverse proxy (`client_max_body_size` / `request_body max_size`).
3. **Magic Bytes Inspection:** Memeriksa signature byte awal file, tidak mempercayai `Content-Type` header atau ekstensi nama file dari client.
4. **Re-Encoding via `sharp`:** Seluruh file didekode ulang oleh `sharp` dan disimpan sebagai `.webp` baru. Proses ini otomatis membuang metadata EXIF (termasuk lokasi GPS foto ponsel) dan menetralisir *polyglot payload* tersembunyi.
5. **Anti Path Traversal:** Parameter `folder` divalidasi terhadap enum ketat (`products`, `promotions`, `gallery`, `content`, `seo`). Nama file hasil **selalu** dihasilkan server (`<uuid>.webp`), tidak pernah memakai nama file asli dari client.

---

## 7. Manajemen Secrets, Audit Logging, & Backup/Recovery

- **Secrets Management:**
  - `.env` tidak pernah di-commit ke Git (wajib masuk `.gitignore`); hanya `.env.example` dengan nilai placeholder yang masuk repo.
  - Wajib memiliki `SESSION_SECRET` (minimal 32 karakter acak), `DATABASE_URL` dengan password kuat, dan kredensial bootstrap awal.
- **Audit Logging (`activity_logs`):**
  - Mencatat: login berhasil/gagal (tanpa menyimpan password!), logout, pembuatan/edit/hapus menu, perubahan harga/ketersediaan, perubahan status pesanan, perubahan settings/SEO, serta manajemen akun user.
  - Logger aplikasi (`pino`) menyensor (*redact*) field `password`, `currentPassword`, `newPassword`, `token`, `cookie`, dan `authorization`.
- **Backup & Recovery:**
  - Backup harian otomatis MySQL (`mysqldump --single-transaction --routines --triggers`) + arsip `/app/uploads` terenkripsi ke penyimpanan eksternal (`[OPEN QUESTION-08]`), beserta prosedur uji restore berkala yang dirinci pada [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md).
