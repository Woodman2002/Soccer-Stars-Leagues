"""Dezelfde clubplaatsen op drie openingen. Volg ook verdwenen en teruggekeerde clubs."""
import csv
import gzip
import sys
from pathlib import Path
from statistics import mean, pstdev
from huurbreedte257 import band, quality, stats, save

ROOT=Path(__file__).resolve().parents[1]/'docs/meting-3.0/duur257'


def run(root, out):
    if not __debug__:
        raise RuntimeError('Voer alle controles uit, zonder -O.')
    out.mkdir(exist_ok=True,parents=True)
    with (ROOT/'breedte/clubs.csv').open() as f:
        check={(int(r['jaar']),r['id']):r for r in csv.DictReader(f,delimiter=';')}
    with gzip.open(ROOT/'kalender/verloop.csv.gz','rt') as f:
        table={(int(r['jaar']),r['club'],r['fase']):r for r in csv.DictReader(f,delimiter=';')}
    openings={y:stats(root,y,'opening') for y in range(1,12)}
    ids=list(openings[1])
    first, history, missing, rows = {}, [], {}, []
    for y,clubs in openings.items():
        assert set(ids)==set(clubs)
        observed=set()
        for i in ids:
            team=clubs[i]
            assert team['name']==openings[1][i]['name']
            for p in team['roster']:
                assert p['id'] not in observed and not p.get('owner')
                observed.add(p['id'])
                first.setdefault(p['id'],y)
            if team['quality'] is None:
                missing.setdefault(i,[]).append(y)
    def full(y,i):
        return openings[y][i]['quality'] is not None
    fixed={i for i in ids if all(full(y,i) for y in (1,6,11))}
    stable={i for i in fixed if check[1,i]['ooit_failliet']=='0'}
    always={i for i in stable if i not in missing and all(table[y,i,k]['eind'] for y in range(1,11)
                                                        for k in ('markt','speeljaar'))}
    for i in ids:
        failed=[y for y in range(1,11) if check[y,i]['dit_jaar_failliet']=='1']
        absent=missing.get(i,[])
        history.append(dict(id=i,naam=openings[1][i]['name'],land=openings[1][i]['country'],
            drie=int(i in fixed),zonder_herstart=int(i in stable),elke_peildag=int(i in always),
            geen_vijf=','.join(map(str,absent)),terug=','.join(str(y) for y in range(2,12) if y-1 in absent and full(y,i)),
            failliet=','.join(map(str,failed)),**{'niveau_'+str(y):openings[y][i]['division'] for y in openings},
            **{'groep_'+str(y):band(openings[y][i]['quality']) for y in openings},
            **{'sterkte_'+str(y):openings[y][i]['quality'] for y in openings}))
    assert sum(bool(t['failliet']) for t in history)==20
    save(out/'plaatsen.csv',history)
    decisions=[]
    for label,group in [('alle',set(ids)),('drie openingen',fixed),('drie zonder faillissement',stable),
                        ('alle peildagen zonder faillissement',always)]:
        for y in (1,6,11):
            a=[openings[y][i] for i in ids if i in group]
            b=[c for c in a if c['quality'] is not None]
            pool=[p for c in b for p in c['roster']]
            top=[p for c in b for p in sorted(c['roster'],key=lambda x:(-x['rating'],x['id']))[:5]]
            assert len(top)==5*len(b)
            for name,players in [('vijf',top),('hele selectie',pool)]:
                n=len(players)
                start=sum(first[p['id']]==1 for p in players)
                early=sum(2<=first[p['id']]<=6 for p in players)
                late=sum(first[p['id']]>6 for p in players)
                assert start+early+late==n
                rows.append(dict(groep=label,opening=y,spelers=name,plaatsen=len(a),compleet=len(b),
                                 onvolledig=len(a)-len(b),in_selectie=n,eerste=start,tweede=early,derde=late,
                                 leeftijd=round(mean(x['age'] for x in players),4),
                                 tot_23=sum(x['age']<23 for x in players),vanaf_30=sum(x['age']>=30 for x in players),
                                 rating=round(mean(x['rating'] for x in players),5),
                                 spreiding_vijf=round(pstdev(quality(c['roster']) for c in b),5)))
        if label!='alle':
            for base in ('niveau','groep'):
                cats=sorted({t[base+'_1'] for t in history})
                for k in ['alles']+cats:
                    members=[i for i in ids if i in group and (k=='alles' or
                        (openings[1][i]['division'] if base=='niveau' else band(openings[1][i]['quality']))==k)]
                    if not members:
                        continue
                    for a,b in ((1,6),(6,11),(1,11)):
                        changes=[round(openings[b][i]['quality']-openings[a][i]['quality'],1) for i in members]
                        decisions.append(dict(selectie=label,basis=base,start=k,van=a,tot=b,n=len(members),
                            omhoog=sum(x>0 for x in changes),gelijk=changes.count(0),omlaag=sum(x<0 for x in changes),
                            verandering=round(mean(changes),5)))
    save(out/'vaste.csv',rows)
    save(out/'verandering.csv',decisions)
    print('Aantal plaatsen',len(ids),len(fixed),len(stable),len(always),'ooit onvolledig',len(missing))
    for r in rows:
        if r['spelers']=='vijf':
            print(*(r[k] for k in ('groep','opening','compleet','rating','spreiding_vijf','eerste','tweede','derde','tot_23','vanaf_30')))
    for phase in ('markt','speeljaar','jaarwisseling'):
        q=[table[1,i,phase] for i in sorted(always)]
        print(phase,round(mean(float(r['eind'])-float(r['begin']) for r in q),5),
              sum(int(r['aflopend_weg']) for r in q))


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
