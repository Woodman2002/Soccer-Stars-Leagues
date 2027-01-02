"""Vergelijk twee onafhankelijke spelprocessen per startwaarde. Draai bankstart49.mjs eerst."""
from argparse import ArgumentParser
import csv
import json
from pathlib import Path


def load(data,seed,side):
    path=data/f'bank-{side}-{seed}.jsonl'
    records=[json.loads(line) for line in path.read_text().splitlines()]
    assert [r['day'] for r in records]==[0,1,7,14,17,18,27]
    build=records[0]['build']
    for r in records:
        assert r['seed']==seed and r['build']==build and r['perHalf']==20
        teams={c[0]:c for c in r['clubs']}
        assert len(teams)==len(r['clubs'])==272
        assert all(c[3]==len(c[9]) and 0<=c[4]<=c[3] for c in teams.values())
        r['clubs']=teams
    return records


def collect(data,seeds):
    builds={}
    totals=[]
    changes=[]
    for seed in seeds:
        before,after=[load(data,seed,s) for s in ('voor','na')]
        assert before[0]['clubs']==after[0]['clubs']
        start=before[0]['clubs']
        for left,right in zip(before,after,strict=True):
            day=left['day']
            for side,r in [('voor',left),('na',right)]:
                assert builds.setdefault(side,r['build'])==r['build']
                assert start.keys()==r['clubs'].keys()
                teams=list(r['clubs'].values())
                totals.append(dict(startwaarde=seed,dag=day,versie=side,
                    contracten=sum(c[3] for c in teams),
                    onder_vijf=sum(c[3]<5 for c in teams),onder_zeven=sum(c[3]<7 for c in teams),
                    zeven=sum(c[3]==7 for c in teams),breder=sum(c[3]>7 for c in teams),
                    inzetbaar_onder_vijf=sum(c[4]<5 for c in teams),
                    inzetbaar_onder_zeven=sum(c[4]<7 for c in teams),
                    inzetbaar_zeven=sum(c[4]==7 for c in teams),inzetbaar_breder=sum(c[4]>7 for c in teams),
                    nieuw=sum(len(set(c[9])-set(start[c[0]][9])) for c in teams),
                    weg=sum(len(set(start[c[0]][9])-set(c[9])) for c in teams),
                    loon_open=sum(c[7] for c in teams),clubs_met_achterstand=sum(c[7]>0 for c in teams)))
                t=totals[-1]
                assert t['contracten']==sum(c[3] for c in start.values())+t['nieuw']-t['weg']
                assert t['onder_zeven']+t['zeven']+t['breder']==272
                assert t['inzetbaar_onder_zeven']+t['inzetbaar_zeven']+t['inzetbaar_breder']==272
            grouping=dict(startwaarde=seed,dag=day)
            for i,c in left['clubs'].items():
                other=right['clubs'][i]
                assert c[:2]==other[:2]
                if c[2:9]==other[2:9] and set(c[9])==set(other[9]):continue
                changes.append(dict(**grouping,id=i,club=c[1],start=start[i][3],
                    voor=c[3],na=other[3],fit_voor=c[4],fit_na=other[4],
                    andere_selectie=int(set(c[9])!=set(other[9])),ander_niveau=int(c[2]!=other[2]),
                    kas_voor=c[5],kas_na=other[5],loon_selectie_voor=c[6],loon_selectie_na=other[6],
                    open_voor=c[7],open_na=other[7],lopend_voor=c[8],lopend_na=other[8]))
    print(builds)
    return totals,changes


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('data',type=Path)
    parser.add_argument('out',type=Path)
    parser.add_argument('seeds',type=int,nargs='+')
    args=parser.parse_args()
    assert len(set(args.seeds))==len(args.seeds)
    totals,changes=collect(args.data,args.seeds)
    args.out.mkdir(exist_ok=True,parents=True)
    for name,rows in [('standen',totals),('verschillen',changes)]:
        with (args.out/(name+'.csv')).open('w',newline='') as stream:
            if rows:
                out=csv.DictWriter(stream,rows[0],delimiter=';',lineterminator='\n')
                out.writeheader()
                out.writerows(rows)
    for r in totals:
        if r['dag'] in (0,18,27):
            print(*(r[k] for k in ('startwaarde','dag','versie','onder_zeven','zeven','breder','inzetbaar_onder_zeven','nieuw','weg','clubs_met_achterstand')))
    for day in sorted({r['dag'] for r in totals}):
        rows=[r for r in changes if r['dag']==day]
        print(day,len(rows),sum(r['andere_selectie'] for r in rows),
              sum(r['na']>r['voor'] for r in rows),sum(r['na']<r['voor'] for r in rows))


if __name__=='__main__':
    main()
