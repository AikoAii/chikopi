# 003 — Initialize `apps/api` Elysia Skeleton

## 1. Title
`[M1] Initialize apps/api Elysia Skeleton, Env Config, Logger, & Health Endpoints`

## 2. Milestone & Labels
- **Milestone:** `M1 — Project Scaffolding`
- **Labels:** `area:backend`, `type:feature`, `priority:high`

## 3. Context
`apps/api` bertindak sebagai modular monolith backend menggunakan Bun dan Elysia dengan validasi environment fail-fast, structured logging, error envelope standar, dan healthcheck.

## 4. Objective
Membangun kerangka dasar `apps/api` yang siap menerima modul domain pada fase `M4`.

## 5. Related Planning Documents
- [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)

## 6. Scope
- Setup `apps/api/package.json` (`elysia`, `drizzle-orm`, `mysql2`, `pino`, `zod`, `@chikopi/shared`).
- `config/env.ts` dengan validasi Zod fail-fast saat startup.
- `config/database.ts` pool `mysql2` + instance Drizzle + helper close pool.
- `middleware/request-id.ts` dengan `pino` child logger + redaction field sensitif (`password`, `token`, `cookie`).
- `shared/errors.ts` & global `onError` handler mengembalikan envelope `{ success: false, error: { code, message, details?, requestId } }`.
- `modules/health`: `GET /api/v1/health` dan `GET /api/v1/ready` (`SELECT 1` ke MySQL).
- Graceful shutdown pada `SIGTERM` / `SIGINT`.

## 7. Out of Scope
- Tabel bisnis, migrasi DB (`009`), autentikasi (`011`), dan endpoint bisnis (`013`–`016`).

## 8. Technical Constraints & Decisions
- Stack wajib Bun + Elysia + MySQL2 + Drizzle ORM (`[DECISION-04]`).
- Error `500` tidak boleh membocorkan stack trace ke response HTTP.

## 9. Dependencies
- `002`

## 10. Acceptance Criteria
1. Server `apps/api` boot di port konfigurasi dan gagal cepat dengan pesan jelas jika env wajib kosong.
2. `GET /api/v1/health` mengembalikan `200` dengan `uptimeSeconds`.
3. `GET /api/v1/ready` mengembalikan `200` saat MySQL terhubung dan `503` saat DB tidak terjangkau.
4. Response error selalu mengikuti format envelope standar beserta `X-Request-Id`.

## 11. Testing Requirements
- Integration tests via `app.handle(Request)` untuk `/api/v1/health`, 404 envelope, dan redaction logger.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
