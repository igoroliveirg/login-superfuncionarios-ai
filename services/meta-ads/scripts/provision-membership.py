"""Run on the verified VPS as root. Never emits credentials or provider bodies."""
import base64
import hashlib
import hmac
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise RuntimeError('Credential endpoint redirects are not permitted.')


def provision():
    if os.geteuid() != 0 or subprocess.check_output(['hostname'], text=True).strip() != 'srv1901786':
        raise RuntimeError('Verified VPS root context required.')
    os.umask(0o077)
    target = Path('/opt/meta-ads/service.env')
    if target.is_symlink() or not target.is_file():
        raise RuntimeError('Protected service environment unavailable.')
    original = target.read_text()
    env = dict(line.split('=', 1) for line in original.splitlines() if '=' in line and not line.startswith('#'))
    inspection = json.loads(subprocess.check_output(['docker', 'inspect', 'supabase-auth']))[0]
    auth = dict(line.split('=', 1) for line in inspection['Config']['Env'])
    secret = auth.get('GOTRUE_JWT_SECRET')
    if not secret:
        raise RuntimeError('Signing configuration unavailable.')
    issued = int(time.time())
    expires = issued + 90 * 86400
    encode = lambda data: base64.urlsafe_b64encode(data).rstrip(b'=')
    header = encode(b'{"alg":"HS256","typ":"JWT"}')
    payload = encode(json.dumps({'role': 'sf_meta_worker', 'iat': issued, 'exp': expires}, separators=(',', ':')).encode())
    unsigned = header + b'.' + payload
    token = (unsigned + b'.' + encode(hmac.new(secret.encode(), unsigned, hashlib.sha256).digest())).decode()
    url = env['SUPABASE_URL'].rstrip('/') + '/rest/v1/rpc/sf_meta_member_active'
    if not url.startswith('https://'):
        raise RuntimeError('HTTPS endpoint required.')
    for owner, expected in [('4bba1d60-2f01-4467-a6e1-654e58ad2391', True), ('00000000-0000-4000-8000-000000000000', False)]:
        req = urllib.request.Request(url, data=json.dumps({'p_owner': owner}).encode(), headers={
            'apikey': env['SUPABASE_ANON_KEY'], 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=15) as response:
            if response.geturl() != url or json.loads(response.read(257)) is not expected:
                raise RuntimeError('Live eligibility verification failed.')
    updated = '\n'.join(line for line in original.splitlines() if not line.startswith('META_MEMBERSHIP_TOKEN=')) + '\nMETA_MEMBERSHIP_TOKEN=' + token + '\n'
    handle, temporary = tempfile.mkstemp(prefix='.membership-', dir=str(target.parent))
    try:
        with os.fdopen(handle, 'w') as output:
            output.write(updated)
            output.flush()
            os.fsync(output.fileno())
        os.replace(temporary, target)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
    print(json.dumps({'provisioned': True, 'live_active_verified': True, 'live_inactive_denied': True, 'expires_at': expires, 'restart_performed': False}))


if __name__ == '__main__':
    try:
        provision()
    except Exception:
        raise SystemExit('Membership provisioning failed; no credentials printed. Inspect configuration through a protected process.') from None
