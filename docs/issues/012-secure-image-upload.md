# 012 — Implement Secure Image Upload Pipeline

## 1. Title
`[M4] Implement Secure Image Upload Pipeline (Magic Bytes, sharp WebP, StorageService)`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `type:feature`, `priority:high`

## 3. Context
Sesuai `[ASSUMPTION-08]` dan `10-security-and-auth.md`, admin mengunggah gambar produk, promo, galeri, konten, dan OG image yang wajib disanitasi dari metadata EXIF/payload berbahaya dan disimpan secara persisten di volume lokal melalui abstraksi `StorageService`.

## 4. Objective
Membangun `StorageService` dan endpoint `POST /api/v1/admin/uploads` yang aman, tervalidasi magic bytes, dan mengonversi gambar ke WebP via `sharp`.

## 5. Related Planning Documents
- [07-system-architecture.md](file:///home/chikochi/Projects/chikopi/docs/plans/07-system-architecture.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- `shared/storage.ts`: interface `StorageService` (`save`, `delete`, `getPublicUrl`) + implementasi `LocalDiskStorage`.
- `modules/uploads`: `POST /api/v1/admin/uploads` (role `owner`, `editor`).
- Validasi ketat: ukuran maks `MAX_UPLOAD_MB` (5 MB), folder enum (`products|promotions|gallery|content|seo`), inspeksi magic bytes (JPEG, PNG, WebP; tolak SVG & file tersamar).
- Re-encode dengan `sharp` (auto-orient, strip EXIF, resize max sisi 1600px, output `.webp` kualitas 82, nama acak `UUID.webp`).
- Route static fallback di dev (`/uploads/*`) dengan `X-Content-Type-Options: nosniff`.

## 7. Out of Scope
- Integrasi S3/Cloudflare R2 (disiapkan sebagai implementasi alternatif `StorageService` di masa depan).

## 8. Technical Constraints & Decisions
- Dilarang menerima SVG atau memakai nama file asli dari client (mencegah XSS & path traversal).
- Wajib teruji di environment Bun Linux (`libvips` / `sharp`).

## 9. Dependencies
- `011`

## 10. Acceptance Criteria
1. Upload JPEG/PNG/WebP valid menghasilkan URL `/uploads/<folder>/<uuid>.webp` dengan dimensi terukur dan EXIF terhapus.
2. Upload SVG, file teks yang dinamai `.jpg`, atau file > 5 MB ditolak (`400`/`413`).
3. Parameter folder `../etc` ditolak oleh validasi enum.
4. Role `staff` mendapat `403` saat mengakses endpoint upload.

## 11. Testing Requirements
- Integration tests untuk valid upload, fake extension upload, SVG rejection, oversized file rejection, dan penghapusan EXIF.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
