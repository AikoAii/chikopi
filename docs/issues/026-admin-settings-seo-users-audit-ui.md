# 026 — Build Admin Business Settings, SEO, Users/RBAC, & Audit Log UI

## 1. Title
`[M5] Build Admin Business Settings, SEO Management, Users/RBAC, & Audit Log Viewer UI`

## 2. Milestone & Labels
- **Milestone:** `M5 — Admin Dashboard`
- **Labels:** `area:admin`, `type:feature`, `priority:medium`

## 3. Context
Pengaturan identitas café, jam operasional 7 hari, saklar fitur pre-order, manajemen metadata SEO halaman publik, pengelolaan akun staf, dan audit log merupakan bagian penting kontrol operasional mandiri oleh pemilik.

## 4. Objective
Mengimplementasikan halaman `/admin/settings`, `/admin/seo`, `/admin/users`, dan `/admin/audit-logs` dengan pembatasan akses RBAC yang ketat.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- `/admin/settings` (`owner` edit; `staff`/`editor` read-only atau redirect `403` untuk edit): Identitas usaha, alamat, Google Maps URL, WhatsApp, sosmed, tabel jam operasional Senin–Minggu (`isOpen`, `openTime`, `closeTime`), `holiday_notice`, serta toggle `preorder_enabled`.
- `/admin/seo` (`owner`, `editor`): Daftar 7 halaman publik, editor `meta_title` & `meta_description` dengan penghitung karakter (50–60 / 120–160), upload `og_image`, toggle `no_index`, & preview cuplikan SERP sederhana.
- `/admin/users` (`owner` only): Daftar akun admin, modal tambah user baru, ubah role, nonaktifkan akun, dan reset password sementara.
- `/admin/audit-logs` (`owner` only): Tabel riwayat aktivitas dengan filter entitas, aksi, aktor, & tanggal.

## 7. Out of Scope
- Reset password via email SMTP & 2FA TOTP (Phase 2).

## 8. Technical Constraints & Decisions
- Role non-`owner` yang mengakses `/admin/users` atau `/admin/audit-logs` secara langsung melalui URL menerima tampilan `403 Akses Ditolak`.

## 9. Dependencies
- `015`, `016`, `022`

## 10. Acceptance Criteria
1. `owner` dapat mengubah jam operasional & `preorder_enabled` di `/admin/settings` dan perubahannya langsung terlihat di `/kontak` & `/menu`.
2. `/admin/seo` menampilkan penghitung karakter akurat dan preview snippet.
3. `owner` dapat membuat akun `staff`, menonaktifkannya, dan melihat log aksi tersebut di `/admin/audit-logs`.
4. `staff`/`editor` mendapat `403` saat mengakses `/admin/users` atau `/admin/audit-logs`.

## 11. Testing Requirements
- Playwright E2E test pengaturan jam buka, toggle `preorder_enabled`, dan proteksi `403` halaman khusus `owner`.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
