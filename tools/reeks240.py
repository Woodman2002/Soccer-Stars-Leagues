"""Herhaal de historische duurproef uit docs/archief/verslag-2.40.md.

Gebruik python3 tools/reeks240.py AFZONDERLIJKE_MAP [LAATSTE_JAAR]
met de lokale Git-historie van 2.40. Voer dit alleen op eigen meetdata uit.
Gebruik dezelfde map en Node-versie om na de laatste meting te hervatten.
"""
import io
import os
from pathlib import Path
import subprocess
import sys
import zipfile

commit='dccdc31ceef5bfed7dee7c25cd5860ee489ea10a'

def source(name):
    return subprocess.check_output(['git','show',commit+':'+name])

def install(path,content):
    path.parent.mkdir(parents=True,exist_ok=True)
    if path.exists():
        if path.read_bytes()!=content:raise ValueError(f'Andere bron in {path}')
    else:
        with path.open('xb')as f:f.write(content)

folder=Path(sys.argv[1]).resolve()
years=int(sys.argv[2]) if len(sys.argv)>2 else 10
if years<1 or years>10:raise ValueError('Het oude verslag loopt van seizoen 1 tot en met 10.')
for path in ['tests/bundle.mjs','src/bundles.json','tools/round-pool.mjs']:
    install(folder/path,source(path))
with zipfile.ZipFile(io.BytesIO(source('Soccer-Stars-Leagues-2.40-Pages.zip')))as store:
    for name in ['world/game-worker.js','world/game-round.js']:
        install(folder/'dist/site'/name,store.read(name))
env=os.environ.copy()
env.pop('SSL_SITE',None)
subprocess.run(['flock','-n',str(folder),'node',str(Path(__file__).with_suffix('.mjs').resolve()),str(years)],cwd=folder,env=env,check=True)
