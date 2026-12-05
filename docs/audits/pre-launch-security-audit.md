# Pre-Launch Security & Anti-AI-Slop Audit (Issue #31)

Tanggal Audit: 2026-12-05

## 1. Repository & Secrets Hygiene
- `.env` / `.env.*` (kecuali `.env.example`): **LULUS** — tidak ada file secret ter-track di Git (`git ls-files` bersih).
- `sql.raw` usage di `apps/api/src`: **LULUS** — 0 penggunaan; seluruh query menggunakan Drizzle ORM parameterized builder.

## 2. Authentication, Session, & RBAC
- Password hashing: **LULUS** — `Bun.password` (`argon2id`) terverifikasi di `seed.test.ts`.
- Opaque session tokens: **LULUS** — SHA-256 hash di `admin_sessions`, cookie `HttpOnly; SameSite=Lax`, `Secure` di produksi (`auth.test.ts`).
- RBAC matrix: **LULUS** — `owner`, `editor`, `staff` teruji pada `security-matrix.test.ts`.
- CSRF origin check & Rate limiting: **LULUS** — teruji di `auth.test.ts` (login 10/15m, order submit 10/15m).

## 3. Input Validation & Upload Security
- Validasi Zod terpusat di `@chikopi/shared` untuk seluruh endpoint publik & admin.
- Upload gambar: **LULUS** — magic bytes check (JPEG/PNG/WebP), tolak SVG & polyglot/text, batas 5 MB, folder enum anti-traversal, re-encode WebP via `sharp` (`uploads.test.ts`).

## 4. Anti-AI-Slop & Accessibility Guardrails
- Seluruh halaman publik memakai palet *Warm Roasted Editorial* (`tokens.css`), tipografi self-hosted `Fraunces` + `Plus Jakarta Sans`, tanpa CDN font eksternal, tanpa neon gradient/glassmorphism dekoratif.
- Suite Playwright + `@axe-core/playwright` tersedia di `apps/web/e2e/public.spec.ts`.
