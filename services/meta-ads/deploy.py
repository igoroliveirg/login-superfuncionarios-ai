#!/usr/bin/env python3
"""Deploy this isolated service on the existing VPS; never redeploy member-area.

Run as root from a versioned /opt/meta-ads/releases/<id> directory.
Reads public auth configuration from the running member-area container.
No credentials are printed. Caddy rollback is automatic if validation fails.
"""
import json
import os
import pathlib
import re
import secrets
import shutil
import subprocess
import sys
import time
from release_health import activate

os.umask(0o077)
base = pathlib.Path('/opt/meta-ads')
release = pathlib.Path(__file__).resolve().parent
if os.geteuid() != 0 or release.parent != base / 'releases':
    sys.exit('Run as root from a versioned Meta Ads release directory.')
tag = release.name
if not re.fullmatch(r'[a-zA-Z0-9._-]+', tag):
    sys.exit('Invalid release name.')
data = base / 'data'
data.mkdir(mode=0o700, parents=True, exist_ok=True)
os.chown(data, 1000, 1000)
os.chmod(data, 0o700)
envfile = base / 'service.env'
if not envfile.exists():
    existing = json.loads(subprocess.check_output(['docker','inspect','member-area']))[0]['Config']['Env']
    public = dict(item.split('=',1) for item in existing)
    values = {
        'SUPABASE_URL':public['SUPABASE_URL'],
        'SUPABASE_ANON_KEY':public['SUPABASE_ANON_KEY'],
        'META_PUBLIC_ORIGIN':'https://login.superfuncionarios.ai',
        'META_GRAPH_VERSION':'v26.0',
        'META_APP_ID':'1191063779877265',
        'META_CONFIG_ID':'1790076762418542',
        'META_TOKEN_KEY':secrets.token_hex(32),
        'META_LOGIN_ENABLED':'0',
        'META_DB_PATH':'/data/meta.sqlite'
    }
    if any('\n' in v or '\r' in v for v in values.values()):
        sys.exit('Invalid environment value.')
    with envfile.open('x') as output:
        output.write(''.join(f'{k}={v}\n' for k,v in values.items()))
os.chmod(envfile, 0o600)
environment = dict(os.environ, META_IMAGE_TAG=tag, META_ENV_FILE=str(envfile))
current = base / 'current'
previous = None
if current.exists():
    if not current.is_symlink():
        sys.exit('Unexpected current path.')
    previous_release = current.resolve()
    if previous_release.parent != base / 'releases' or not (previous_release / 'compose.yml').is_file():
        sys.exit('Previous release cannot be verified.')
    previous = (previous_release / 'compose.yml', dict(environment, META_IMAGE_TAG=previous_release.name))
subprocess.run(['docker','build','-t',f'superfuncionarios-meta-ads:{tag}',str(release)],check=True)
activate(release / 'compose.yml', environment, previous)
config = pathlib.Path('/opt/platform/proxy/Caddyfile')
original = config.read_text()
start = original.index('login.superfuncionarios.ai {')
end = start + len('login.superfuncionarios.ai ')
depth = 0
for pos in range(end,len(original)):
    if original[pos]=='{': depth+=1
    if original[pos]=='}':
        depth-=1
        if depth==0:
            end=pos+1
            break
block = original[start:end]
if 'reverse_proxy sf-meta-ads:4186' not in block:
    old = '    reverse_proxy member-area:4174'
    if block.count(old)!=1:
        sys.exit('Unexpected login routing. No Caddy changes made.')
    route = '''    @metaAds path /integracoes/meta /integracoes/meta/*
    handle @metaAds {
        reverse_proxy sf-meta-ads:4186
    }
    handle {
        reverse_proxy member-area:4174
    }'''
    updated = original[:start]+block.replace(old,route)+original[end:]
    backup = config.with_name('Caddyfile.before-meta-ads-'+str(time.time_ns()))
    shutil.copy2(config,backup)
    try:
        # Preserve inode: this file is individually bind-mounted in edge-caddy.
        config.write_text(updated)
        subprocess.run(['docker','exec','edge-caddy','caddy','validate','--config','/etc/caddy/Caddyfile','--adapter','caddyfile'],check=True)
        subprocess.run(['docker','exec','edge-caddy','caddy','reload','--config','/etc/caddy/Caddyfile','--adapter','caddyfile'],check=True)
    except BaseException:
        config.write_text(original)
        subprocess.run(['docker','exec','edge-caddy','caddy','reload','--config','/etc/caddy/Caddyfile','--adapter','caddyfile'])
        raise
current=base/'current'
if current.exists() and not current.is_symlink(): sys.exit('Unexpected current path.')
temporary=base/f'.current-{tag}'
temporary.symlink_to(release)
temporary.replace(current)
print('Meta Ads deployed; existing member-area release preserved.')
print('Service health verified.')
