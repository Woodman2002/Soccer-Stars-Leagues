"""Herbereken de kas bij de oude openingsstand zonder een seizoen te spelen.

Start vanuit de projectmap met python3 tools/oudekas49.py UITVOERMAP.
Vereist de twee genoemde oorspronkelijke commits in de lokale Git-historie.
Alleen de vastgelegde spelworker en bundelvolgorde worden ingelezen.
"""
import csv
import hashlib
import io
import json
from pathlib import Path
import statistics
import subprocess
import sys
import tempfile
import zipfile

releases={'2.40':'dccdc31ceef5bfed7dee7c25cd5860ee489ea10a',
          '2.41':'363bb09272d6951f9f367d74b38f03b110b285f7'}

def reconstruct(version,commit,folder):
    def source(name):
        return subprocess.check_output(['git','show',commit+':'+name])
    with zipfile.ZipFile(io.BytesIO(source(f'Soccer-Stars-Leagues-{version}-Pages.zip')))as store:
        worker=store.read('world/game-worker.js')
    position=json.loads(source('src/bundles.json'))['world/game-worker.js'].index('world/career.js')
    digest=hashlib.sha256(worker).hexdigest()
    with tempfile.TemporaryDirectory()as tmp:
        path=Path(tmp)/'opening.mjs'
        path.write_bytes(b'globalThis.self={};\n'+worker+b'\nconst C=module'+str(position).encode()+b""";
const w=C.createWorld('c0',23901);
w.perHalf=20;
if(w.day!==0||w.year!==1||w.club!=='c0'||w.seed!==23901)throw Error('Andere opening');
console.log(JSON.stringify(Object.values(w.teams).map(t=>[t.id,t.name,t.country,t.division+1,Math.round(t.cash*1000)])));""")
        teams=json.loads(subprocess.check_output(['node',path]))
    assert len(teams)==len({t[0]for t in teams})==272
    with (folder/f'opening-{version}.csv').open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['id','club','land','klasse','openingskas'])
        writer.writerows(teams)
    cash=sorted(t[4]for t in teams)
    return dict(versie=version,commit=commit,worker=digest,seed=23901,club='c0',clubs=len(cash),
        bedrag=sum(cash),negatief=sum(x<0 for x in cash),minimum=cash[0],mediaan=statistics.median(cash),maximum=cash[-1],
        tien_rijkste=sum(cash[-10:]),positief=sum(max(0,x)for x in cash))

if __name__=='__main__':
    folder=Path(sys.argv[1])
    folder.mkdir(parents=True,exist_ok=True)
    stats=[reconstruct(v,c,folder)for v,c in releases.items()]
    (folder/'historisch.json').write_text(json.dumps(stats,indent=2)+'\n')
    print(stats)
