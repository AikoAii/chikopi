# 016 — Implement Admin Users Management & Activity Audit Logs API

## 1. Title
`[M4] Implement Admin Users Management & Activity Audit Logs API`

## 2. Milestone & Labels
- **Milestone:** `M4 — Backend & Database`
- **Labels:** `area:backend`, `type:feature`, `priority:medium`

## 3. Context
Pemilik (`owner`) perlu mengelola akun staf/editor, menonaktifkan akun staf yang tidak lagi bertugas (dengan pencabutan sesi instan), serta memeriksa riwayat perubahan penting lewat `activity_logs`.

## 4. Objective
Mengimplementasikan modul `users` di `apps/api` untuk manajemen akun admin dan endpoint pembacaan `activity_logs` dengan proteksi anti-lockout.

## 5. Related Planning Documents
- [04-admin-dashboard.md](file:///home/chikochi/Projects/chikopi/docs/plans/04-admin-dashboard.md)
- [09-api-specification.md](file:///home/chikochi/Projects/chikopi/docs/plans/09-api-specification.md)
- [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md)

## 6. Scope
- `GET /api/v1/admin/users` (`owner` only, tidak pernah mengekspos `password_hash`).
- `POST /api/v1/admin/users` (`owner` only, hash password Argon2id, cek email unik `409`).
- `PATCH /api/v1/admin/users/:id` (`owner` only): update nama, role, `isActive`, atau reset password; otomatis hapus `admin_sessions` user target bila `isActive=false`, `role` berubah, atau password direset; tolak `409` bila mencoba menonaktifkan/menurunkan satu-satunya `owner` aktif.
- `GET /api/v1/admin/audit-logs` (`owner` only): pagination & filter `entityType`, `action`, `actorId`, `fromDate`, `toDate`.

## 7. Out of Scope
- UI halaman `/admin/users` & `/admin/audit-logs` (`026`).

## 8. Technical Constraints & Decisions
- Email selalu dinormalisasi lowercase + trim sebelum query/simpan.
- Setiap perubahan user juga dicatat ke `activity_logs`.

## 9. Dependencies
- `011`

## 10. Acceptance Criteria
1. `editor` dan `staff` menerima `403` saat mengakses endpoint users/audit-logs.
2. Menonaktifkan akun user menghapus semua baris `admin_sessions` miliknya dalam transaksi DB yang sama.
3. Upaya menonaktifkan atau menurunkan role satu-satunya `owner` aktif ditolak `409`.
4. Response user tidak pernah memuat field `passwordHash`.

## 11. Testing Requirements
- Integration test CRUD user, instant session revocation saat disable/role change, dan guard anti-lockout owner terakhir.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
