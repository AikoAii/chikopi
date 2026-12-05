#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <backup-directory>"
  exit 1
fi

BACKUP_DIR="$1"
COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"

MYSQL_DATABASE="${MYSQL_DATABASE:-chikopi}"
MYSQL_USER="${MYSQL_USER:-chikopi}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:?MYSQL_PASSWORD must be set}"

DB_DUMP="${BACKUP_DIR}/db.sql.gz"
UPLOADS_ARCHIVE="${BACKUP_DIR}/uploads.tar.gz"

if [ ! -f "${DB_DUMP}" ]; then
  echo "[restore] Error: missing ${DB_DUMP}" >&2
  exit 1
fi

if [ ! -f "${UPLOADS_ARCHIVE}" ]; then
  echo "[restore] Error: missing ${UPLOADS_ARCHIVE}" >&2
  exit 1
fi

echo "[restore] Restoring MySQL database '${MYSQL_DATABASE}'..."
gunzip -c "${DB_DUMP}" | docker compose -f "${COMPOSE_FILE}" exec -T db \
  mysql -u"${MYSQL_USER}" -p"${MYSQL_PASSWORD}" "${MYSQL_DATABASE}"

echo "[restore] Restoring /app/uploads to api container..."
docker compose -f "${COMPOSE_FILE}" exec -T api \
  sh -c "rm -rf /app/uploads/* && tar -xzf - -C /app" < "${UPLOADS_ARCHIVE}"

echo "[restore] Completed from ${BACKUP_DIR}"
