"""Formele belangstelling en onderhandelingen voor twee vooraf gekozen clubs.
Gebruik het oorspronkelijke archief met de opnamen en het clubnummer.
"""
import json,gzip,sys
from pathlib import Path

def read(path,key):
    with gzip.open(path / key) as s:
        return json.load(s)

def inspect(src,out,start,end,clubs):
    candidates=set(clubs)
    for y in range(start,end+1):
        book=read(src,f'season-{y}-opening.json.gz')
        assert (book['year'],book['seed'])==(y,23901)
        rows=[]
        needles=[b'"'+id.encode()+b'"' for id in candidates]
        with gzip.open(src/f'season-{y}-events.jsonl.gz') as fp:
            for raw in fp:
                if not any(k in raw for k in needles): continue
                x=json.loads(raw)
                if x['year']!=y: continue
                if x['event'] in {'signed','pre-arrival','retention','renewal','transfer-proposal','pre-offer','pre-decision','loan-list'}:
                    rows.append(x)
        (out/f'vragen-{y}.json').write_text(json.dumps(dict(build=book['build'],year=y,seed=book['seed'],clubs=clubs,rows=rows)))
        print(y,len(rows),flush=True)

if __name__=='__main__':
    src,out,start,end,*clubs=sys.argv[1:]
    assert clubs
    inspect(Path(src),Path(out),int(start),int(end),clubs)
