#!/usr/bin/env bash
# Applies all migrations to a throwaway local Postgres and runs the SQL tests.
# Needs PostgreSQL 15+ server binaries (initdb, pg_ctl). Usage: supabase/tests/run.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/.." && pwd)"
bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
[ -x "$bin/initdb" ] || { echo "PostgreSQL server binaries not found (set PG_BIN)"; exit 1; }

tmp="$(mktemp -d)"
as_pg() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$tmp"
cleanup() { as_pg "$bin/pg_ctl" -D "$tmp/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$tmp"; }
trap cleanup EXIT

as_pg "$bin/initdb" -D "$tmp/data" -U postgres -A trust >/dev/null
as_pg "$bin/pg_ctl" -D "$tmp/data" -o "-k $tmp -c listen_addresses=''" -l "$tmp/log" -w start >/dev/null
psql_() { psql -h "$tmp" -U postgres -d postgres -v ON_ERROR_STOP=1 -q "$@"; }

psql_ -f "$here/auth_stub.sql" >/dev/null
for m in "$root"/migrations/*.sql; do
  echo "apply $(basename "$m")"
  psql_ -f "$m" >/dev/null
done
for t in "$here"/*.test.sql; do
  psql_ -f "$t"
done
