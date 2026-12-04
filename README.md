# ChiKopi — Digital Café Platform

Platform digital untuk **ChiKopi** (Public Website + Admin Dashboard) berbasis **Astro**, **Elysia**, **Bun**, **MySQL 8.4**, dan **Drizzle ORM**.

## Dokumentasi
- Spesifikasi lengkap: `docs/plans/`
- Breakdown tugas: `docs/issues/`

## Setup Pengembangan Lokal

1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependensi:
   ```bash
   bun install
   ```
3. Jalankan database MySQL 8.4 lokal:
   ```bash
   bun run db:up
   ```
4. Jalankan server development (`apps/api` & `apps/web`):
   ```bash
   bun run dev
   ```
5. Verifikasi kualitas kode:
   ```bash
   bun run lint
   bun run typecheck
   bun test
   ```
