# 030 — Execute Security Verification & Pre-Launch Audit

## 1. Title
`[M7] Execute Security Verification, OWASP Checklist, & Anti-AI-Slop Pre-Launch Audit`

## 2. Milestone & Labels
- **Milestone:** `M7 — Quality Assurance`
- **Labels:** `area:backend`, `area:public-web`, `area:admin`, `type:documentation`, `priority:high`

## 3. Context
Sebelum membangun dan merilis infrastruktur produksi (`M8`), diperlukan audit menyeluruh terhadap kontrol keamanan (`10-security-and-auth.md`), kebersihan secrets, dependensi, dan kepatuhan desain Anti-AI-Slop.

## 4. Objective
Menjalankan audit keamanan dan kualitas akhir serta memperbaiki setiap temuan *Critical*, *High*, atau *Medium* yang relevan sebelum rilis.

## 5. Related Planning Documents
- [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)
- [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md)

## 6. Scope
- Audit repository dari secrets/kredensial ter-commit (`git log` / grep scan).
- Audit dependensi (`bun audit`) dan tinjauan manual header keamanan (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `HttpOnly`, `SameSite`, `Secure`).
- Uji penetrasi ringan terstruktur terhadap: brute-force login, CSRF lintas origin, upload polyglot/SVG, IDOR pada admin endpoints, XSS di field catatan pelanggan/deskripsi, dan `sql.raw` usage check.
- Audit visual Anti-AI-Slop terhadap screenshot mobile & desktop seluruh halaman publik dan admin.

## 7. Out of Scope
- Pengujian terhadap infrastruktur pihak ketiga di luar lingkup ChiKopi.

## 8. Technical Constraints & Decisions
- Nol temuan `Critical` atau `High` diperbolehkan lolos ke `M8`.

## 9. Dependencies
- `027`, `028`

## 10. Acceptance Criteria
1. Laporan audit keamanan terdokumentasi dengan status lulus untuk seluruh kontrol pada `10-security-and-auth.md`.
2. Tidak ada secret/file `.env` di riwayat git dan tidak ada vulnerability dependensi Critical/High tanpa mitigasi.
3. Seluruh temuan visual Anti-AI-Slop atau kebocoran data diperbaiki dan diverifikasi ulang.

## 11. Testing Requirements
- Eksekusi ulang full `bun test` dan `test:e2e` setelah perbaikan temuan audit.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
