"""Vergelijk vaste groepen en afzonderlijke sportieve routes, zonder een doorstart als herstel te tellen."""
from collections import Counter
import csv
import gzip
from itertools import groupby
import json
from pathlib import Path
from statistics import mean
import sys


def save(path, data):
    opener = gzip.open if path.suffix == '.gz' else open
    with opener(path, 'wt', encoding='utf-8', newline='') as h:
        f = csv.DictWriter(h, fieldnames=data[0], delimiter=';', lineterminator='\n')
        f.writeheader()
        f.writerows(data)


def readings(path, y, tag, build, seed=23901):
    with gzip.open(path / ('season-%d-%s.json.gz' % (y, tag))) as f:
        x = json.load(f)
    assert (x['year'], x['build'], x['seed']) == (y, build, seed)
    return x


def five(t):
    return {p['id']: p for p in sorted(t['roster'], key=lambda p: (-p['rating'], p['id']))[:5]}


def rating(t):
    return t['quality']


def difference(t, u):
    if rating(t) is None or rating(u) is None:
        return None, None, None
    a, b = five(t), five(u)
    same = a.keys() & b.keys()
    gain = sum(b[k]['rating'] - a[k]['rating'] for k in same)/5
    turnover = (sum(b[k]['rating'] for k in b.keys() - same) - sum(a[k]['rating'] for k in a.keys() - same))/5
    assert len(a) == len(b) == 5 and abs(gain + turnover - (rating(u)-rating(t))) < 1e-8
    return len(same), gain, turnover


def streak(items):
    return max([sum(1 for _ in g) for k, g in groupby(items) if k] or [0])


def paths(divs, titles):
    # De officiële divisies zijn de klassen waarin werkelijk meegedaan is.
    # Geen sportieve route door de jaren zonder toelating heen trekken.
    windows = list(zip(divs, divs[1:], divs[2:]))
    lower = [i for i in range(1, len(divs)) if divs[i] and divs[i-1] and divs[i] > divs[i-1]]
    lag = []
    for i in lower:
        after = divs[i:]
        if not all(after):
            continue
        back = next((j for j, v in enumerate(after) if v <= divs[i-1]), None)
        lag.append((len(after), back))
    return dict(snel=int(any(a and b and c and a > b > c for a, b, c in windows)),
                terugval=int(any(a and b and c and a < b < c for a, b, c in windows)),
                titels=sum(titles), titelreeks=streak(titles), klassereeks=max(streak(v == d for v in divs) for d in range(1, 6)),
                drie_lager=int(any(n >= 3 and (j is None or j >= 3) for n, j in lag)),
                nog_lager=int(any(n >= 3 and j is None for n, j in lag)),
                terug_na_drie=int(any(j is not None and j >= 3 for _, j in lag)))


def run(root, hist, out):
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    out.mkdir(exist_ok=True, parents=True)
    data = json.loads(hist.read_text())
    y = len(data['years'])
    assert y == 10 and data['year']==11 and data['seed']==23901
    def read(year, tag):
        return readings(root, year, tag, data['build'])
    openings = [read(i, 'opening')['clubs'] for i in range(1, y+2)]
    ids = list(openings[0])
    assert len(ids)==272 and all(set(t)==set(ids) for t in openings)
    start_ids = set()
    for i, clubs in enumerate(openings):
        seen = set()
        for k, t in clubs.items():
            for p in t['roster']:
                assert not p.get('owner') and p['id'] not in seen
                seen.add(p['id'])
            r = five(t)
            assert rating(t)==(mean(p['rating'] for p in r.values()) if len(r)==5 else None)
        if i==0:
            start_ids=seen
    places={k:[] for k in ids}
    titles={k:[] for k in ids}
    failed={k:[] for k in ids}
    annual=[]
    for i, h in enumerate(data['years']):
        y=i+1
        assert h['year']==y
        end=read(y,'players')['teams']
        money=read(y,'cash')
        assert not money['issues'] and money['checked']==272
        assert set(end)==set(ids)==set(money['clubs'])==h['clubs'].keys() | h['other'].keys()
        assert len(h['estates'])==len(set(e[0] for e in h['estates']))
        for k, *_ in h['estates']:
            failed[k].append(y)
        for k in ids:
            t, u = openings[i][k], openings[i+1][k]
            r=h['clubs'].get(k,{})
            rank=r.get('p')
            div=r.get('d') if rank else 0
            places[k].append(div)
            titles[k].append(int(div==1 and rank==1))
            same, gain, turn = difference(t,u)
            ledger = money['clubs'][k]['ledger']
            assert ledger['year']==y
            annual.append(dict(jaar=y,id=k,naam=t['name'],land=t['country'],start=openings[0][k]['division'],
                gespeeld=div,plaats=rank,sportief=r.get('s'),inschrijving=r.get('n'),failliet=int(y in failed[k]),
                opening=rating(t),volgende=rating(u),ploeg=len(t['roster']),opleiding=end[k]['academy'],
                loon_euro=round(ledger.get('playerCost11',0)*1000),school_euro=round(ledger.get('school29',0)*1000),
                zelfde_vijf=same,ontwikkeling=gain,wisseling=turn))
        assert sum(t[-1] for t in titles.values())==8
    cases=[]
    for k in ids:
        t=openings[0][k]
        cases.append(dict(id=k,club=t['name'],land=t['country'],start=t['division'],
           divisies=' '.join(str(d) if d else '–' for d in places[k]),
           titeljaren=' '.join(str(i+1) for i,a in enumerate(titles[k]) if a),
           failliet=' '.join(map(str,failed[k])), **paths(places[k],titles[k])))
    groups=[]
    for label, fn in [('divisie',lambda t:t['division']),('sterkte',lambda t:1 if rating(t)>=85 else 2 if rating(t)>=70 else 3 if rating(t)>=55 else 4)]:
        kind={k:fn(openings[0][k]) for k in ids}
        for group in sorted(set(kind.values())):
            all_keys=[k for k in ids if kind[k]==group]
            for subset in ('alle','doorlopend'):
                for first,last in ((0,5),(5,10),(0,10)):
                    keys=[k for k in all_keys if subset=='alle' or (not failed[k] and all(rating(u[k]) is not None for u in openings))]
                    if not keys:continue
                    a,b=openings[first],openings[last]
                    pairs=[k for k in keys if rating(a[k]) is not None and rating(b[k]) is not None]
                    assert pairs
                    def avg(v):
                        return round(mean(v),4)
                    keep,up,turn=zip(*(difference(a[k],b[k]) for k in pairs))
                    costs=[r for r in annual if first<r['jaar']<=last and r['id'] in keys]
                    assert len(costs)==(last-first)*len(keys)
                    result=dict(indeling=label,groep=group,clubs=subset,van=first+1,tot=last+1,
                       n=len(keys),failliet=sum(bool(failed[k]) for k in keys),paren=len(pairs),
                       gestegen=sum(rating(b[k])>rating(a[k]) for k in pairs),
                       gedaald=sum(rating(b[k])<rating(a[k]) for k in pairs),
                       oud=avg(rating(a[k]) for k in pairs),nieuw=avg(rating(b[k]) for k in pairs),
                       zelfde=avg(keep),ontwikkeling=avg(up),wisseling=avg(turn),
                       loon=round(mean(r['loon_euro'] for r in costs)),school=round(mean(r['school_euro'] for r in costs)),
                       academie=avg(r['opleiding'] for r in costs))
                    for phase, clubs in [('voor',a),('na',b)]:
                        ps=[(k,p) for k in pairs for p in five(clubs[k]).values()]
                        result.update({phase+'_breedte':avg(len(clubs[k]['roster']) for k in keys),
                         phase+'_te_klein':len([k for k in keys if len(clubs[k]['roster'])<7]),
                         phase+'_leeftijd':avg(p['age'] for k,p in ps),
                         phase+'_uit_start':sum(p['id'] in start_ids for k,p in ps),
                         phase+'_eigen_opleiding':sum(p.get('academy')==k for k,p in ps),
                         phase+'_andere_opleiding':sum(bool(p.get('academy')) and p['academy']!=k for k,p in ps)})
                    groups.append(result)
    save(out/'routes.csv',cases)
    save(out/'clubjaren.csv.gz',annual)
    save(out/'startgroepen.csv',groups)
    active=[t for t in cases if not t['failliet']]
    print(data['build'][:8],len(active),sum(bool(t['gespeeld']) for t in annual),
          Counter({k:sum(int(t[k]>=mark) for t in active) for k,mark in (
              ('snel',1),('terugval',1),('titelreeks',3),('klassereeks',10),('nog_lager',1),('terug_na_drie',1))}))


if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
