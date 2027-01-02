"""Tien historische seizoenen, eenmaal per begonnen wedstrijd en per kant."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import gzip
import json
import sys

base, books = map(Path, sys.argv[1:])
with (books / 'clubjaren44.csv').open(encoding='utf-8-sig', newline='') as source:
    clubyears = {(int(x['S']), x['id']): x for x in csv.DictReader(source, delimiter=';')}
assert len(clubyears) == 2720
levels = ('<5', '5', '6', '7', '8', '9+')
def level(n):
    return '<5' if n < 5 else '9+' if n >= 9 else str(n)


for name in levels:
    cohort = [x for x in clubyears.values() if level(int(x['omvang'])) == name]
    print('opening', name, 'clubjaren', len(cohort),
          'verbod', sum(int(x['verbod_open']) for x in cohort),
          'fit17', dict(Counter(level(int(x['fit17'])) for x in cohort)),
          'gemist', sum(x['deelname'] == '0' for x in cohort))

results = defaultdict(Counter)
exceptions = 0
for y in range(1, 11):
    with gzip.open(base / f'season-{y}-lineups.json.gz') as source:
        games = json.load(source)
    assert games['seed'] == 23901 and games['year'] == y and games['perHalf'] == 20
    assert games['build'].startswith('b361f12f') and games['missing'] == 0
    exceptions += games['forfeits']
    for game in games['games']:
        if game['type'] in ('intl', 'friendly'):
            continue
        for t in game['teams']:
            assert t['registered'] == len(t['entries']) + len(t['unavailable'])
            assert len(t['entries']) == 5 + t['bench']
            assert (y, t['club']) in clubyears
            played = sum(not p['start'] and p['minutes'] > 0 for p in t['entries'])
            row = results[level(t['registered'])]
            row.update(duels=1, bank0=t['bench'] == 0, bank1=t['bench'] == 1, onder2=t['bench'] < 2,
                       afwezig=bool(t['unavailable']), wissel1=played >= 1, wissel2=played >= 2,
                       exact2=t['bench'] == 2, beide=t['bench'] == 2 and played == 2)
for name in levels[1:]:
    print('aftrap', name, dict(results[name]))
print('Reglementair zonder aftrap', exceptions)
