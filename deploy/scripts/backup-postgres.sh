#!/usr/bin/env bash
set -euo pipefail

backup_dir="/var/backups/daytradedeal"
database_url_file="/etc/daytradedeal/database-url"
mkdir -p "$backup_dir"
umask 077

database_url="$(tr -d '\r\n' < "$database_url_file")"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
pg_dump --format=custom --no-owner --dbname="$database_url" --file="$backup_dir/daytradedeal-$stamp.dump"
find "$backup_dir" -type f -name 'daytradedeal-*.dump' -mtime +14 -delete
