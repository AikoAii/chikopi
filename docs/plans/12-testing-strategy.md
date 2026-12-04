# 12 — Testing Strategy & Definition of Done (Phase 11)

## 1. Filosofi Pengujian Berbasis Risiko

Pengujian difokuskan secara proporsional pada area dengan risiko bisnis dan keamanan tertinggi: **kalkulasi harga & state machine pre-order**, **autentikasi/RBAC/upload security**, **konsistensi skema DB & kontrak API**, serta **ergonomi mobile & aksesibilitas public website**.

---

## 2. Lapisan Pengujian (Testing Pyramid)

| Lapisan | Scope & Target | Tooling | Kecepatan & Kapan Jalan |
|---|---|---|---|
| **1. Static Analysis & Type Safety** | 0 type error di `packages/shared`, `apps/api`, `apps/web`; lint & formatting konsisten | `tsc --noEmit`, `astro check`, `biome check` | < 10 detik; wajib di setiap commit/PR (CI) |
| **2. Unit Tests** | Zod schemas, format IDR/WIB, logika status buka/tutup jam operasional, transisi state machine order, helper RBAC | `bun:test` | < 5 detik; wajib di setiap PR |
| **3. API & DB Integration Tests** | Endpoint Elysia melalui `app.handle(Request)` langsung ke MySQL test DB (migrasi bersih): auth flow, RBAC `401/403`, server-side order pricing, stok `409`, rate limit `429`, upload validasi magic bytes | `bun:test` + MySQL test container | ~15–30 detik; wajib di setiap PR backend/shared |
| **4. End-to-End (E2E) Browser Tests** | Alur kritis di browser nyata (mobile `390×844` & desktop `1280×800`): jelajah menu, filter kategori, tambah ke cart, kirim pre-order, login admin, toggle stok habis, ubah status order | Playwright (`@playwright/test`) | ~1–2 menit; wajib di PR integrasi, M7, & sebelum release |
| **5. Accessibility & Responsive Check** | Scan otomatis WCAG AA (`critical`/`serious` = 0), tidak ada horizontal overflow pada `360px`, target sentuh mobile, keyboard nav | `@axe-core/playwright` + Playwright viewport assertions | Terintegrasi dalam suite Playwright M7/CI |
| **6. Security & Build Verification** | Verifikasi production Docker build (`web` & `api`), cek tidak ada secret di git (`gitleaks`/grep), audit dependensi (`bun audit` / Trivy), uji bypass RBAC/upload SVG | `docker build` + checklist keamanan M7 | Di CI & gate sebelum M8 |

---

## 3. Skenario Uji Wajib per Area Kritis

1. **Pre-Order Pricing & Concurrency:**
   - Memastikan manipulasi payload harga dari client diabaikan; total selalu dihitung dari DB.
   - Memastikan submit pesanan dengan produk `is_available = false` atau `is_active = false` ditolak `409 ITEM_UNAVAILABLE`.
2. **Auth & RBAC Matrix:**
   - `staff` tidak bisa memanggil `PUT /api/v1/admin/settings` atau `POST /api/v1/admin/users` (`403`).
   - `editor` tidak bisa mengubah status order (`403`), namun dapat mengedit menu & promo (`200`).
   - Nonaktifkan akun `owner` aktif terakhir ditolak (`409`).
   - Menonaktifkan user menghapus sesi aktifnya sehingga request berikutnya langsung mendapat `401`.
3. **Upload Security:**
   - File non-gambar yang diganti ekstensi menjadi `.jpg` ditolak berdasarkan magic bytes (`400`).
   - File `.svg` ditolak (`400`).
   - File > 5 MB ditolak (`413` / `400`).
   - Gambar JPEG/PNG valid dikonversi menjadi `.webp` dengan nama UUID dan EXIF terhapus.

---

## 4. Definition of Done (DoD)

Sebuah Issue / Pull Request hanya dinyatakan **Done** apabila seluruh kriteria berikut terpenuhi tanpa pengecualian:

1. **Kesesuaian Spesifikasi:** Seluruh *Acceptance Criteria* pada file issue di `docs/issues/` dan dokumen perencanaan terkait (`docs/plans/`) terpenuhi.
2. **Kualitas Kode & Type Safety:**
   - `bun run typecheck` (`tsc` + `astro check`) lulus dengan 0 error.
   - `bun run lint` (`biome check`) lulus dengan 0 error.
   - Tidak ada logika bisnis di route/controller Elysia atau query SQL langsung di luar repository.
3. **Pengujian Lulus:**
   - Seluruh unit & integration test eksisting + test baru untuk fitur/bug terkait lulus (`bun test`) tanpa test yang di-skip atau assertion yang dilonggarkan.
   - Untuk perubahan UI: telah diverifikasi di viewport mobile (`360px`–`390px`) dan desktop (`≥ 1280px`) tanpa horizontal scroll berlebih serta lolos `@axe-core/playwright`.
4. **Keamanan & Kebersihan Repo:**
   - Tidak ada *hardcoded secret*, kredensial, atau file `.env` yang ikut ter-commit.
   - Input baru divalidasi dengan Zod di `@chikopi/shared` dan aksi mutasi admin tercatat di `activity_logs`.
5. **Dokumentasi & Review:**
   - Perubahan kontrak API/DB/env disertai pembaruan `.env.example` dan dokumen terkait bila relevan.
   - PR mengikuti *Conventional Commits*, telah melewati **independent code review** (memeriksa correctness, architecture, security, performance, maintainability, type safety, testing, accessibility, dan requirement compliance), dan seluruh temuan *Critical* & *High* telah diperbaiki.
