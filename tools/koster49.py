"""Pak de waarnemingen van één speler uit de eerste twee wekenblokken van 2.43."""
from hashlib import sha256
from pathlib import Path
import gzip
import json
import sys


def select(folder,player):
    events=[]
    proof={}
    for day in (0,14):
        path=folder/f'periode-2-{day}.jsonl.gz'
        with gzip.open(path,'rb') as raw:
            digest=sha256()
            for line in raw:
                digest.update(line)
                if player.encode() not in line:continue
                year,when,kind,*a=json.loads(line)
                assert year==2
                if kind in ('transactions','arrive-pre','choose'):
                    a=[[r for r in a[0] if player in r]]
                elif kind=='available':
                    a=[a[0],a[1],[r for r in a[2] if player in r],player in a[3],a[4]]
                elif kind in ('opening','deadline'):
                    clubs=[t[:6]+[[r for r in t[6] if player in r]] for t in a[2] if any(player in r for r in t[6])]
                    a=[a[0],a[1],clubs,[r for r in a[3] if player in r]]
                else:assert a[1]==player
                events.append([year,when,kind,*a])
            proof[path.name]=digest.hexdigest()
    return dict(player=player,digests=proof,events=events)


if __name__=='__main__':
    data=select(Path(sys.argv[1]),'p1er2h9s-2')
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
    sys.stdout.buffer.write(gzip.compress(raw,mtime=0))
