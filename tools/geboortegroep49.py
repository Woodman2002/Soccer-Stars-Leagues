"""Vergelijk de eerste overlappende leeftijdsgroepen met feitelijke clubminuten."""
import csv
import gzip
import json
from argparse import ArgumentParser
from collections import Counter, defaultdict
from decimal import Decimal
from hashlib import sha256
from pathlib import Path


def load(path):
    raw = gzip.decompress(path.read_bytes())
    return json.loads(raw, parse_float=Decimal), sha256(raw).hexdigest()


def record(y):
    start,_ = load(reg / f'{y}.json.gz')
    end,_ = load(reg / f'{y+1}.json.gz')
    year, h1 = load(source / f'season-{y}-players.json.gz')
    lineups, h2 = load(source / f'season-{y}-lineups.json.gz')
    assert y == start['year'] == end['year']-1 == year['year'] == lineups['year']
    assert start['build'] == end['build'] == year['build'] == lineups['build']
    assert start['seed'] == end['seed'] == year['seed'] == lineups['seed']
    roster = year['rows'] + year['external42']
    census = {p['id']:p for p in roster}
    assert len(census) == len(roster)
    before = {p['id']:p for p in start['rows']}
    after = {p['id']:p for p in end['rows']+end['retired']}
    assert before.keys() <= census.keys() <= after.keys()
    assert not lineups['missing']
    games = lineups['games']
    assert len({g['id'] for g in games}) == len(games) == lineups['recorded']
    used, starts, clubs = Counter(), Counter(), defaultdict(set)
    for game in games:
        for t in game['teams']:
            for p in t['entries']:
                i=p['id']
                assert p['name'] == census[i]['name']
                assert p['minutes'] >= 0
                starts[i] += int(p['start'])
                used[i] += p['minutes']
                if p['minutes']>0:
                    clubs[i].add(t['club'])
    rows = defaultdict(Counter)
    for i, p in census.items():
        assert abs(used[i] - (p.get('actualClubMinutes') or 0)) < Decimal('0.00000001'), (y,i)
        b = after[i]['birth']
        if i in before:
            assert b == before[i]['birth']
        # Age at the reference date 5 July 2026, even if the player was
        # first recorded in a later season. This is a cohort label.
        ref = 2026 - b['year'] - int(b['key']>705)
        assert start['mmdd'] == end['mmdd'] == 705
        if i in before:
            assert before[i]['age'] == ref+y-1
        status = before.get(i,{}).get('status')
        register = status in ('club','buitenclub','vrij')
        group = str(ref) if 15 <= ref <= 19 else 'overig'
        k = 'herstart' if i.startswith('herstart-') else 'opleiding' if after[i].get('school') else 'begin'
        row = rows[group,k]
        row['open'] += int(register)
        row['club'] += int(status == 'club')
        row['spelers'] += int(used[i] > 0)
        row['van_begin'] += int(used[i] > 0 and register)
        row['later'] += int(used[i] > 0 and not register)
        row['basis'] += int(starts[i] > 0)
        row['basisduels'] += starts[i]
        row['minuten'] += used[i]
        row['meerdere'] += int(len(clubs[i]) > 1)
    assert sum(r['basisduels'] for r in rows.values()) == 10*len(games)
    return rows, [y,h1,h2,len(games),lineups['forfeits'],sum(used.values())]


def cross(year):
    data,_ = load(reg / f'{year}.json.gz')
    assert data['mmdd'] == 705
    hits = defaultdict(Counter)
    for p in data['rows']:
        if 'opleiding' in p['status']:
            continue
        key = p['age']-year+1
        if key < 15 or key > 19:
            continue
        cohort = str(p['school'][1]) if p.get('school') else 'herstart' if p['id'].startswith('herstart-') else 'begin'
        row = hits[key,cohort]
        row[p['status']] += 1
        row['open'] += 1
        row['niveau'] += p['rating']
    for (key,cohort), row in sorted(hits.items()):
        yield [year,key,key+year-1,cohort,row['open'],row['club'],row['buitenclub'],row['vrij'],row['niveau']]


if __name__ == '__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('bron',type=Path)
    args.add_argument('register',type=Path)
    args.add_argument('uitvoer',type=Path)
    args.add_argument('voltooid',type=int)
    cfg=args.parse_args()
    source,reg,out=cfg.bron,cfg.register,cfg.uitvoer
    fields='open club spelers van_begin later basis basisduels minuten meerdere'.split()
    output,proof=[],[]
    for y in range(1,cfg.voltooid+1):
        info,summary=record(y)
        proof.append(summary)
        for (ref,k),r in sorted(info.items()):
            if any(r.values()):
                output.append([y,ref,k,*[r[f] for f in fields]])
    with (out / 'clubminuten.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['seizoen','leeftijd_s1','bron',*fields])
        writer.writerows(output)
    with (out / 'duels.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['seizoen','jaarstaat','opstellingen','duels','verstek','minuten'])
        writer.writerows(proof)
    with (out / 'overlap.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.writer(f,delimiter=';',lineterminator='\n')
        writer.writerow(['opening','leeftijd_s1','leeftijd','lichting','open','club','buitenclub','vrij','niveau'])
        for y in range(1,cfg.voltooid+2):
            writer.writerows(cross(y))
    print(len(proof),sum(r[3] for r in proof),sum(r[5] for r in proof))
