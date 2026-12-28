"""Vergelijk twee versies van de JSON-regels van selectieprofielen.mjs."""
from collections import Counter
import csv
import json
from pathlib import Path
from statistics import correlation, mean
from sys import argv


def clubs(world):
    return world['clubs']


def load(file):
    rows = [json.loads(row) for row in Path(file).read_text().splitlines()]
    assert len({w['build'] for w in rows}) == 1
    assert len(rows) == len({w['seed'] for w in rows})
    return rows


def summary(data):
    teams = [t for w in data for t in clubs(w)]
    persons = [p for t in teams for p in t['team']]
    free = [p for w in data for p in w['free']]
    bids = [b for w in data for b in w['probe']['bids']]
    print('Worker', data[0]['build'])
    print('Contracten', len(persons), 'omvang', sorted(Counter(len(t['team']) for t in teams).items()))
    print('+2 t/m −2 in de basis', sum([p[0]-t['base'] for p in t['team'][:5]] == [2,1,0,-1,-2] for t in teams))
    print('Gemiddelde per club, basis, bank en selectie',
          *(round(mean(mean(p[0] for p in t['team'][part]) for t in teams), 3)
            for part in [slice(None, 5), slice(5, None), slice(None)]))
    print('Spreiding 1–5', round(mean(t['team'][0][0]-t['team'][4][0] for t in teams), 3),
          'samenhang', round(correlation([t['q'] for t in teams], [t['base'] for t in teams]), 5))
    print('Leeftijd, aanleg, aanlegspreiding', *(round(mean(p[k] for p in persons), 5) for k in [1,5,6]))
    print('90+ in dienst', sum(p[0]>=90 for p in persons))
    print('Weekloon', round(mean(sum(p[2] for p in t['team']) for t in teams),3),
          'kas negatief', sum(t['cash']<0 for t in teams), 'raming tekort', sum(t['surplus']<0 for t in teams))
    print('Vrij', len(free), round(mean(p[2] for p in free),3), '90+', Counter(p[5] for p in free if p[2]>=90))
    print('Buitenland', sum(len(w['outside']) for w in data), '90+', sum(x>=90 for w in data for x in w['outside']))
    print('Vragen', sum((Counter(w['route']) for w in data), Counter()))
    print('Interesse, aangeboden, getekend', sum(bool(b.get('willing')) for b in bids),
          sum(b['placed'] for b in bids), sum('paid' in b for b in bids))
    print('Tekengeld, weekloon', sum(w['probe']['paid'] for w in data), round(sum(b.get('paid',0) for b in bids),3))
    print('Voorbereid, gespeeld, doelpunten', sum(w['first']['fixtures'] for w in data),
          len(data), sum(sum(w['first']['score']) for w in data))


def record(world,version):
    teams, first, bid = clubs(world),world['first'],world['probe']
    return [version,world['seed'],world['sha'],len(teams),sum(len(t['team']) for t in teams),
            *(sum(len(t['team'])==n for t in teams) for n in range(7,12)),
            round(mean(t['q'] for t in teams),3),sum(t['cash']<0 for t in teams),
            sum(t['surplus']<0 for t in teams),len(world['free']),sum(p[2]>=90 for p in world['free']),
            bid['initial'],bid['after'],sum('paid' in p for p in bid['bids']),round(bid['paid'],3),
            first['fixtures'],*first['teams'],*first['score'],first['shots']]


if __name__ == '__main__':
    before, after = load(argv[1]), load(argv[2])
    assert [w['seed'] for w in before] == [w['seed'] for w in after]
    with Path(argv[3]).open('w',newline='') as f:
        out = csv.writer(f, delimiter=';',lineterminator='\n')
        out.writerow(['reeks','seed','wereld_sha256','clubs','spelers','7','8','9','10','11','basis',
                      'negatieve_kas','negatieve_raming','vrij','vrij90plus','PSV_begin','PSV_na_biedingen',
                      'PSV_getekend','PSV_tekengeld_x1000','voorbereid','thuis','uit','goals_thuis','goals_uit','acties'])
        for version, data in [('voor',before),('na',after)]:
            summary(data)
            out.writerows(record(w,version) for w in data)
    pairs = [(old,new) for a,b in zip(before,after,strict=True) for old,new in zip(clubs(a),clubs(b),strict=True)]
    assert all(a['name']==b['name'] for a,b in pairs)
    print('Andere doelstelling', sum(a['goal']!=b['goal'] for a,b in pairs))
