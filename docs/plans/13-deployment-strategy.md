# 13 — Deployment, Infrastructure & Operations (Phase 12)

## 1. Topologi Container & Layanan

```text
Internet (:80/:443)
       │
       ▼
┌──────────────────────┐
│  proxy (Caddy 2)     │  Auto-TLS Let's Encrypt, security headers, gzip/zstd
│  - /api/v1/*         ├──► api (Bun + Elysia :3000) ──► mysql (MySQL 8.4 :3306)
│  - /uploads/*        ├──► static read /app/uploads (atau via api/shared volume)
│  - /*                └──► web (Astro SSR :4321)
└──────────────────────┘
```

- **Pilihan Reverse Proxy:** **Caddy 2** direkomendasikan untuk VPS single-node (`[ASSUMPTION-05]`) karena konfigurasi ringkas, automatic HTTPS/TLS renewal tanpa cron Certbot manual, serta dukungan compression & header keamanan bawaan. (Alternatif: Nginx + Certbot apabila VPS sudah menjalankan Nginx host).

---

## 2. Multi-Stage Dockerfiles

### 2.1 `docker/api.Dockerfile` (Bun + Elysia + `sharp`)
- **Stage 1 (`deps`):** `oven/bun:1-debian` (memakai Debian slim dibanding Alpine agar library `vips` untuk `sharp` berjalan stabil tanpa masalah musl), salin `package.json`, `bun.lock`, `apps/api/package.json`, `packages/shared/package.json` → `bun install --frozen-lockfile`.
- **Stage 2 (`runner`):** `oven/bun:1-debian` bersih, jalankan sebagai **non-root user** (`bun` / UID `1000`), salin `node_modules` produksi + source `apps/api` & `packages/shared` (atau bundle terkompilasi), buat direktori `/app/uploads` dengan kepemilikan user non-root, ekspos port `3000`.
- **Healthcheck:** `HEALTHCHECK CMD bun -e "fetch('http://127.0.0.1:3000/api/v1/ready').then(r => process.exit(r.ok ? 0 : 1))"`

### 2.2 `docker/web.Dockerfile` (Astro SSR)
- **Stage 1 (`deps` & `build`):** `oven/bun:1-debian`, install dependencies → jalankan `bun run --filter @chikopi/web build` menghasilkan `apps/web/dist/server/entry.mjs`.
- **Stage 2 (`runner`):** `oven/bun:1-debian` bersih, jalankan sebagai non-root user, salin `dist/` dan dependency runtime minimal, ekspos port `4321`.
- **Healthcheck:** `HEALTHCHECK CMD bun -e "fetch('http://127.0.0.1:4321/').then(r => process.exit(r.ok ? 0 : 1))"` (atau endpoint ringan `/healthz` di Astro).

---

## 3. Docker Compose: Development vs Production

### 3.1 `compose.dev.yml` (Local Development)
- Layanan:
  - `mysql`: `mysql:8.4` dengan port `3306` ter-expose ke host, volume `chikopi_mysql_dev`, healthcheck `mysqladmin ping`.
  - `api` (opsional dijalankan di Compose atau langsung `bun --hot` di host agar debug cepat).
  - `web` (opsional dijalankan di Compose atau `bun run dev` di host).
- Mempermudah developer baru menjalankan database lokal identik produksi dengan satu perintah `docker compose -f compose.dev.yml up -d mysql`.

### 3.2 `compose.prod.yml` (Production VPS)
- Layanan dalam satu internal bridge network (`chikopi_net`), tanpa mengekspos port MySQL (`3306`) ke publik:
  - `mysql`: `mysql:8.4`, volume persisten `mysql_data:/var/lib/mysql`, `restart: unless-stopped`.
  - `api`: bergantung pada `mysql` (`condition: service_healthy`), mount volume `uploads_data:/app/uploads`, `restart: unless-stopped`.
  - `web`: bergantung pada `api` (`condition: service_healthy`), `restart: unless-stopped`.
  - `proxy`: `caddy:2-alpine`, port `80:80` & `443:443`, mount `Caddyfile`, `caddy_data`, `caddy_config`, dan volume `uploads_data:/srv/uploads:ro` agar Caddy dapat menyajikan `/uploads/*` secara statis super cepat tanpa membebani proses Bun!

---

## 4. Template Environment Variables (`.env.example`)

```dotenv
# === Environment ===
NODE_ENV=production
TZ=Asia/Jakarta

# === Domain & Origin ===
APP_DOMAIN=chikopi.id
APP_ORIGIN=https://chikopi.id
CORS_ORIGINS=https://chikopi.id

# === Database (MySQL 8.4) ===
MYSQL_ROOT_PASSWORD=CHANGE_ME_STRONG_ROOT_PASSWORD
MYSQL_DATABASE=chikopi
MYSQL_USER=chikopi_app
MYSQL_PASSWORD=CHANGE_ME_STRONG_APP_PASSWORD
DATABASE_URL=mysql://chikopi_app:CHANGE_ME_STRONG_APP_PASSWORD@mysql:3306/chikopi

# === API & Security ===
API_PORT=3000
API_INTERNAL_URL=http://api:3000
SESSION_SECRET=CHANGE_ME_AT_LEAST_32_RANDOM_CHARS_HEX
UPLOAD_DIR=/app/uploads
MAX_UPLOAD_MB=5
LOG_LEVEL=info

# === Initial Owner Bootstrap (hanya dipakai saat tabel admin_users kosong) ===
SEED_OWNER_NAME=Owner ChiKopi
SEED_OWNER_EMAIL=owner@chikopi.id
SEED_OWNER_PASSWORD=CHANGE_ME_INITIAL_OWNER_PASSWORD
SEED_DEMO_DATA=false
```

---

## 5. Migrasi DB Saat Release, Graceful Shutdown, & Backup

### 5.1 Migrasi Database Saat Release
- Sebelum container `api` baru mulai melayani traffic (atau melalui langkah one-off release container `docker compose run --rm api bun run db:migrate`), jalankan `drizzle-kit migrate` secara atomik.
- **Jangan** menjalankan auto-destructive schema push; apabila migrasi gagal, proses deploy berhenti dan container lama tetap berjalan.

### 5.2 Graceful Shutdown
- Baik `apps/api` maupun `apps/web` menangkap sinyal `SIGTERM` dan `SIGINT`:
  1. Berhenti menerima koneksi HTTP baru (healthcheck `/ready` langsung mengembalikan `503`).
  2. Menunggu request aktif selesai (grace period maks `10 detik`).
  3. Menutup pool koneksi `mysql2` dengan bersih (`pool.end()`) sebelum `process.exit(0)`.

### 5.3 Strategi Backup & Restore
- **Database Backup (Harian via Cron Host / Backup Script):**
  - Jalankan `docker compose exec -T mysql mysqldump --single-transaction --routines --triggers -u... -p... chikopi | gzip > /var/backups/chikopi/db-YYYYMMDD.sql.gz`.
  - Retensi lokal: 7 hari harian + 4 minggu mingguan, serta sinkronisasi terenkripsi ke penyimpanan off-site (`[OPEN QUESTION-08]`).
- **Uploads Backup:**
  - Sinkronisasi inkremental volume `uploads_data` (`rsync` / `rclone`) ke lokasi backup yang sama.
- **Uji Restore Berkala:** Minimal sebulan sekali menguji restore dump ke database sementara guna memastikan backup tidak korup.

---

## 6. CI Pipeline (GitHub Actions) & Monitoring Dasar

### 6.1 GitHub Actions CI (`.github/workflows/ci.yml`)
Berjalan pada setiap `pull_request` ke `main` dan `push` ke `main`:
1. Checkout & setup Bun.
2. `bun install --frozen-lockfile`.
3. `bun run lint` (`biome check`).
4. `bun run typecheck` (`tsc` + `astro check`).
5. Jalankan service `mysql:8.4` di GitHub Actions → `bun run db:migrate` → `bun test` (unit + integration).
6. Build `apps/web` & verifikasi `docker build` image `api` & `web`.
7. (Pada PR besar / nightly / M7): Jalankan Playwright E2E + `@axe-core/playwright`.

### 6.2 Logging & Monitoring Dasar
- **Logging:** `pino` JSON logs ke `stdout`/`stderr` (dikelola driver rotasi log Docker `json-file` `max-size: 10m`, `max-file: 5` agar disk VPS tidak penuh).
- **Monitoring Minimum Efektif:**
  - Uptime probe eksternal gratis/ringan (Uptime Kuma / Better Stack) memeriksa `https://chikopi.id/` dan `https://chikopi.id/api/v1/ready` setiap 1–5 menit dengan alert Telegram/Email jika down.
  - Pantau penggunaan disk VPS (khususnya volume `mysql_data` & `uploads_data`).
