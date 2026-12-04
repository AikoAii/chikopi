# 002 — Initialize Bun Workspaces Monorepo & `@chikopi/shared`

## 1. Title
`[M1] Initialize Bun Workspaces Monorepo, Tooling, & @chikopi/shared`

## 2. Milestone & Labels
- **Milestone:** `M1 — Project Scaffolding`
- **Labels:** `area:infrastructure`, `area:backend`, `area:public-web`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[DECISION-01]`, ChiKopi menggunakan struktur Bun Workspaces monorepo (`apps/web`, `apps/api`, `packages/shared`) untuk berbagi tipe DTO, skema validasi Zod, enum domain, dan formatters tanpa duplikasi.

## 4. Objective
Menyiapkan fondasi root monorepo, konfigurasi TypeScript & Biome terpadu, skrip workspace root, `.gitignore`, `.env.example`, serta kerangka package `@chikopi/shared`.

## 5. Related Planning Documents
- [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md)
- [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)

## 6. Scope
- Root `package.json` dengan Bun workspaces (`apps/*`, `packages/*`) dan skrip `dev`, `build`, `lint`, `typecheck`, `test`.
- `tsconfig.base.json`, `biome.json`, `.gitignore` (memastikan `.env` & `uploads/` terabaikan), dan `.env.example`.
- `packages/shared`: setup Zod dependency, domain constants (`ORDER_STATUS`, `ADMIN_ROLE`, `GALLERY_CATEGORY`, `PROMO_OFFER_TYPE`, `ERROR_CODES`), helper format IDR & zona waktu `Asia/Jakarta`, serta unit test awal via `bun:test`.

## 7. Out of Scope
- Setup server Elysia (`003`), setup Astro (`004`), dan skema Drizzle MySQL (`009`).

## 8. Technical Constraints & Decisions
- Package manager dan runtime wajib **Bun** (`bun.lock`).
- Linter & formatter wajib **Biome** sesuai [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md).

## 9. Dependencies
- `001`

## 10. Acceptance Criteria
1. `bun install` berjalan bersih di root dan me-resolve workspace `@chikopi/shared`.
2. `packages/shared` mengekspor konstanta domain, tipe `ApiResponse`/`ApiError`, dan helper format Rupiah (`Rp 28.000`) & waktu WIB.
3. `bun run lint`, `bun run typecheck`, dan `bun test` pada `packages/shared` lulus dengan 0 error.
4. `.env.example` mencakup seluruh variabel pada `13-deployment-strategy.md`.

## 11. Testing Requirements
- Unit tests di `packages/shared` untuk formatter IDR, normalisasi nomor telepon `628...`, dan konstanta state transition order.

## 12. Definition of Done
- Memenuhi seluruh kriteria DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
