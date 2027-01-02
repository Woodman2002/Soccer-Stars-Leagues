"""Herhaalbeoordelingen naast de oorspronkelijke tellers van markt44, met eigen jaarscheiding."""
from pathlib import Path
from collections import Counter,defaultdict
import csv,gzip,json,sys

def read(path):
    with path.open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))

def analyse(sim,book,out):
    out.mkdir(exist_ok=True,parents=True)
    jobs=read(book/'markt44-trechter.csv')
    clubs={r['club']:r['naam']for r in jobs}
    years={int(r['seizoen']) for r in jobs}
    keys='plays fee duration proposedWeekly proposedSigning rejection reason role accepted'.split()
    counts=defaultdict(Counter)
    details={}
    for y in sorted(years):
        prev={}
        for n in [y,y+1]:
            with gzip.open(sim/f'season-{n}-events.jsonl.gz','rb')as f:
                for s in f:
                    if n!=y and b'"year":'+str(n).encode()+b',' in s[:20] and b'"day":0,' not in s[:40]:break
                    if b'"event":"negotiation"' not in s[:100]:continue
                    a=json.loads(s)
                    if a['year']!=y or a.get('club')not in clubs:continue
                    t,p=a['club'],a['player']
                    c=counts[y,t]
                    c['verkenning']+=1
                    c['positief']+=int(a['accepted'])
                    b=prev.get((t,p))
                    prev[t,p]=a
                    if not b:
                        c['uniek']+=1
                        continue
                    c['herhaald']+=1
                    later=a['day']!=b['day']
                    c['latere_dag']+=later
                    if a['accepted'] and not b['accepted']:
                        c['nee_naar_ja']+=1
                        c['omslag_later']+=later
                        details.setdefault((y,'omslag'if later else 'variant'),[b,a])
                    if any(a.get(k)!=b.get(k)for k in keys):continue
                    c['gelijk']+=1
                    if a['cash']!=b['cash']:continue
                    c['gelijk_en_zelfde_kas']+=1
                    c['zelfde_later']+=later
                    # Geen aanname over de geldigheid van een oud contact.
                    risk=[]
                    for label,fields in [('rapport',['report']),('voorwaarden',['guaranteed','weekly','years','signing','opening']),('contract',['contract','previous','reference'])]:
                        if any(a.get(k)!=b.get(k)for k in fields):risk.append(label)
                    if set(a['alternatives'])!=set(b['alternatives']):risk.append('contacten')
                    c.update(risk)
                    c['extra_informatie']+=bool(risk)
                    if not risk:
                        c['zelfde_later_zonder_signaal']+=later
                        c['zelfde_dag_zonder_signaal']+=not later
                        c['vroeg_afgewezen']+=a.get('proposedWeekly')is None
                    if later:details.setdefault((y,' '.join(risk)or 'gelijk'),[b,a])
    for r in jobs:
        c=counts[int(r['seizoen']),r['club']]
        for k in ['verkenning','positief','uniek','herhaald','nee_naar_ja','gelijk','gelijk_en_zelfde_kas']:
            assert c[k]==int(r[k]),(r['seizoen'],r['club'],k,c[k],r[k])
    fields=sorted({k for c in counts.values()for k in c})
    with (out/'heroverweging.csv').open('w',encoding='utf-8-sig',newline='')as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['seizoen','club','naam']+fields)
        for (y,t),c in sorted(counts.items()):
            writer.writerow([y,t,clubs[t]]+[c[k] for k in fields])
    (out/'voorbeelden.json').write_text(json.dumps(list(details.values()),ensure_ascii=False,indent=1)+'\n')
    print(sum(counts.values(),Counter()))
if __name__=='__main__':analyse(*map(Path,sys.argv[1:]))
