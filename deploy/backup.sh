#!/bin/sh
# Daily dump of the CarDash database, kept 14 days. Run by cron on the VPS:
#   0 3 * * * /root/CarDash-Web/deploy/backup.sh >> /var/log/cardash-backup.log 2>&1
# Restore: docker compose exec -T postgres pg_restore -U cardash -d cardash --clean --if-exists < FILE
set -eu

cd "$(dirname "$0")/.."
DIR=/root/backups
FILE="$DIR/cardash-$(date +%F).dump"
mkdir -p "$DIR"

# -Fc: compressed custom format, restored with pg_restore. Written to .tmp first so a failed
# dump never replaces a good file.
docker compose exec -T postgres pg_dump -U cardash -Fc cardash > "$FILE.tmp"
mv "$FILE.tmp" "$FILE"

find "$DIR" -name 'cardash-*.dump' -mtime +14 -delete
echo "$(date '+%F %T') saved $FILE ($(du -h "$FILE" | cut -f1))"
