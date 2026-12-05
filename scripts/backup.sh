#!/usr/bin/env bash
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"
BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
TARGET_DIR="${BACKUP_ROOT}/${TIMESTAMP}"

MYSQL_DATABASE="${MYSQL_DATABASE:-chikopi}"
MYSQL_USER="${MYSQL_USER:-chikopi}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:?MYSQL_PASSWORD must be set}"

mkdir -p "${TARGET_DIR}"

echo "[backup] Dumping MySQL database '${MYSQL_DATABASE}'..."
docker compose -f "${COMPOSE_FILE}" exec -T db \
  mysqldump \
  --single-transaction \
  --routines \
  --triggers \
  -u"${MYSQL_USER}" \
  -p"${MYSQL_PASSWORD}" \
  "${MYSQL_DATABASE}" | gzip > "${TARGET_DIR}/db.sql.gz"

echo "[backup] Archiving /app/uploads from api container..."
docker compose -f "${COMPOSE_FILE}" exec -T api \
  tar -czf - -C /app uploads > "${TARGET_DIR}/uploads.tar.gz"

echo "[backup] Completed: ${TARGET_DIR}"
