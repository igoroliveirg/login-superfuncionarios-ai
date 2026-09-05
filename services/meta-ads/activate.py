#!/usr/bin/env python3
"""Accept App Secret via stdin, validate with Meta, save root-only and activate.

Never pass the secret on the command line. Emits only a sanitized status.
Run on the VPS as root. Existing token encryption key is preserved.
"""
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request

os.umask(0o077)
base=pathlib.Path('/opt/meta-ads')
envfile=base/'service.env'
if os.geteuid()!=0:
    sys.exit('Root access required.')
secret=sys.stdin.read(128).strip()
if not re.fullmatch(r'[a-fA-F0-9]{32}',secret):
    sys.exit('Invalid App Secret format.')
original=envfile.read_text()
values=dict(line.split('=',1) for line in original.splitlines() if '=' in line and not line.startswith('#'))
app=values['META_APP_ID']
version=values['META_GRAPH_VERSION']
def request(path,params=None,token=None):
    url=f'https://graph.facebook.com/{version}/{path}'
    if params: url+='?'+urllib.parse.urlencode(params)
    headers={'Authorization':'Bearer '+token} if token else {}
    with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=20) as response:
        return json.load(response)
try:
    token=request('oauth/access_token',{'client_id':app,'client_secret':secret,'grant_type':'client_credentials'})['access_token']
    identity=request(app,{'fields':'id'},token)
    if identity.get('id')!=app: raise ValueError('Wrong app')
except Exception:
    sys.exit('Meta could not validate this App Secret. Configuration unchanged.')
values['META_APP_SECRET']=secret
values['META_LOGIN_ENABLED']='1'
def save(content):
    fd,name=tempfile.mkstemp(prefix='.env-',dir=base)
    with os.fdopen(fd,'w') as output: output.write(content)
    os.replace(name,envfile)
release=(base/'current').resolve()
environment=dict(os.environ,META_IMAGE_TAG=release.name,META_ENV_FILE=str(envfile))
command=['docker','compose','-p','sf-meta-ads','-f',str(release/'compose.yml'),'up','-d','--force-recreate']
save(''.join(f'{k}={v}\n' for k,v in values.items()))
try:
    subprocess.run(command,env=environment,check=True,capture_output=True,timeout=60)
    check=subprocess.run(['docker','exec','sf-meta-ads','node','-e',"fetch('http://127.0.0.1:4186/healthz').then(r=>r.json()).then(d=>process.exit(d.meta_ready?0:1)).catch(()=>process.exit(1))"],check=True,capture_output=True,timeout=10)
except Exception:
    save(original)
    subprocess.run(command,env=environment,capture_output=True,timeout=60)
    sys.exit('Activation failed; previous environment restored.')
print('Meta App Secret validated. Connection enabled.')
