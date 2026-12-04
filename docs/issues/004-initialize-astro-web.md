# 004 — Initialize `apps/web` Astro SSR Skeleton

## 1. Title
`[M1] Initialize apps/web Astro SSR Skeleton, Tailwind CSS v4, & Middleware`

## 2. Milestone & Labels
- **Milestone:** `M1 — Project Scaffolding`
- **Labels:** `area:public-web`, `area:admin`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[DECISION-02]` dan `[DECISION-03]`, Public Website dan Admin Dashboard dijalankan dalam satu aplikasi Astro (`apps/web`) dengan `output: 'server'`, Tailwind CSS v4, Preact islands, dan middleware pemisah `/admin/*`.

## 4. Objective
Menyiapkan kerangka proyek `apps/web` termasuk konfigurasi Astro SSR, integrasi Preact & Tailwind v4, client API wrapper internal, dan middleware dasar.

## 5. Related Planning Documents
- [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- Setup `apps/web/package.json` (`astro`, `@astrojs/node`, `@astrojs/preact`, `preact`, `@tailwindcss/vite`, `tailwindcss`, `@chikopi/shared`).
- `astro.config.mjs` dengan `output: 'server'` dan adapter `@astrojs/node` (`standalone`).
- `src/lib/env.ts` (Zod env validation untuk `API_INTERNAL_URL`, `APP_ORIGIN`) & `src/lib/api-client.ts` (timeout 5000ms, forward cookie untuk SSR admin).
- `src/middleware.ts` kerangka awal: menyematkan security headers dasar dan `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` untuk `/admin/*`.
- Placeholder route `/` dan `/healthz` untuk verifikasi startup build & SSR.

## 7. Out of Scope
- Design tokens (`006`), komponen UI (`007`), halaman publik final (`017`–`021`), dan halaman admin final (`022`–`026`).

## 8. Technical Constraints & Decisions
- Tidak membundel Preact di halaman publik yang tidak memerlukan interaktivitas.
- Wajib lolos `astro check` dan berjalan mulus di runtime Bun (`oven/bun:1-debian` saat build/run).

## 9. Dependencies
- `002`

## 10. Acceptance Criteria
1. `bun run --filter @chikopi/web dev` dan `build` berhasil tanpa error.
2. `bun run --filter @chikopi/web typecheck` (`astro check`) lulus dengan 0 error.
3. Request ke `/admin/*` melalui middleware mengembalikan header `X-Robots-Tag: noindex, nofollow` dan `Cache-Control: no-store`.

## 11. Testing Requirements
- Verifikasi build standalone Astro dan unit test helper `api-client.ts` (timeout & error parsing).

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
