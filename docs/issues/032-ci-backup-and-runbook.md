# 032 — Configure CI Pipeline, Backup/Restore Scripts, & Deployment Runbook

## 1. Title
`[M8] Configure GitHub Actions CI Pipeline, Backup/Restore Scripts, & Deployment Runbook`

## 2. Milestone & Labels
- **Milestone:** `M8 — Deployment`
- **Labels:** `area:infrastructure`, `type:feature`, `type:documentation`, `priority:high`

## 3. Context
Untuk menjaga kualitas jangka panjang dan keandalan operasional café, setiap PR harus diverifikasi otomatis oleh CI dan tim harus memiliki skrip backup/restore yang teruji beserta panduan rilis produksi.

## 4. Objective
Menyiapkan workflow CI GitHub Actions, skrip backup & restore MySQL + uploads, serta runbook deployment & recovery produksi.

## 5. Related Planning Documents
- [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md)
- [13-deployment-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/13-deployment-strategy.md)
- [14-implementation-roadmap.md](file:///home/chikochi/Projects/chikopi/docs/plans/14-implementation-roadmap.md)

## 6. Scope
- `.github/workflows/ci.yml`: install (`--frozen-lockfile`), lint (`biome check`), typecheck (`tsc` + `astro check`), service MySQL 8.4 → migrasi → `bun test`, build `apps/web`, & verifikasi `docker build`.
- `scripts/backup.sh` & `scripts/restore.sh`: dump MySQL konsisten (`--single-transaction`) + arsip `/app/uploads` dengan retensi dan instruksi verifikasi restore.
- `docs/runbooks/deployment.md`: langkah rilis perdana (setup `.env`, jalankan migrasi, bootstrap `owner` dengan `SEED_DEMO_DATA=false`), prosedur update zero/minimal downtime, rollback migrasi/container, serta setup monitoring uptime.

## 7. Out of Scope
- Auto-provisioning Terraform multi-region (tidak relevan untuk VPS single-node `[ASSUMPTION-05]`).

## 8. Technical Constraints & Decisions
- CI wajib gagal jika `lint`, `typecheck`, `bun test`, atau `docker build` gagal.
- Runbook wajib memastikan `SEED_DEMO_DATA=false` di produksi agar data dummy tidak masuk live site.

## 9. Dependencies
- `028`, `029`, `030`, `031`

## 10. Acceptance Criteria
1. GitHub Actions CI berjalan hijau pada PR ke `main`.
2. `scripts/backup.sh` menghasilkan archive valid dan `scripts/restore.sh` berhasil memulihkan data ke DB uji bersih.
3. Runbook deployment telah diuji langkah demi langkah pada environment staging/simulasi.

## 11. Testing Requirements
- Uji eksekusi `backup.sh` lalu `restore.sh` terhadap container MySQL terpisah dan verifikasi integritas tabel & file upload.

## 12. Definition of Done
- Memenuhi DoD pada [12-testing-strategy.md](file:///home/chikochi/Projects/chikopi/docs/plans/12-testing-strategy.md).
