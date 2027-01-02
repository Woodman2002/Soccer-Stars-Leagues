"""Vergelijk de huurafrekening per speler met de echte opstellingen, ook bij nul minuten."""
import csv
import gzip
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path


def take(root,name):
    with gzip.open(root/name) as f:
        return json.load(f)


def write(root,stem,rows,cols):
    with (root/(stem+'.csv')).open('w',newline='') as f:
        w=csv.writer(f,delimiter=';',lineterminator='\n')
        w.writerow(cols.split())
        w.writerows(rows)


def chance(p,entries,duel,side,duration):
    if 'minutes' not in p:return 0
    idx=entries.index(p)
    injuries=[i for i in duel.get('injuries',[]) if i['s']==side and i['id']==idx and i['severity']==3]
    if not injuries:return duration
    assert len(injuries)==1 and injuries[0]['name']==p['name']
    # Stop bij het uitvallen. De tijd op de bank vóór een invalbeurt telt ook mee.
    # De beeldklok kapt seconden af. Tel de geregistreerde tijd van de voorgangers.
    current=p
    start=0
    for _ in entries:
        if current['start']:
            assert start+p['minutes']<=duration+1e-6
            return min(duration,start+p['minutes'])
        changes=[c for c in duel['changes'] if c['side']==side and current['name'] in c['into']]
        assert len(changes)==1
        c=changes[0]
        if len(c['out'])!=1:
            # Gelijktijdig gewisselde basisspelers hebben dezelfde inzetduur.
            before=[q for q in entries if q['name'] in c['out']]
            assert all(q['start'] for q in before) and len({q['minutes'] for q in before})==1
            return start+before[0]['minutes']+p['minutes']
        previous=[q for q in entries if q['name']==c['out'][0]]
        assert len(previous)==1
        current=previous[0]
        start+=current['minutes']
    raise AssertionError('Geen begin van de wisselreeks')


def year(root,y,raw):
    current=take(root,f'season-{y}-lineups.json.gz')
    y0=take(root,f'season-{y}-opening.json.gz')
    y1=take(root,f'season-{y}-after-window.json.gz')
    assert all(v['year']==y and v['seed']==raw['seed'] and v['build']==raw['build'] for v in (current,y0,y1))
    by_id={k:t['name'] for k,t in y1['clubs'].items()}
    assert len(by_id)==272
    thin=[]
    players=defaultdict(list)
    duels=take(root,f'duels-{y}.json.gz')
    assert duels['year']==y and duels['build']==raw['build']
    games={q['id']:q for q in duels['results']}
    for g in current['games']:
        f=games[g['id']]
        assert [f['h'],f['a']]==[t['club'] for t in g['teams']]
        duration=120 if max(sum(p['minutes'] for p in t['entries']) for t in g['teams'])>450.0001 else 90
        for side,t in enumerate(g['teams']):
            k=t['club']
            registered=t['registered']
            entries=t['entries']
            absent=t['unavailable']
            assert len(entries)==5+t['bench'] and len(entries)+len(absent)==registered
            assert len(set(p['id'] for p in entries+absent))==registered
            on_loan=sum(p['owner']!=k for p in entries+absent)
            if t['bench']<2:
                counts=Counter(a for p in absent for a in ('duty','injured','suspended') if p.get(a))
                assert all(any(p.get(a) for a in ('duty','injured','suspended')) for p in absent)
                thin.append([y,g['day'],g['id'],k,by_id[k],g['type'],len(y0['clubs'][k]['roster']),
                             len(y1['clubs'][k]['roster']),registered,t['bench'],on_loan,len(t['away']),
                             len(absent),counts['duty'],counts['injured'],counts['suspended'],
                             ', '.join(p['name'] for p in absent)])
            for p in entries+absent:
                if p['owner']==k:continue
                ready='minutes' in p
                a=p['minutes'] if ready else 0
                above=sum(q['effective']>p['effective'] for q in entries) if ready else None
                eligible=chance(p,entries,f,side,duration)
                players[k,p['id'],p['owner']].append((g['day'],eligible,a,
                    int(bool(p.get('start'))),above,int(p.get('rested',False)),int(ready and eligible<duration-1e-6)))
    return by_id,players,thin


def inspect(case,rows):
    start=int(case['start'])
    stop=int(case['afloop'] or 999)
    # Na afloop op dezelfde dag tellen alleen waargenomen minuten bij de oude eigenaar.
    seq=[r for r in rows if start<=r[0]<=stop]
    assert len(seq)==len(rows), (case,rows)
    available=sum(r[1] for r in seq)
    actual=sum(r[2] for r in seq)
    assert abs(available-float(case['inzetbaar']))<.00001, (case,seq)
    assert abs(actual-float(case['minuten']))<.00001, (case,seq)
    target=int(case['doel'])
    missed=int(case['gemist']) if case['gemist'] else None
    assert missed==(int(100*actual<target*available) if available and target else None)
    ready=[r for r in seq if r[1]]
    started=sum(r[3] for r in ready)
    sub=sum(1 for r in ready if not r[3] and r[2]>0)
    unused=len(ready)-started-sub
    return [len(seq)-len(ready),len(ready),started,sub,unused,sum(r[4]>=5 for r in ready),
            sum(r[4]>=5 and not r[3] for r in ready),sum(r[4]<5 and not r[3] for r in ready),
            target,available,round(actual,6),round(max(0,target*available/100-actual),6),missed,
            sum(r[5] for r in ready),sum(r[6] for r in seq),
            sum(r[3] and r[2]<r[1]-1e-6 for r in ready),
            round(sum(r[1]-r[2] for r in ready if r[3]),6),
            round(sum(r[1]-r[2] for r in ready if not r[3]),6)]


def run(root,report,out):
    if not __debug__:raise ValueError('Gebruik geen -O')
    out.mkdir(exist_ok=True,parents=True)
    data=json.loads((root/'jaren.json').read_text())
    with (report/'afspraken.csv').open() as f:cases=list(csv.DictReader(f))
    with (report/'jaren.csv').open() as f:periods=list(csv.DictReader(f))
    assert len(periods)==data['year']-1
    thin=[]
    promises=[]
    for y,h in enumerate(periods,1):
        assert y==int(h['jaar'])
        names,players,narrow=year(root,y,data)
        thin.extend(narrow)
        deals=[c for c in cases if int(c['jaar'])==y]
        assert len(deals)==int(h['huur'])
        for c in deals:
            k=c['club'],c['id'],c['verhuurder']
            promises.append([y,k[0],names[k[0]],k[1],c['speler'],k[2],names.get(k[2],k[2]),
                             *inspect(c,players.get(k,[])),c['eindreden'],c['vervolg']])
        assert sum(1 for c in deals if c['gemist']=='1')==int(h['gemist'])
    assert len(cases)==len(promises)
    write(out,'smalle-bank',thin,'jaar dag duel club naam reeks start zomer aanwezig bank gehuurd verhuurd afwezig interland blessure schorsing ontbrekend')
    write(out,'huurinzet',promises,'jaar club naam id speler eigenaar verhuurder niet_inzetbaar inzetbaar basis ingevallen niet_ingevallen minstens_vijf_sterker reserve_vijf_sterker reserve_minder_dan_vijf_sterker doel_percentage kans_minuten gespeeld_minuten tekort_minuten gemist rust_of_roulatie uitval_tijdens gewisselde_starts tijd_gemist_basis tijd_gemist_bank eindreden vervolg')
    print(len(periods),'seizoenen,',len(cases),'afrekeningen,',len(thin),'opstellingen met minder dan twee reserves')


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
