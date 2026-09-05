#!/usr/bin/env python3
"""Select the verified user-token login configuration; no secrets are printed."""
import os,pathlib,tempfile
os.umask(0o077)
path=pathlib.Path('/opt/meta-ads/service.env')
text=path.read_text()
lines=text.splitlines()
current=[line.split('=',1)[1] for line in lines if line.startswith('META_CONFIG_ID=')]
if current not in (['1790076762418542'],['1770321157341816']):
    raise SystemExit('Unexpected login configuration; no change made.')
updated='\n'.join('META_CONFIG_ID=1770321157341816' if line.startswith('META_CONFIG_ID=') else line for line in lines)+'\n'
fd,name=tempfile.mkstemp(prefix='.env-owner-',dir=path.parent)
with os.fdopen(fd,'w') as output:output.write(updated)
os.replace(name,path)
print('User-token login configuration selected. Restart required.')
