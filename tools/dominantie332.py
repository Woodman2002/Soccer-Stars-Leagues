"""H-105 en H-106. Lees de gepubliceerde routes. Optioneel ook de oorspronkelijke wedstrijduitslagen."""
import argparse
import collections
import csv
import gzip
import itertools
import json
from pathlib import Path

HERE = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur327'
BUILD = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def table(v, name):
    with gzip.open(HERE/f'routes{v}/{name}.csv.gz', 'rt', encoding='utf-8') as src:
        return list(csv.DictReader(src, delimiter=';'))


def group(v):
    clubs = collections.defaultdict(list)
    for r in table(v, 'clubjaren'):
        clubs[r['id']].append(r)
    assert len(clubs) == 272
    for seasons in clubs.values():
        assert [int(r['jaar']) for r in seasons] == list(range(1,11))
    return clubs


def runs(seq):
    return [len(list(g)) for ok,g in itertools.groupby(seq) if ok]


def report(v,clubs):
    def index(tab):
        return {(r['id'],r['jaar']):r for r in table(v,tab)}
    matches,books = index('veld'),index('geld')
    counts = collections.Counter()
    print('Reeks', v)
    for k,path in clubs.items():
        name = path[0]['naam']
        div = [int(x['gespeeld']) for x in path]
        rank = [int(x['plaats'] or 0) for x in path]
        won = [d==1 and p==1 for d,p in zip(div,rank)]
        counts['titels']+=sum(won)
        if any(int(r['failliet']) for r in path):
            assert not any(won)
            continue
        counts['zonder_faillissement']+=1
        if len(set(div))==1 and div[0]:
            counts[f'tien_in_{div[0]}']+=1
        if any(won):
            counts['kampioen']+=1
            first = won.index(True)
            after = div[first+1:]
            assert all(after)
            if after:
                counts['met_vervolg']+=1
            if len(after)>=4:
                counts['met_vier_vervolgjaren']+=1
            if max(after,default=0)>1:
                counts['ooit_lager']+=1
            if len(after)>=3 and min(after[-3:])>1:
                counts['laatste_drie_lager']+=1
                counts['ook_S11_lager']+=int(path[-1]['inschrijving'])>1
            if max(runs(d>1 for d in after),default=0)>=3:
                counts['drie_lager']+=1
                print('Na titel minstens drie lager',name,first+1,after,'besluit',path[-1]['inschrijving'])
            best=max(runs(won))
            if best>=3:
                counts['drie_titels']+=1
                print('Titels op rij',name,best,[i+1 for i,w in enumerate(won) if w])
            for i in range(2,len(won)-1):
                if all(won[i-2:i+1]):
                    counts['trio_vervolg']+=1
                    counts['trio_volgende_titel']+=int(won[i+1])
        selection = ['c104','c44'] if v==121 else ['c69','c73','c1','c238','c225']
        if k not in selection:
            continue
        print(name,'jaar niveau plaats volgende W/G/V saldo veld tegen trainer tegen rechten loonruimte spelersloon Europees koop verkoop kas_slot')
        for s in path:
            year=s['jaar']
            f,b=matches[k,year],books[k,year]
            assert s['gespeeld']==f['klasse']==b['klasse'] and s['plaats']==f['positie']
            print(year,s['gespeeld'],s['plaats'],s['inschrijving'],'/'.join(f[x] for x in ['winst','gelijk','verlies']),f['saldo'],
                  *(round(float(f[x]),2) for x in ['gewogen','tegen_gebruikt','trainer','tegen_trainer']),
                  *(b[x] for x in ['rechten','loonruimte','spelersloon','premie_eu','aankoopkas','verkoopkas','kas_slot']))
    assert counts['titels']==80
    print(dict(sorted(counts.items())))


# Independent of the selected career worker. Save only results used in the test.
def sample(archive,clubs):
    out=[]
    for year in range(5,11):
        src=archive/f'season-{year}-lineups.json.gz'
        with gzip.open(src,'rt') as f:
            data=json.load(f)
        assert (data['year'],data['seed'],data['build'])==(year,23901,BUILD)
        current={k:path[year-1] for k,path in clubs.items()}
        cases=['c69']
        if year in (7,8,10):
            cases.append('c1')
        if year in (7,8):
            cases.append('c238')
        if year==10:
            cases.append('c225')
        for key in cases:
            r=current[key]
            country,level=r['land'],int(r['gespeeld'])
            tiers=[]
            for d in range(1,6):
                rows=sorted((x for x in current.values() if x['land']==country and int(x['gespeeld'])==d),
                            key=lambda x:int(x['plaats']))
                tiers.append([x['id'] for x in rows])
            field=tiers[level-1]
            scores,playoffs=[],[]
            for g in data['games']:
                if g['type'] not in ('playoff','league'):
                    continue
                a,b=(t['club'] for t in g['teams'])
                if current[a]['land']!=country:
                    continue
                assert current[b]['land']==country
                if g['type']=='playoff':
                    stage=int(current[a]['gespeeld'])-1
                    if stage<3:
                        assert a==tiers[stage][6] and b==tiers[stage+1][1]
                        playoffs.append([stage,a,b,*g['score']])
                elif a in field:
                    assert b in field and not g['quick']
                    scores.append([a,b,*g['score']])
            assert len(scores)==len(set((a,b) for a,b,*_ in scores))==56
            out.append(dict(year=year,key=key,country=country,level=level,place=int(r['plaats']),
                            next=int(r['sportief']),tiers=tiers,scores=scores,playoffs=playoffs))
    print(json.dumps(out,ensure_ascii=False,separators=(',',':')))


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Gebruik de controles van Python.')
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--uitslagen',type=Path,help='Map met de oorspronkelijke season-N-lineups.json.gz van 257')
    args=p.parse_args()
    if args.uitslagen:
        sample(args.uitslagen,group(257))
    else:
        for version in (121,257):
            report(version,group(version))
