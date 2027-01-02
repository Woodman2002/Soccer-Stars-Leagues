"""Vergelijk drie afzonderlijke tellingen van de eerste tien seizoenen van proef 121."""
from collections import Counter, defaultdict
from csv import DictReader
from json import loads
from pathlib import Path

here = Path(__file__).parent

def table(name):
    with (here / (name + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(DictReader(f, delimiter=';'))

def total(rows, key):
    return sum(int(r[key]) for r in rows)

def index(name, *keys):
    rows = table(name)
    indexed = {tuple(r[k] for k in keys): r for r in rows}
    assert len(rows) == len(indexed), name
    return indexed

roster = index('Inschrijving', 'jaar', 'club')
books = index('jaren/clubjaren', 'seizoen', 'id')
seasons = index('jaren/seizoenen', 'seizoen')
schedules = index('Aftrap', 'jaar', 'divisie')
missing = index('../tien121/zonder-duel', 'jaar', 'id')
assert len(seasons) == 10 and len(books) == 2720 and len(schedules) == 320
assert roster.keys() == books.keys()
for key, row in roster.items():
    record = books[key]
    assert row['naam'] == record['club'] and row['land'] == record['land']
    assert int(row['uitgespeeld']) + int(row['reglementair']) == int(row['wedstrijddagen']), key
    assert (int(row['wedstrijddagen']) == 0) == (key in missing), key
    assert int(row['selectie_open']) + int(row['instroom']) - int(row['vertrokken']) == int(row['selectie17']), key

no_gate = {k for k, r in books.items() if int(r['inkomsten_eur']) <= 0}
alerts = table('jaren/signalen')
assert no_gate == {(a['seizoen'], a['club']) for a in alerts if 'ontvangsten' in a['toelichting']}
assert no_gate <= missing.keys()
print('Zonder duel, wel inkomsten', sorted(missing.keys() - no_gate))
print('Zonder vijf aan het slot', [(k, r['club'], r['spelers']) for k, r in books.items() if int(r['spelers']) < 5])
print('Op dag 17', Counter((int(r['verbod17']), int(r['fit17']) < 5, int(r['niet_ingeschreven'])) for r in roster.values()))

forfeits = defaultdict(list)
for r in table('Verstek'):
    forfeits[r['jaar'], r['dag'], r['duel'], r['club']].append(r)
for key, side in forfeits.items():
    assert len({r['speler'] for r in side}) == len(side)
    if total(side, 'inzetbaar') < 5:
        print(key, side[0]['naam'], len(side), *(total(side, k) for k in ('inzetbaar', 'geblesseerd', 'geschorst', 'interland')))

for year in map(str, range(1, 11)):
    annual = seasons[year,]
    clubs = [r for (y, _), r in roster.items() if y == year]
    games = [r for (y, _), r in schedules.items() if y == year]
    assert int(annual['boeken']) == len(clubs) == 272 and len(games) == 32
    assert int(annual['reglementair']) == total(clubs, 'zelf_verstek') == total(games, 'verstek')
    assert total(clubs, 'reglementair') == 2 * total(games, 'verstek')
    for division in games:
        count = int(division['clubs'])
        planned = count * (count - 1)
        assert planned == int(division['gepland'])
        assert planned == sum(int(division[k]) for k in ('geannuleerd', 'verstek', 'gespeeld'))
        assert 2 * planned + int(division['vrij']) == count * int(division['ronden'])
        assert 10 * int(division['gespeeld']) == int(division['basisplaatsen'])
    print(year, annual['duels'], *(total(games, k) for k in ('vrij', 'gepland', 'verstek', 'gespeeld', 'basisplaatsen', 'losse_kaarten', 'seizoenkaarten')))

for rows, fields in [(seasons, ['duels', 'boeken', 'failliet', 'reglementair']), (schedules, ['gepland', 'gespeeld', 'basisplaatsen', 'losse_kaarten', 'seizoenkaarten'])]:
    print({k: total(rows.values(), k) for k in fields})

# Reconcile the 20 review flags separately from the multi-seed criterion.
short = {k for k, r in books.items() if int(r['spelers']) < 5 and r['failliet'] == 'False'}
assert short == {(a['seizoen'], a['club']) for a in alerts if 'vijf spelers' in a['toelichting']}
assert {y for y, _ in short} == {'8', '9'} and {team for _, team in short} == {'c28'}
assert {y for (y,), r in seasons.items() if int(r['reglementair'])} == {
    a['seizoen'] for a in alerts if 'reglementaire' in a['toelichting']}
assert Counter(a['aard'] for a in alerts) == {'Onderzoek': 20, 'Onvolledig': 1}
assert len(forfeits) == 2 * total(seasons.values(), 'reglementair')
assert missing.keys() == {k for k, r in roster.items() if int(r['niet_ingeschreven'])}
assert total(roster.values(), 'niet_ingeschreven') == len(missing) == 18
assert total(roster.values(), 'zelf_verstek') == 3

# Compare the individual minute logs with all official results, including forfeits.
minutes = [loads(line) for line in (here / 'minuten.jsonl').read_text().splitlines()]
assert [r['year'] for r in minutes] == list(range(1, 11))
assert len(index('Bonden-per-seizoen', 'Seizoen', 'Code')) == 870
for row in minutes:
    y = str(row['year'])
    years = seasons[y,]
    kinds = [v for v in row.values() if isinstance(v, dict) and 'games' in v]
    assert sum(v['games'] for v in kinds) + int(years['reglementair']) == int(years['duels'])
    assert row['league']['starts'] == total([r for (yr, _), r in schedules.items() if yr == y], 'basisplaatsen')
    assert all(v['starts'] == 10 * v['games'] for v in kinds)
    assert row['registry'] + row['firstClass'] - len(row.get('left', [])) == row['closing']
print('Interlands', sum(r['intl']['games'] for r in minutes), 'minuten', sum(r['intl']['minutes'] for r in minutes))
