# 005 — Configure Local Docker Compose Development Environment

## 1. Title
`[M1] Configure Local Docker Compose (compose.dev.yml) with MySQL 8.4`

## 2. Milestone & Labels
- **Milestone:** `M1 — Project Scaffolding`
- **Labels:** `area:infrastructure`, `area:database`, `type:feature`, `priority:high`

## 3. Context
Developer dan AI coding agent membutuhkan lingkungan lokal yang konsisten dengan MySQL 8.4 (`utf8mb4`) serta kemampuan menjalankan `api` dan `web` secara cepat.

## 4. Objective
Menyediakan `compose.dev.yml` dan dokumentasi setup lokal di `README.md` agar database dan layanan dev dapat dijalankan dalam satu perintah.

## 5. Related Planning Documents
- [08-database-design.md](file:///home/chikochi/Projects/chikopi/docs/plans/08-database-design.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)

## 6. Scope
- `compose.dev.yml` berisi service `mysql` (`mysql:8.4`, `utf8mb4_unicode_ci`, healthcheck `mysqladmin ping`, volume persisten dev) dan profil/service opsional `api` & `web`.
- Skrip helper di root `package.json` (`db:up`, `db:down`) dan panduan ringkas di `README.md`.

## 7. Out of Scope
- Dockerfile multi-stage produksi (`031`) dan konfigurasi Caddy TLS produksi (`031`).

## 8. Technical Constraints & Decisions
- Tidak menyimpan kredensial produksi di `compose.dev.yml`; gunakan variabel dari `.env` dengan nilai dev default aman untuk lokal saja.

## 9. Dependencies
- `003`, `004`

## 10. Acceptance Criteria
1. `docker compose -f compose.dev.yml up -d mysql` membuat MySQL 8.4 sehat (`healthy`) dalam < 30 detik.
2. `apps/api` berhasil terhubung ke MySQL dev dan `GET /api/v1/ready` mengembalikan `200`.

## 11. Testing Requirements
- Smoke test koneksi `apps/api` `/api/v1/ready` terhadap container MySQL dev.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
