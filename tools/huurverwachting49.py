"""Vergelijk de eerdere en nieuwe beoordeling, daarna de inzet bij de echte huurder."""
import csv
import gzip
import json
from pathlib import Path
import sys
from statistics import median


def export(path, rows):
    with path.open('w', encoding='utf8', newline='') as stream:
        writer=csv.DictWriter(stream, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def run(oud, nieuw, reeks, out):
    if not __debug__:
        raise RuntimeError('Controles zijn nodig. Draai zonder -O.')
    out.mkdir(exist_ok=True, parents=True)
    keuzes, versies = [], []
    for label, src in [('eerder',oud),('huidig',nieuw)]:
        obj=json.loads(src.read_bytes())
        assert obj['seed']==23901
        versies.append(obj['build'])
        rows=obj['data']
        for r in rows:
            assert all(0<=r[k]<=1 for k in ('share','expected','future'))
            assert len(r['missed'])==r['count']-1
            crossed=sum(goal>0 and before>=goal>after for _,_,_,goal,before,after in r['missed'])
            lost=sum(max(0,min(before,goal)-after) for _,_,_,goal,before,after in r['missed'])
            keuzes.append(dict(versie=label,club=r['club'],dag=r['day'],speler=r['player'],id=r['loan'],
              verhuurder=r['from'],leeftijd=r['age'],kosten=round(1000*r['fee']),loonpercentage=100*r['share'],
              eigen_voor=r['own'],huur_voor=r['count']-1,huur_na_markt=r['finalCount'],
              inschatting=r['grade'],achteraf=r['rating'],doel=r['goal'],
              verwacht=round(100*r['expected'],3),na_markt=round(100*r['future'],3),
              onder_doel=int(100*r['future']<r['goal']),geraakt=crossed,
              verdrongen_per_negentig=round(lost*90,3)))
        sel=[x for x in keuzes if x['versie']==label]
        print(label,len(sel),len(set(x['club'] for x in sel)),sum(x['kosten'] for x in sel),
              sum(x['doel']>0 for x in sel),sum(x['onder_doel'] for x in sel),
              sum(x['geraakt']>0 for x in sel),sum(x['geraakt'] for x in sel),
              sum(x['verdrongen_per_negentig']>0 for x in sel))
    assert versies[0]!=versies[1]
    export(out/'keuzes.csv',keuzes)
    (out/'versies.txt').write_text('\n'.join(versies)+'\n')
    contracten={r['loan']:r for r in rows}
    assert len(contracten)==len(rows)
    def read(path):
        with gzip.open(path) as f:
            result=json.load(f)
        assert result['build']==versies[1] and result['seed']==23901
        return result
    begin=read(reeks/'1-27.json.gz')
    assert set(contracten)=={p['id'] for p in begin['loans']}
    elke, totaal, ander, laatste = [], [], {}, {}
    for path in sorted(reeks.glob('1-*.json.gz'),key=lambda a:(int(a.name.split('-')[1].split('.')[0]),'slot' in a.name)):
        end=read(path)
        if end['day']<27:
            continue
        huidig={(x['club'],x['id']):x for x in end['loans']}
        clubs={x['id']:x for x in end['clubs']}
        for i,event in end['settled']:
            key=(event[3] if event[2]=='Koopoptie' else event[5],i)
            ander.setdefault(key,event)
        moment=[]
        for i,contract in contracten.items():
            club=contract['id']
            t=clubs[club]
            goal=contract['goal']
            key=(club,i)
            if key in ander:
                e=ander[key]
                target,minutes,available,change,reason,*extra=e[6]
                assert goal==target
                refund=extra[2] if len(extra)>2 else 0
                settled=e[1]
            elif key in huidig:
                p=huidig[key]
                assert p['owner']==next(x['id'] for x in clubs.values() if x['name']==contract['from'])
                assert round(p['target']*100)==goal and p['fee']==contract['fee']
                available,minutes,change=p['available'],p['minutes'],p['change']
                reason,refund,settled='actief',0,None
            else:
                raise ValueError(f'Geen afloop bij {key} op dag {end["day"]}')
            assert available>=0 and minutes>=0
            if key in laatste:
                prev=laatste[key]
                assert minutes>=prev['minuten'] and available>=prev['inzetbaar']
            row=dict(dag=end['day'],slot=int(end['finished']),club=t['name'],id=i,speler=contract['player'],
                     status=reason,afloop=settled,doel=goal,inzetbaar=available,minuten=minutes,
                     gespeeld_procent=round(100*minutes/available,3) if available else None,
                     onder_doel=int(goal>0 and 100*minutes<goal*available) if available else None,
                     verschil_rating=change,verrekening=round(refund*1000),eigen=t['own'],selectie=t['size'])
            moment.append(row)
            laatste[key]=row
        elke.extend(moment)
        known=[x for x in moment if x['inzetbaar']]
        totaal.append(dict(dag=end['day'],slot=int(end['finished']),wedstrijden=end['games'],
                           met_kans=len(known),met_doel=sum(x['doel']>0 for x in known),
                           doel_gemist=sum(x['onder_doel'] for x in known),
                           mediaan_aandeel=round(median(x['gespeeld_procent'] for x in known),4) if known else None,
                           geen_minuten=sum(x['minuten']==0 for x in known),
                           afgelopen=sum(x['status']!='actief' for x in moment),
                           huurlingen_clubs=len(end['loans']),clubs_onder_zeven=sum(c['size']<7 for c in clubs.values()),
                           inzetbaar_onder_zeven=sum(c['ready']<7 for c in clubs.values())))
    if (reeks/'2-0.json.gz').is_file():
        teams=read(reeks/'2-0.json.gz')['clubs']
        mapping={i:t['id'] for t in teams for i in t['roster']}
        club={t['id']:t for t in teams}
        export(out/'vervolg.csv',[dict(id=i,speler=r['player'],club=r['club'],volgende_club=mapping.get(i),
            eigen_na_markt=r['finalSize']-r['finalCount'],eigen_volgend=club[r['id']]['own'],
            zelfde_club=int(mapping.get(i)==r['id'])) for i,r in contracten.items()])
    export(out/'momenten.csv',totaal)
    (out/'minuten.jsonl.gz').write_bytes(gzip.compress(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in elke).encode(),mtime=0))
    print(totaal[-1])


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
