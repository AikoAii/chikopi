# 031 — Create Production Dockerfiles, `compose.prod.yml`, & Reverse Proxy Config

## 1. Title
`[M8] Create Multi-Stage Production Dockerfiles, compose.prod.yml, & Caddy Proxy Config`

## 2. Milestone & Labels
- **Milestone:** `M8 — Deployment`
- **Labels:** `area:infrastructure`, `type:feature`, `priority:high`

## 3. Context
Sesuai `13-deployment-strategy.md`, sistem produksi dijalankan di VPS Linux menggunakan container multi-stage non-root (`api`, `web`, `mysql`, `proxy` Caddy 2) dengan volume persisten untuk MySQL dan `/app/uploads`.

## 4. Objective
Membuat `docker/api.Dockerfile`, `docker/web.Dockerfile`, `docker/Caddyfile`, dan `compose.prod.yml` yang teruji berjalan penuh secara lokal/staging.

## 5. Related Planning Documents
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)

## 6. Scope
- `docker/api.Dockerfile`: multi-stage `oven/bun:1-debian`, non-root user, dukungan `sharp`, healthcheck `/api/v1/ready`.
- `docker/web.Dockerfile`: multi-stage `oven/bun:1-debian`, build Astro SSR standalone, non-root user, healthcheck.
- `docker/Caddyfile`: auto-TLS (`APP_DOMAIN`), routing `/api/v1/*` → `api:3000`, `/uploads/*` → static read-only `/srv/uploads` dengan `Cache-Control: immutable` & `X-Content-Type-Options: nosniff`, dan `/*` → `web:4321`, plus security headers & batas ukuran body upload.
- `compose.prod.yml`: `mysql:8.4` internal-only, `api`, `web`, `proxy`, rotasi log `json-file`, `restart: unless-stopped`, serta volume persisten.

## 7. Out of Scope
- Provisioning VPS cloud spesifik (tergantung jawaban `[OPEN QUESTION-08]`).

## 8. Technical Constraints & Decisions
- Port MySQL `3306` tidak boleh diekspos ke host publik di `compose.prod.yml`.
- Container `api` dan `web` wajib berjalan sebagai user non-root.

## 9. Dependencies
- `027`

## 10. Acceptance Criteria
1. `docker compose -f compose.prod.yml build` berhasil tanpa error.
2. Simulasi menjalankan seluruh stack (`proxy` + `web` + `api` + `mysql`) menghasilkan seluruh container berstatus `healthy`.
3. Upload file melalui proxy tersimpan di volume persisten dan tetap tersedia setelah container `api` di-recreate.

## 11. Testing Requirements
- Smoke test full stack via Docker Compose produksi lokal (curl `/`, `/menu`, `/api/v1/ready`, upload & serve `/uploads/...webp`).

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
