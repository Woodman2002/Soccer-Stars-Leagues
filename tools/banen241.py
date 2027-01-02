"""Loopbanen en vacatures volgen via twee aparte reeksen sleutels."""
from collections import Counter, defaultdict
from datetime import date, timedelta
import csv
import gzip
import json
from pathlib import Path
import sys

def opening(year):
    return (date(2025+year,7,5)-date(1970,1,1)).days

def season(day):
    y=(date(1970,1,1)+timedelta(days=day)).year-2025
    assert 0<=day-opening(y)<=172
    return y

def timing(a,b):
    if a==b:return 'die dag'
    assert a<b
    if a==opening(season(a))+172 and b==opening(season(a)+1):return 'jaarwisseling'
    return 'later'

def inspect(raw):
    assert raw['seed']==23901 and raw['version']=='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d'
    y=raw['year']
    assert len(raw['clubs'])==272 and len(raw['starts'])==y+1
    assert raw['stamp']==opening(y+1)
    jobs=[dict(r,n=i+1) for i,r in enumerate(raw['spells'])]
    assignment={(club,opening(year)+day,name) for club,year,day,name in raw['cover']}
    assert len(assignment)==len(raw['cover'])
    by_club,by_person=defaultdict(list),defaultdict(list)
    for r in jobs:
        by_club[r['c']].append(r)
        by_person[r['id']].append(r)
        assert not r.get('partial')
        assert r['start']<=r.get('end',raw['stamp'])<=raw['stamp']
        assert ('end' in r)==('why' in r)
    assert len(by_club)==272+87
    for series,k in [(by_club,'club'),(by_person,'trainer')]:
        for group in series.values():
            if k=='club':assert 'end' not in group[-1]
            for a,b in zip(group,group[1:]):
                when=timing(a['end'],b['start'])
                if k=='club':assert when!='later'
                a[k+'_volgt']=b['n']
                b[k+'_vorige']=a['n']
                a[k+'_wanneer']=when
    interim=set()
    # Read each published opening before looking at an exit reason.
    for year,start in enumerate(raw['starts'],1):
        assert start['year']==year and len(start['open'])==272
        assert {k for k,_,_ in start['open']}==set(raw['clubs'])
        for club,coach,tmp in start['open']:
            current=[r for r in by_club[club] if r['start']<=opening(year)<r.get('end',10**6)]
            assert len(current)==1 and current[0]['id']==coach,(year,club,coach,current)
            if tmp:interim.add(current[0]['n'])
    active=[r['id'] for r in jobs if 'end' not in r]
    population=active+raw['free']+raw['staff']
    assert len(active)==359 and len(population)==len(set(population))
    assert set(raw['coaches'])=={r['id'] for r in jobs if 'end' not in r and r['c'] not in raw['clubs']}
    for r in jobs:
        r['name']=raw['names'][r['id']]
        if r['c'] not in raw['clubs']:
            r['type']='bond'
            continue
        key=(r['c'],r['start'],r['name'])
        if key in assignment:
            r['type']='assistent'
            assignment.remove(key)
        else:
            r['type']='waarnemer' if r['n'] in interim else 'club'
        # A caretaker appointed on a restart can be replaced at another
        # restart. 2.41's history.js then records "Gestopt", not retirement.
        if r.get('why')=='Gestopt' and r['type']!='club':
            assert r['type']=='waarnemer' and r['club_wanneer']=='jaarwisseling'
            successor=jobs[r['club_volgt']-1]
            assert r['id']==f"R{season(r['start'])-1}{r['c']}"
            assert successor['n'] in interim and successor['id']==f"R{season(r['end'])}{r['c']}"
            assert 'trainer_volgt' not in r and r['id'] not in population
        elif r['type']!='club':assert r.get('why') in (None,'Einde interim','Pensioen')
        if r.get('why')=='Einde interim':assert r['type']!='club'
        if r.get('why')=='Pensioen':assert 'trainer_volgt' not in r and r['id'] not in population
        if r.get('why') in ('Overstap','Overstap na contract'):
            assert jobs[r['trainer_volgt']-1]['c']!=r['c']
            assert r['trainer_wanneer']==('die dag' if r['why']=='Overstap' else 'jaarwisseling')
    assert not assignment
    return jobs

def totals(raw,records):
    sums={y:Counter() for y in range(1,raw['year']+1)}
    for r in records:
        if r['type']=='bond':continue
        if 'end' in r:
            q=sums[season(r['end'])]
            if r['why']=='Ontslag':
                q['ontslag']+=1
                q['direct_vervangen' if r['club_wanneer']=='die dag' else 'volgende_opening']+=1
                if records[r['club_volgt']-1]['type']=='assistent':q['met_assistent']+=1
            if r['why']=='Einde interim':q['einde_interim']+=1
            if r['why']=='Overstap':q['overstap']+=1
            if r['why']=='Overstap na contract':q['na_contract']+=1
            if r['why']=='Pensioen':q['pensioen']+=1
        if r['type']=='assistent' and season(r['start']) in sums:
            sums[season(r['start'])]['assistent']+=1
    for y,r in sums.items():
        assert r['ontslag']==r['direct_vervangen']+r['volgende_opening']
        yield [y]+[r[k] for k in FIELDS]

FIELDS='ontslag direct_vervangen volgende_opening met_assistent overstap na_contract assistent einde_interim pensioen'.split()
if __name__=='__main__':
    source=Path(sys.argv[1])
    with gzip.open(source,'rt') as f:raw=json.load(f)
    jobs=inspect(raw)
    if len(sys.argv)>2:
        with Path(sys.argv[2]).open('w',encoding='utf-8') as out:
            for r in jobs:print(json.dumps(r,ensure_ascii=False,separators=(',',':')),file=out)
    table=csv.writer(sys.stdout,lineterminator='\n')
    table.writerow(['jaar']+FIELDS)
    table.writerows(totals(raw,jobs))
