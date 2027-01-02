"""Vergelijk steeds dezelfde openingsdag en controleer de extra diagnose op neveneffecten."""
from collections import Counter
import gzip
import json
from pathlib import Path
import sys
from statistics import median

folder = Path(sys.argv[1])


def records(name):
    with gzip.open(folder / (name + '.jsonl.gz'), 'rt', encoding='utf8') as source:
        for line in source:
            yield json.loads(line)


day = {(row['build'][:8], row['year']): row for row in records('markt')}
assert len(day) == 20
for y in range(1, 11):
    assert day['edada7d1', y]['input'] == day['cf25d2c7', y]['input']


def roster(build):
    return {(y, t['id']): t for y in range(1, 11)
            for t in day[build, y]['study'] if t['size'] <= 6}


a, b = roster('edada7d1'), roster('cf25d2c7')
assert a.keys() == b.keys()
for k, x in b.items():
    assert all(x.get(field) == a[k].get(field) for field in ('name', 'cash', 'size', 'fit', 'ban', 'room'))
    assert x['target'] >= 7 and x['next'] >= 7


def counts(clubs):
    result = Counter()
    for x in clubs:
        for tag, value in {
            'clubseizoenen': 1, 'verbod': x['ban'], 'kas≤0': x['cash'] <= 0, 'loonruimte≤0': x['room'] <= 0,
            'doel<7': x['target'] < 7, 'zomer<7': x['next'] < 7,
            'planning': x.get('places') == 7 - x['size'], 'aandacht': x['attention'], 'actief': bool(x.get('active')),
            'bekeken': x['free'] + x['domestic'] + x['abroad'], 'huurgesprekken': x['discussed'],
            'opties': bool(x.get('buy') or x.get('loan')), 'huurkeuze': bool(x.get('loanChosen')),
            'lopend': bool(x['live']), 'instroom': len(x['got']), 'uitstroom': len(x['lost']),
            'zeven': x['post'] >= 7,
        }.items():
            result[tag] += value
    return dict(result)


for name, group in [('alle', list(a)), ('zes', [k for k in a if a[k]['size'] == 6]),
                    ('vijf', [k for k in a if a[k]['size'] == 5]),
                    ('minder', [k for k in a if a[k]['size'] < 5]),
                    ('ruimte', [k for k in a if not a[k]['ban'] and a[k]['cash'] > 0 and a[k]['room'] > 0])]:
    print(name, 'voor', counts(a[k] for k in group))
    print(name, 'na', counts(b[k] for k in group))

for field in ('exposure', 'target', 'next', 'risk', 'computed', 'buy', 'loan', 'live', 'got', 'lost', 'post'):
    diff = [k for k in a if a[k].get(field) != b[k].get(field)]
    print(field, len(diff))
    if field in ('got', 'lost', 'live'):
        for k in diff:
            print(k[0], k[1], a[k]['name'], a[k][field], '→', b[k][field])

for k in a:
    if bool(a[k].get('active')) == a[k]['ban'] or bool(b[k].get('active')) == b[k]['ban']:
        print('afwijkende deelname', k, a[k]['name'], b[k]['ban'], b[k].get('active'))
for row in records('spoor'):
    assert row['output'] == day[row['build'][:8], row['year']]['output']
    print(row['year'], row['build'][:8], row['name'], row['now'])
for row in records('alternatief'):
    assert row['output'] == day[row['build'][:8], row['year']]['output']
    for x in row['study']:
        if 'extra' in x:
            print(row['year'], x['name'], x['free'], x['reach'], x['count'], x['extra'])

# Verkoopraming zonder gesprek met een specifieke koper.
quotes = {(row['build'][:8], row['year']): row for row in records('prijs')}
assert len(quotes) == 20
stats = Counter()
differences = []
for year in range(1, 11):
    old, new = quotes['edada7d1', year], quotes['cf25d2c7', year]
    assert old['input'] == new['input'] == day['cf25d2c7', year]['input']
    for left, right in zip(old['clubs'], new['clubs'], strict=True):
        assert left[:3] == right[:3] and right[3] >= 7
        group = '≤6' if left[2] < 7 else str(left[2])
        stats[group, 'clubs'] += 1
        stats[group, 'eerder onder zeven'] += left[3] < 7
        for p, q in zip(left[4], right[4], strict=True):
            assert p[:3] == q[:3]
            stats[group, 'basis' if p[2] else 'overige'] += 1
            stats[group, 'lager'] += q[7] < p[7]
            stats[group, 'hoger'] += q[7] > p[7]
            stats[group, 'overtallig'] += q[3] != p[3]
            stats[group, 'aangeboden'] += q[4] != p[4]
            stats[group, 'wacht'] += q[5] != p[5]
            stats[group, 'bodem'] += q[6] != p[6]
            if q != p:
                differences.append([year, *left[:3], p, q[3:]])
for g in ('≤6', '7', '8'):
    print(g, {k: n for (group, k), n in stats.items() if group == g})
    higher = [(old, new) for _, _, _, n, old, new in differences
              if str(n) == g and new[-1] > old[-1]]
    if higher:
        print('Basis en mediane toename in euro', sum(old[2] for old, new in higher),
              median(1000 * (new[-1] - old[-1]) for old, new in higher))
for case in differences:
    print('prijs', case)
