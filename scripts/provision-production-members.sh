#!/usr/bin/env bash
set -euo pipefail

readonly HOST="imersao-ia-vps"
readonly PROJECT_DIR="/opt/imersao-ia/supabase"
readonly MIGRATION="supabase/migrations/20260825210000_member_magic_access.sql"
readonly CSV_PATH="${1:-.secrets/confirmed-members.csv}"

if [[ "${CONFIRM_PRODUCTION:-}" != "1" ]]; then
  echo "Refusing production write. Re-run with CONFIRM_PRODUCTION=1 after explicit approval." >&2
  exit 2
fi

for file in "$MIGRATION" "$CSV_PATH"; do
  [[ -f "$file" ]] || { echo "Missing required file: $file" >&2; exit 2; }
done

expected_header='email,full_name,source,source_ref'
[[ "$(head -n 1 "$CSV_PATH" | tr -d '\r')" == "$expected_header" ]] || {
  echo "Unexpected CSV header." >&2
  exit 2
}

member_count=$(( $(wc -l < "$CSV_PATH") - 1 ))
(( member_count > 0 )) || { echo "The member list is empty." >&2; exit 2; }

archive=$(mktemp -t member-release.XXXXXX.tar.gz)
trap 'rm -f "$archive"' EXIT
tar -czf "$archive" "$MIGRATION" "$CSV_PATH"

ssh -o BatchMode=yes "$HOST" "mkdir -p '$PROJECT_DIR/.member-release'"
scp -q "$archive" "$HOST:$PROJECT_DIR/.member-release/release.tar.gz"

ssh -o BatchMode=yes "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
readonly project_dir="/opt/imersao-ia/supabase"
readonly release_dir="$project_dir/.member-release"
readonly backup_dir="/opt/imersao-ia/backups/member-area"
mkdir -p "$backup_dir"
chmod 700 "$release_dir" "$backup_dir"
tar -xzf "$release_dir/release.tar.gz" -C "$release_dir"

timestamp=$(date -u +%Y%m%dT%H%M%SZ)
docker exec supabase-db pg_dump -U supabase_admin -d postgres --schema=public --schema=auth --format=custom \
  > "$backup_dir/before-member-magic-$timestamp.dump"
chmod 600 "$backup_dir/before-member-magic-$timestamp.dump"

migration="$release_dir/supabase/migrations/20260825210000_member_magic_access.sql"
csv=$(find "$release_dir" -path '*/.secrets/confirmed-members.csv' -print -quit)
docker cp "$migration" supabase-db:/tmp/member-magic.sql
docker cp "$csv" supabase-db:/tmp/confirmed-members.csv
docker exec supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -f /tmp/member-magic.sql >/dev/null
docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 <<'SQL' >/dev/null
create temporary table incoming_member_access (
  email text,
  full_name text,
  source text,
  source_ref text
);
\copy incoming_member_access from '/tmp/confirmed-members.csv' with (format csv, header true)
update public.member_access
set active = false, updated_at = now()
where source = 'participant'
  and email not in (select lower(btrim(email)) from incoming_member_access);

insert into public.member_access (email, full_name, source, source_ref, active, updated_at)
select lower(btrim(email)), coalesce(full_name, ''), coalesce(source, 'participant'), source_ref, true, now()
from incoming_member_access
on conflict (email) do update set
  full_name = excluded.full_name,
  source = excluded.source,
  source_ref = excluded.source_ref,
  active = true,
  updated_at = now();
SQL

service_key=$(sed -n 's/^SERVICE_ROLE_KEY=//p' "$project_dir/.env" | head -n 1)
test -n "$service_key"

python3 - "$csv" "$service_key" <<'PY'
import csv, json, sys, urllib.error, urllib.request

csv_path, service_key = sys.argv[1:]
created = existing = failed = 0
with open(csv_path, newline='', encoding='utf-8') as handle:
    for row in csv.DictReader(handle):
        payload = json.dumps({
            'email': row['email'].strip().lower(),
            'email_confirm': True,
            'user_metadata': {'full_name': row.get('full_name', '').strip()},
        }).encode()
        request = urllib.request.Request(
            'https://supabase.superfuncionarios.ai/auth/v1/admin/users',
            data=payload,
            method='POST',
            headers={
                'apikey': service_key,
                'Authorization': f'Bearer {service_key}',
                'Content-Type': 'application/json',
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=20):
                created += 1
        except urllib.error.HTTPError as error:
            body = error.read().decode('utf-8', 'replace').lower()
            if error.code in (400, 422) and ('already' in body or 'registered' in body or 'exists' in body):
                existing += 1
            else:
                failed += 1

print(f'AUTH_CREATED={created}')
print(f'AUTH_EXISTING={existing}')
print(f'AUTH_FAILED={failed}')
if failed:
    raise SystemExit(1)
PY

docker exec -i supabase-db psql -X -U supabase_admin -d postgres -v ON_ERROR_STOP=1 <<'SQL' >/dev/null
insert into public.member_profiles (id, full_name)
select users.id, access.full_name
from auth.users users
join public.member_access access on access.email = lower(users.email) and access.active
on conflict (id) do update set
  full_name = case when public.member_profiles.full_name = '' then excluded.full_name else public.member_profiles.full_name end;

insert into public.member_enrollments (user_id, course_id)
select users.id, courses.id
from auth.users users
join public.member_access access on access.email = lower(users.email) and access.active
cross join public.member_courses courses
where courses.published
on conflict do nothing;
SQL

docker exec supabase-db psql -X -U supabase_admin -d postgres -Atc \
  "select 'ACTIVE_ACCESS=' || count(*) from public.member_access where active; select 'AUTHORIZED_USERS=' || count(*) from auth.users u join public.member_access a on a.email=lower(u.email) and a.active;"
rm -rf "$release_dir"
REMOTE

echo "Requested accounts: $member_count"
