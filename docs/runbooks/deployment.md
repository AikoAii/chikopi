# ChiKopi Production Deployment Runbook

## 1. Prerequisites
- Docker Engine & Docker Compose v2
- `.env` file on the host with production values:
  - `MYSQL_ROOT_PASSWORD`
  - `MYSQL_DATABASE=chikopi`
  - `MYSQL_USER=chikopi`
  - `MYSQL_PASSWORD`
  - `JWT_SECRET` (minimum 32 random characters)
  - `SEED_DEMO_DATA=false` (never `true` in production)
  - `DOMAIN=your-domain.com` (used by `docker/Caddyfile`)

## 2. First-Time Release
1. Build and start services:
   ```bash
   docker compose -f compose.prod.yml up -d --build
   ```
2. Wait for `db` and `api` healthchecks to become healthy:
   ```bash
   docker compose -f compose.prod.yml ps
   ```
3. Verify API health endpoint:
   ```bash
   curl -fsS http://localhost:3000/health
   ```
4. Confirm `SEED_DEMO_DATA=false` is active and create the initial admin user via your secure provisioning flow.

## 3. Routine Update (Minimal Downtime)
1. Take a pre-deploy backup:
   ```bash
   MYSQL_PASSWORD=... ./scripts/backup.sh
   ```
2. Pull the latest code and rebuild images:
   ```bash
   git pull origin main
   docker compose -f compose.prod.yml build api web
   ```
3. Recreate `api` and `web` containers (migrations run automatically on `api` startup):
   ```bash
   docker compose -f compose.prod.yml up -d --no-deps api web
   ```
4. Verify health and logs:
   ```bash
   docker compose -f compose.prod.yml ps
   docker compose -f compose.prod.yml logs --tail=50 api web caddy
   ```

## 4. Rollback Procedure
1. Check out the previous known-good commit/tag:
   ```bash
   git checkout <previous-tag-or-sha>
   docker compose -f compose.prod.yml up -d --build api web
   ```
2. If a database or upload rollback is required, restore from the pre-deploy backup:
   ```bash
   MYSQL_PASSWORD=... ./scripts/restore.sh ./backups/<timestamp>
   ```

## 5. Monitoring & Operations
- **Container status & health:** `docker compose -f compose.prod.yml ps`
- **Service logs:** `docker compose -f compose.prod.yml logs -f api caddy`
- **Disk usage (MySQL + uploads):** `docker system df -v`
- **Scheduled backups:** Run `./scripts/backup.sh` daily via cron and retain off-host copies.
