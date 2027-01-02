"""Vergelijk ondertekende startcontracten zonder het model te vervangen."""
import csv
import json
import math
from pathlib import Path
import sys


def schrijf(dest, naam, rows):
    with (dest / f'{naam}.csv').open('w', encoding='utf-8', newline='') as out:
        writer = csv.DictWriter(out, list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print(naam, len(rows))


def vergelijk(src, dest):
    dest.mkdir(parents=True, exist_ok=True)
    punten, groepen, keuze, staf = [], [], [], []
    for seed in range(23901, 23906):
        datasets = []
        for side in ('voor', 'na'):
            q = json.loads((src / side / f'{seed}.json').read_text())
            assert q['seed'] == seed and q['valid'] and q['reload']
            datasets.append(q)
            punten.append(dict(wereld=seed, versie=side, contracten=len(q['jobs']), buitenlandse_kandidaten=len(q['foreign']),
                               geldig=int(q['valid']), herladen=int(q['reload']), wereldcode=q['build'], wedstrijdcode=q['round']))
        def per_speler(key):
            rows = []
            for q in datasets:
                x = {p['id']: p for p in q[key]}
                assert len(x) == len(q[key])
                rows.append(x)
            return rows
        a, b = per_speler('jobs')
        assert not a.keys() - b.keys()
        for level in range(1, 7):
            oud = [r for r in a.values() if r['level'] == level]
            nieuw = [r for r in b.values() if r['level'] == level and r['id'] in a]
            extra = [r for r in b.values() if r['level'] == level and r['id'] not in a]
            for r in nieuw:
                assert a[r['id']] == {**r, 'weekly': a[r['id']]['weekly']}
            rare = lambda rows: sum(p['weekly'] % 10 != 0 for p in rows)
            wages = lambda rows: sum(p['weekly'] for p in rows)
            rel = max(abs(p['weekly'] - a[p['id']]['weekly']) / a[p['id']]['weekly'] for p in nieuw)
            groepen.append(dict(wereld=seed, klasse=level, zelfde=len(oud), week_voor=wages(oud), week_na=wages(nieuw),
                                gewijzigd=sum(p['weekly'] != a[p['id']]['weekly'] for p in nieuw),
                                verschil_max_pct=round(100 * rel, 5), geen_tiental_voor=rare(oud), geen_tiental_na=rare(nieuw),
                                extra=len(extra), week_extra=wages(extra)))
        for start, end, stap in ((0, 100, 1), (100, 250, 5), (250, 1000, 10), (1000, 2500, 25), (2500, 5000, 50),
                                (5000, 20000, 100), (20000, 100000, 500), (100000, math.inf, 1000)):
            values = [p['weekly'] for p in b.values() if start <= p['weekly'] < end]
            assert all(v > 0 and v % stap == 0 for v in values)
            staf.append(dict(wereld=seed, vanaf=start, tot_exclusief='' if end == math.inf else end,
                             stap=stap, aantal=len(values), som=sum(values)))
        left, right = per_speler('foreign')
        assert left.keys() == right.keys()
        for id, p in left.items():
            r = right[id]
            for field in ('club', 'player', 'age', 'draw', 'share', 'demand'):
                assert p[field] == r[field], field
            for x in (p, r):
                assert math.isclose(x['limit'], x['demand'] * math.exp(-x['cost'] - x['gap']))
                assert x['accepted'] == (x['draw'] < x['limit'])
            if r['accepted'] != p['accepted']:
                assert id in b and id not in a
                keuze.append(dict(wereld=seed, club=p['name'], id=id, speler=p['player'],
                                  loon_voor=p['weekly'], loon_na=r['weekly'], getal=p['draw'],
                                  gewogen_kans_voor=p['limit'], gewogen_kans_na=r['limit'],
                                  loondruk_voor=p['cost'], loondruk_na=r['cost']))
    for name, rows in zip(('bron', 'groepen', 'keuzes', 'stappen'), (punten, groepen, keuze, staf)):
        schrijf(dest, name, rows)


if __name__ == '__main__':
    vergelijk(*(Path(x) for x in sys.argv[1:]))
