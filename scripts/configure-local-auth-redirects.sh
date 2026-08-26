#!/usr/bin/env bash
set -euo pipefail

readonly HOST="imersao-ia-vps"

if [[ "${CONFIRM_PRODUCTION:-}" != "1" ]]; then
  echo "Refusing production write. Re-run with CONFIRM_PRODUCTION=1 after explicit approval." >&2
  exit 2
fi

ssh -o BatchMode=yes "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
readonly project_dir="/opt/imersao-ia/supabase"
cd "$project_dir"

timestamp=$(date -u +%Y%m%dT%H%M%SZ)
backup=".env.before-local-magic-$timestamp"
cp .env "$backup"
chmod 600 "$backup"

python3 - <<'PY'
from pathlib import Path

path = Path('.env')
required = [
    'http://127.0.0.1:4174/**',
    'http://localhost:4174/**',
]
lines = path.read_text().splitlines()
updated = []
found = False

for line in lines:
    if line.startswith('ADDITIONAL_REDIRECT_URLS='):
        found = True
        current = [item for item in line.split('=', 1)[1].split(',') if item]
        for item in required:
            if item not in current:
                current.append(item)
        line = 'ADDITIONAL_REDIRECT_URLS=' + ','.join(current)
    updated.append(line)

if not found:
    updated.append('ADDITIONAL_REDIRECT_URLS=' + ','.join(required))

path.write_text('\n'.join(updated) + '\n')
PY

docker compose up -d --force-recreate auth >/dev/null
for attempt in $(seq 1 30); do
  health=$(docker inspect supabase-auth --format '{{.State.Health.Status}}' 2>/dev/null || true)
  [[ "$health" == "healthy" ]] && break
  sleep 2
done
[[ "$(docker inspect supabase-auth --format '{{.State.Health.Status}}')" == "healthy" ]]

allow_list=$(docker inspect supabase-auth --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^GOTRUE_URI_ALLOW_LIST=//p')
[[ ",$allow_list," == *,http://127.0.0.1:4174/**,* ]]
[[ ",$allow_list," == *,http://localhost:4174/**,* ]]
printf 'AUTH_HEALTH=healthy\nLOCAL_REDIRECTS=configured\nBACKUP=%s\n' "$backup"
REMOTE
