"""Combineer de feitelijke inschrijving met alternatieve offertes op de ochtend.

python3 tools/basisvijf49.py SIM BRONNEN VERGELIJKING OFFERTES UIT
Gebruik respectievelijk de uitvoer van simulate, economie44, geldverloop49 en
basisvijf49.mjs. Deze rapportage wijzigt geen save en neemt geen beslissingen.
"""
import argparse
import gzip
import json
from collections import defaultdict, Counter
from pathlib import Path
from statistics import median
from math import floor
from geldverloop49 import rows,write

def euro(n):
    return floor(n+.5+1e-7)

def amount(p):
    return 52*p.get('rawWeek',p['week'])+p['sign']

def five(group, ranked=False):
    if len(group)<5:return None
    if not ranked:group=sorted(group,key=amount)
    return euro(sum(map(amount,group[:5])))

def observation(m,club):
    own,off=m['own'],m['options']
    assert len(own)==m['group'] and max(0,5-len(own))==m['missing']
    assert len({p['id']for p in own+off})==len(own+off)
    assert sum(m['reasons'].values())+len(off)==m['free']+m['school']
    assert all(m['day']<=p['due']<=17 and p['week']>0 and p['sign']>=0 for p in off)
    free=[p for p in off if p['kind']=='vrij']
    youth=[p for p in off if p['kind']=='jeugd']
    mix=m['combined']
    assert bool(mix)==bool(free) and len(free)+len(youth)==len(off)
    if mix:
        assert mix['ids']==[p['id'] for p in free[:5]]
    margin=club['regulier']+club['spelersloon']
    assert margin==club['baten']-club['lasten']+club['spelersloon']
    cheapest=five(own)
    external=five(free) if mix and mix['ok'] else None
    return dict(jaar=m['year'],id=m['id'],club=m['club'],dag=m['day'],kas=m['cash'],
        verbod=int(m['watch']>=6),voorzieningen=int(m['venue']),huur=m['rent'],service=m['service'],
        verwacht=m['group'],fit17=club['fit17'],baten=club['baten'],zonder_spelersloon=margin,
        vijf_in_sportieve_volgorde=five(own,True),vijf_laagste_loonsom=cheapest,
        saldo_bij_laagste=None if cheapest is None else margin-cheapest,
        vrije_pool=m['free'],zonder_belangstelling=m['reasons'].get('geen belangstelling',0),
        geen_tijdige_reactie=m['reasons'].get('geen tijdige reactie',0),vrij_los=len(free),
        jeugd_pool=m['school'],jeugd_los=len(youth),goedkoopste_los=euro(amount(off[0])) if off else None,
        groep_vrij=len(mix['ids']) if mix else 0,groep_past=int(mix['ok']) if mix else None,
        groep_redenen=mix.get('reason') or mix.get('warning') if mix else None,
        vijf_vrije_offertes=external,
        saldo_bij_vijf_vrije=None if external is None else margin-external)

def trace(sim,years):
    for year in years:
        with gzip.open(sim/f'continuity-{year}.jsonl.gz','rt') as f:
            for line in f:
                x=json.loads(line)
                if x[0]==year and x[1]<=17 and x[2] in ('opening','day','registration'):
                    yield x

def verify(raw,clubs):
    grouped=defaultdict(list)
    for x in raw:grouped[x[0],x[3]].append(x)
    assert grouped.keys()==clubs.keys()
    events=[]
    for key,seq in grouped.items():
        rec=clubs[key]
        start,=[x for x in seq if x[2]=='opening']
        end,=[x for x in seq if x[2]=='registration']
        assert start[1]==0 and end[1]==17
        for x,fit,ban in [(start,'fit_open','verbod_open'),(end,'fit17','verbod17')]:
            assert rec[fit]==x[10]==sum(p[5] for p in x[21]),key
            assert rec[ban]==int(x[8]>=6),key
            assert len({p[0]for p in x[21]})==len(x[21]),key
        if not (rec['verbod_open'] or rec['verbod17'] or min(start[10],end[10])<5 or not rec['duels']):continue
        for x in seq:
            events.append(dict(jaar=x[0],id=x[3],club=rec['club'],dag=x[1],moment=x[2],kas=euro(1000*x[4]),
                loon_spelers=euro(1000*x[5]),loon_trainer=euro(1000*x[6]),toezicht=x[8],verbod=int(x[8]>=6),
                fit=x[10],eigen_doorlopend=x[11],huur=sum(bool(p[4])for p in x[21]) if x[21] is not None else None,
                wacht_op_inschrijving=int(x[9]),duels=rec['duels'],uitspraak=rec['jaarbesluit']))
    return events

def index(items,label):
    d={(r[label],r['id']):r for r in items}
    assert d and len(items)==len(d),'Dubbele clubs of lege bron'
    return d

def mornings(sim,clubs,samples):
    # De markt gaat vóór de inschrijving open. De later gespeelde klasse
    # kan al op dezelfde dag veranderen. Controleer beide ochtendopnamen.
    assert len({m['source']for m in samples})==len({m['build']for m in samples})==1
    seen=Counter((m['year'],m['id'],m['day'])for m in samples)
    want=Counter((y,k,d)for (y,k),r in clubs.items()if r['opening_klasse']==5 for d in (0,17))
    assert seen==want,'Ontbrekende, dubbele of onverwachte offerte'
    daybooks={}
    for y,d in sorted({(y,d)for y,k,d in want}):
        with gzip.open(sim/f'wacht-{y}-{d}.json.gz','rt')as f:book=json.load(f)
        assert (book['year'],book['day'],book['registered'])==(y,d,False)
        group=[x for x in book['clubs']if x['d']==4]
        assert Counter(x['id']for x in group)==Counter(k for j,k,h in want if j==y and h==d)
        for x in group:
            daybooks[y,x['id'],d]=book['build'],x['name'],euro(1000*x['cash']),x['ban']
    for m in samples:
        key=m['year'],m['id'],m['day']
        assert daybooks[key]==(m['source'],m['club'],m['cash'],m['watch']>=6),key

def analyse(sim,basis,results,quotes,out):
    evidence=index(rows(basis/'clubjaren44.csv'),'S')
    clubs=index(rows(results/'clubs.csv'),'jaar')
    assert clubs.keys()==evidence.keys()
    years=sorted({y for y,k in clubs})
    events=verify(trace(sim,years),evidence)
    pop=[]
    for ban in (1,0):
        for short in (True,False):
            group=[r for r in evidence.values() if r['verbod_open']==ban and (r['fit17']<5)==short]
            pop.append(dict(verbod=ban,fit17='<5' if short else '5+',clubjaren=len(group),
                geen_duel=sum(not r['duels']for r in group),failliet=sum(r['failliet'] for r in group),
                opgeheven=sum(not r['verbod17']for r in group)if ban else None,
                alsnog_verbod=sum(r['verbod17']for r in group)if not ban else None))
    assert sum(r['clubjaren']for r in pop)==len(evidence)
    with quotes.open()as f:samples=list(map(json.loads,f))
    mornings(sim,clubs,samples)
    data=[]
    for m in samples:
        key=m['year'],m['id']
        r=clubs[key]
        assert m['club']==r['club']==evidence[key]['club']
        assert r['fit17']==evidence[key]['fit17']
        if not m['day']:
            assert m['cash']==r.get('kas_dag0',r['kas_open']) and int(m['watch']>=6)==evidence[key]['verbod_open'],key
        data.append(observation(m,r))
    out.mkdir(exist_ok=True,parents=True)
    for name,group in [('kruistelling',pop),('verloop',events),('wachtmarkt',data)]:write(out/(name+'.csv'),group)
    with (out/'offertes.jsonl.gz').open('wb') as f:
        f.write(gzip.compress(quotes.read_bytes(),mtime=0))
    print(len(evidence),'clubjaren',len(events),'stappen',len(samples),'ochtenden')
    for day in (0,17):
        part=[r for r in data if r['dag']==day]
        print('dag',day,'vrije spelers, jeugd, passen als groep, vijf als groep',
              sum(r['vrij_los']for r in part),sum(r['jeugd_los']for r in part),
              sum(r['groep_past']==1 for r in part),sum(r['vijf_vrije_offertes'] is not None for r in part))
        for field in ('zonder_spelersloon','saldo_bij_laagste','saldo_bij_vijf_vrije'):
            vals=[r[field]for r in part if r[field] is not None]
            print(field,len(vals),'tekort',sum(v<0 for v in vals),'mediaan',median(vals) if vals else None)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('sim','basis','results','quotes','out'):p.add_argument(k,type=Path)
    analyse(**vars(p.parse_args()))
