"""Vergelijk de eerste keuze van een leerling met latere waarnemingen van een eerdere bieder."""
import csv,json,gzip,sys
from collections import Counter,defaultdict
from pathlib import Path
targets={'p19nxo09-3':'Jorge Blanco','p239vpq-2':'Lewis Johnson','p1djptbq-2':'Nacho Castro'}
def study(source,records,out):
    out.mkdir(exist_ok=True,parents=True)
    data={p:dict(name=name,study=[],events=[],transactions=[],contracts=[]) for p,name in targets.items()}
    for filename,key in [('transacties','transactions'),('afspraken','contracts')]:
        with (records/f'markt43-{filename}.csv').open(encoding='utf-8-sig',newline='')as f:
            for a in csv.DictReader(f,delimiter=';'):
                if a['speler'] in data:
                    assert a['naam']==targets[a['speler']]
                    data[a['speler']][key].append(a)
    for yr in range(1,5):
        with gzip.open(source/f'spelers44-{yr}.jsonl.gz','rb')as f:
            for row in map(json.loads,f):
                y,d,event,p,*r=row
                if event=='debuut':p=r[0]
                if not isinstance(p,str) or p not in targets:continue
                if event in ['leerling','bod','keuze','antwoord','debuut','terugbellen','groei']:data[p]['study'].append(row)
        labels={pid.encode() for pid in targets}
        with gzip.open(source/f'season-{yr}-events.jsonl.gz','rb')as f:
            for s in f:
                if not any(pid in s[:210]for pid in labels):continue
                a=json.loads(s)
                p=a.get('player')
                if p not in data:continue
                if a['event']in ('follow','fee-opening'):
                    if (p,a.get('club'))not in (('p19nxo09-3','c108'),('p239vpq-2','c185'),('p1djptbq-2','c125')):continue
                if a['event'] in ['follow','fee-opening','negotiation','signed','transfer-proposal','pre-decision','pre-arrival','free-proposal','retention','renewal']:
                    data[p]['events'].append(a)
    for p,r in data.items():
        print(r['name'],Counter(e['event']for e in r['events']))
        print([(e[0],e[-3:]) for e in r['study']if e[2]=='groei'])
    (out/'spelers.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
if __name__=='__main__':study(*map(Path,sys.argv[1:]))
