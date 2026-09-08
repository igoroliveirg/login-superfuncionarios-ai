"""Enable worker capability only on an empty, verified production rule registry."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from release_health import enable_worker

if os.geteuid() != 0 or subprocess.check_output(['hostname'], text=True).strip() != 'srv1901786':
    raise SystemExit('Verified root host required.')
os.umask(0o077)
base = Path('/opt/meta-ads')
release = (base / 'current').resolve()
if release.parent != base / 'releases':
    raise SystemExit('Unexpected release.')
probe = "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('/data/meta.sqlite',{readOnly:true});console.log(JSON.stringify({rules:db.prepare('select count(*) n from automations').get().n,member:!!process.env.META_MEMBERSHIP_TOKEN}));db.close()"
result = json.loads(subprocess.check_output(['docker', 'exec', 'sf-meta-ads', 'node', '-e', probe], text=True))
if result != {'rules': 0, 'member': True}:
    raise SystemExit('Rules or missing credential require review; unchanged.')
target = base / 'service.env'
original = target.read_text()
updated = '\n'.join(line for line in original.splitlines() if not line.startswith('META_AUTOMATIONS_ENABLED=')) + '\nMETA_AUTOMATIONS_ENABLED=1\n'
def replace(text):
    fd, temporary = tempfile.mkstemp(prefix='.worker-', dir=base)
    try:
        with os.fdopen(fd, 'w') as output:
            output.write(text)
            output.flush()
            os.fsync(output.fileno())
        os.replace(temporary, target)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
environment = dict(os.environ, META_IMAGE_TAG=release.name, META_ENV_FILE=str(target))
try:
    enable_worker(release / 'compose.yml', environment, original, updated, replace)
except RuntimeError as error:
    raise SystemExit(str(error)) from None
print('Worker configuration and service health verified; no user rules created or activated.')
