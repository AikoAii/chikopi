# ChiKopi — Digital Café Platform

Platform digital untuk **ChiKopi** (Website Publik + Admin Dashboard) berbasis **Astro**, **Preact**, **Elysia**, **Bun**, **MySQL 8.4**, dan **Drizzle ORM**.

## Struktur Monorepo

- `apps/web` — Website publik & Admin Dashboard (Astro SSR + Preact + Tailwind CSS v4) di `http://localhost:4321`
- `apps/api` — Backend REST API (Elysia + Drizzle ORM + MySQL 8.4) di `http://localhost:3000`
- `packages/shared` — Schema validasi Zod, formatter IDR/WIB, konstanta status order
- `docs/plans/` & `docs/issues/` — Spesifikasi arsitektur, desain sistem, dan daftar tugas

---

## Setup Pengembangan Lokal

1. **Salin dan sesuaikan konfigurasi environment:**
   ```bash
   cp .env.example .env
   ```
   Pastikan variabel penting di `.env` sudah terisi:
   - `DATABASE_URL=mysql://chikopi_app:chikopi_dev_pass@127.0.0.1:3306/chikopi`
   - `SEED_OWNER_EMAIL=owner@chikopi.id`
   - `SEED_OWNER_PASSWORD=...` (**minimal 10 karakter**)

2. **Install dependensi:**
   ```bash
   bun install
   ```

3. **Jalankan database MySQL 8.4 lokal (Docker):**
   ```bash
   bun run db:up
   ```
   Tunggu hingga container `chikopi-mysql-dev` berstatus `healthy` (`docker compose -f compose.dev.yml ps`).

4. **Jalankan migrasi tabel & seed data awal:**
   ```bash
   bun --env-file=.env --filter '@chikopi/api' db:migrate
   bun --env-file=.env --filter '@chikopi/api' db:seed
   ```
   > **Catatan:** Flag `--env-file=.env` penting saat menjalankan perintah dari root monorepo agar workspace `apps/api` ikut membaca file `.env` di root.

5. **Jalankan server development (`apps/web` + `apps/api`):**
   ```bash
   bun --env-file=.env run dev
   ```
   - Website Publik: `http://localhost:4321/`
   - Admin Dashboard: `http://localhost:4321/admin/login`
   - API Healthcheck: `http://localhost:3000/api/v1/health`

---

## Akses Admin Dashboard

- **URL Login:** `http://localhost:4321/admin/login`
- **Email awal:** sesuai `SEED_OWNER_EMAIL` di `.env` (default contoh: `owner@chikopi.id`)
- **Kata sandi awal:** sesuai `SEED_OWNER_PASSWORD` di `.env`

> **Penting:** Skrip `db:seed` hanya membuat akun owner awal **jika tabel `admin_users` masih kosong**. Jika Anda mengubah `SEED_OWNER_EMAIL` atau `SEED_OWNER_PASSWORD` di `.env` *setelah* seed pertama, kredensial di database tidak otomatis berubah.

---

## Script Penting

| Perintah | Kegunaan |
|---|---|
| `bun --env-file=.env run dev` | Menjalankan `apps/web` (`4321`) dan `apps/api` (`3000`) |
| `bun run build` | Build produksi seluruh workspace |
| `bun run typecheck` | Typecheck Astro & TypeScript (`astro check && tsc --noEmit`) |
| `bun run lint` | Cek format & lint dengan Biome |
| `bun run format` | Rapikan format kode dengan Biome |
| `bun run test` | Menjalankan seluruh unit test (`apps/api`, `apps/web`, `packages/shared`) |
| `bun run db:up` / `db:down` | Menyalakan / mematikan MySQL dev container |
| `bun --env-file=.env --filter '@chikopi/api' db:migrate` | Menerapkan migrasi Drizzle ke MySQL |
| `bun --env-file=.env --filter '@chikopi/api' db:seed` | Mengisi pengaturan awal, owner, dan data demo (`SEED_DEMO_DATA=true`) |

---

## Troubleshooting (Jika Terjadi Error)

### 1. Error `Invalid API environment configuration: DATABASE_URL: Required`
- **Penyebab:** Perintah dijalankan tanpa memuat `.env` root ke workspace `apps/api` (misalnya `bun run dev` biasa tanpa `--env-file=.env`).
- **Solusi:** Jalankan dari root dengan flag `--env-file=.env`:
  ```bash
  bun --env-file=.env run dev
  ```

### 2. Error `Table 'chikopi.business_settings' doesn't exist`
- **Penyebab:** Database MySQL sudah nyala, tetapi migrasi tabel belum dijalankan.
- **Solusi:** Jalankan migrasi lalu seed:
  ```bash
  bun --env-file=.env --filter '@chikopi/api' db:migrate
  bun --env-file=.env --filter '@chikopi/api' db:seed
  ```

### 3. Gagal Login Admin (`Email atau kata sandi salah` / lupa password)
Periksa penyebab berikut secara berurutan:
1. **Belum di-seed atau password di `.env` < 10 karakter:**
   `db:seed` melewati pembuatan owner jika `SEED_OWNER_PASSWORD` kurang dari 10 karakter. Pastikan panjangnya minimal 10 karakter, lalu jalankan ulang `db:seed`.
2. **Mengubah `.env` setelah database sudah pernah di-seed:**
   Jika sudah bisa login dengan password lama, ganti langsung dari menu **Profil** (`/admin/profile`).
   Jika lupa password dan perlu reset lokal dari terminal, perbarui `password_hash` langsung dengan Argon2id (dari root proyek):
   ```bash
   bun --env-file=.env -e '
   import { eq } from "drizzle-orm";
   import { db, closeDatabasePool } from "./apps/api/src/config/database.ts";
   import { adminUsers } from "./apps/api/src/db/schema/index.ts";
   const email = process.env.SEED_OWNER_EMAIL;
   const pass = process.env.SEED_OWNER_PASSWORD;
   if (!email || !pass || pass.length < 10) throw new Error("Set SEED_OWNER_EMAIL & SEED_OWNER_PASSWORD (>= 10 char) di .env");
   const passwordHash = await Bun.password.hash(pass, { algorithm: "argon2id" });
   await db.update(adminUsers).set({ passwordHash, isActive: true }).where(eq(adminUsers.email, email));
   console.log("Password diperbarui untuk:", email);
   await closeDatabasePool();
   '
   ```
3. **Terkena Rate Limit login (HTTP `429`):**
   Terlalu banyak percobaan gagal berturut-turut. Tunggu beberapa menit atau restart server API lokal (`apps/api`).

### 4. Error `404` pada `POST /api/v1/admin/auth/login` atau Gagal Terhubung ke Server
- **Penyebab:** Server API (`apps/api` di port `3000`) belum menyala, atau request `/api/*` dari `localhost:4321` tidak ter-proxy ke port `3000`.
- **Solusi:**
  - Pastikan kedua service (`@chikopi/web` dan `@chikopi/api`) tampil berjalan pada output `bun --env-file=.env run dev`.
  - Cek [astro.config.mjs](apps/web/astro.config.mjs) bagian `vite.server.proxy` agar `/api` mengarah ke `http://localhost:3000`.

### 5. Error MySQL (`Access denied` / `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` / `ECONNREFUSED`)
- **ECONNREFUSED (`127.0.0.1:3306`):** Pastikan MySQL Docker berjalan dan sehat:
  ```bash
  bun run db:up
  docker compose -f compose.dev.yml ps
  ```
- **Access denied:** Cocokkan `MYSQL_USER`, `MYSQL_PASSWORD`, dan `DATABASE_URL` di `.env`. Jika container dibuat dengan kredensial lama dan ingin reset bersih database dev:
  ```bash
  docker compose -f compose.dev.yml down -v
  bun run db:up
  bun --env-file=.env --filter '@chikopi/api' db:migrate
  bun --env-file=.env --filter '@chikopi/api' db:seed
  ```
- **PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED:** Pastikan `allowPublicKeyRetrieval: true` aktif di [apps/api/src/config/database.ts](apps/api/src/config/database.ts).

### 6. Login Berhasil (`200 OK`) tetapi Langsung Kembali ke `/admin/login`
- **Penyebab:** Perbedaan hostname antara `APP_ORIGIN` / `CORS_ORIGINS` di `.env` dan URL di browser (misalnya membuka `http://127.0.0.1:4321` sementara `.env` memakai `http://localhost:4321`).
- **Solusi:** Selalu akses melalui URL yang sama persis dengan `APP_ORIGIN` di `.env` (`http://localhost:4321`).
