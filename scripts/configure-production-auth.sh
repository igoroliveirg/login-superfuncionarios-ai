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
cp .env ".env.before-member-magic-$timestamp"
cp docker-compose.yml "docker-compose.yml.before-member-magic-$timestamp"
chmod 600 ".env.before-member-magic-$timestamp" "docker-compose.yml.before-member-magic-$timestamp"

resend_key=$(docker inspect imersao-app --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^RESEND_API_KEY=//p' | head -n 1)
test -n "$resend_key"

RESEND_KEY="$resend_key" python3 - <<'PY'
import os
from pathlib import Path

path = Path('.env')
values = {
    'SMTP_HOST': 'smtp.resend.com',
    'SMTP_PORT': '465',
    'SMTP_USER': 'resend',
    'SMTP_PASS': os.environ['RESEND_KEY'],
    'SMTP_SENDER_NAME': 'Super Funcionários',
    'SMTP_ADMIN_EMAIL': 'contato@superfuncionarios.ai',
}
lines = path.read_text().splitlines()
seen = set()
updated = []
for line in lines:
    key = line.split('=', 1)[0] if '=' in line else ''
    if key in values:
        updated.append(f'{key}={values[key]}')
        seen.add(key)
    else:
        updated.append(line)
for key, value in values.items():
    if key not in seen:
        updated.append(f'{key}={value}')
path.write_text('\n'.join(updated) + '\n')

compose = Path('docker-compose.yml')
text = compose.read_text()
anchor = '      GOTRUE_SMTP_SENDER_NAME: ${SMTP_SENDER_NAME}\n'
addition = (
    "      GOTRUE_MAILER_TEMPLATES_MAGIC_LINK: 'https://login.superfuncionarios.ai/auth/magic-link'\n"
    "      GOTRUE_MAILER_SUBJECTS_MAGIC_LINK: 'Seu acesso à Imersão IA'\n"
)
if 'GOTRUE_MAILER_TEMPLATES_MAGIC_LINK:' not in text:
    if anchor not in text:
        raise SystemExit('SMTP anchor not found in docker-compose.yml')
    text = text.replace(anchor, anchor + addition)
else:
    import re
    text = re.sub(r"^\s*GOTRUE_MAILER_TEMPLATES_MAGIC_LINK:.*$", "      GOTRUE_MAILER_TEMPLATES_MAGIC_LINK: 'https://login.superfuncionarios.ai/auth/magic-link'", text, flags=re.M)
    text = re.sub(r"^\s*GOTRUE_MAILER_SUBJECTS_MAGIC_LINK:.*$", "      GOTRUE_MAILER_SUBJECTS_MAGIC_LINK: 'Seu acesso à Imersão IA'", text, flags=re.M)
compose.write_text(text)
PY

docker compose up -d --force-recreate auth >/dev/null
for attempt in $(seq 1 30); do
  health=$(docker inspect supabase-auth --format '{{.State.Health.Status}}' 2>/dev/null || true)
  [[ "$health" == "healthy" ]] && break
  sleep 2
done
[[ "$(docker inspect supabase-auth --format '{{.State.Health.Status}}')" == "healthy" ]]

docker inspect supabase-auth --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -q '^GOTRUE_SMTP_HOST=smtp.resend.com$'
docker inspect supabase-auth --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -q '^GOTRUE_MAILER_TEMPLATES_MAGIC_LINK=https://login.superfuncionarios.ai/auth/magic-link$'
printf 'AUTH_HEALTH=healthy\nSMTP_PROVIDER=resend\nMAGIC_TEMPLATE=configured\n'
REMOTE
