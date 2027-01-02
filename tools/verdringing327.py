"""Herbereken de combinaties in seizoen 2 van startwaarde 717."""
import argparse
from collections import Counter
import csv
import gzip
import json
from math import isclose
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/duur327/krap'


def read(path):
    with gzip.open(path, 'rt', encoding='utf-8') as f:
        return json.load(f)


def save(path, records):
    with path.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=records[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(records)


def lost(x, estimate='next'):
    # De raming en de nog benodigde minuten beginnen op dezelfde dag.
    return max(0, min(x['before'], x['required']) - x[estimate])


def key(r, x):
    return dict(dag=r['day'], club=r['club'], club_id=r['buyer'], komst=r['p'],
                komst_id=r['id'], eerder=x['name'], eerder_id=x['id'])


def figures(x):
    return dict(inzetbaar=x['available'], ervoor=round(x['before'], 2),
                met_rapport=round(x['next'], 2), met_werkelijk_niveau=round(x['known'], 2))


def pair(r, x):
    done = x['done']
    earned, possible = x['previous']
    required = max(0, (possible + x['available']) * x['goal'] / 100 - earned)
    assert isclose(required, x['required'], abs_tol=1e-8)
    assert isclose(done['target'], x['goal'] / 100) and done['club'] == r['buyer']
    return {**key(r, x), 'doel_pct': x['goal'], 'al_gespeeld': earned, 'al_inzetbaar': possible,
            **figures(x), 'nodig': round(required, 2), 'extra_tekort': round(lost(x), 2),
            'minuten_team_per_duel': round(r['promised'], 2), 'duels_te_veel_toegezegd': r['over'],
            'einde_gespeeld': round(done['minutes'], 2), 'einde_inzetbaar': done['available'],
            'doel_gehaald': 'ja' if done['minutes'] >= done['target'] * done['available'] else 'nee'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--map', type=Path, default=ROOT, help='Map met de twee kleine bronbestanden en CSV-uitvoer')
    parser.add_argument('--duur', type=Path, help='Optionele extra vergelijking met het archief duur717-met')
    args = parser.parse_args()
    base = args.map
    data = read(base / 'verdringing.json.gz')
    offices = read(base / 'huurkantoor.json.gz')
    assert data['source']['build'].startswith('f5e7e4cf') and data['source']['seed'] == 717
    assert data['latestHash'] == offices['build'] and offices['build'].startswith('d4e6bda7')
    assert [(z['day'], z['clubs'], z['loans'], z['games']) for z in data['checks']] == [
        (0, 272, 0, 0), (17, 272, 122, 0), (19, 272, 132, 16), (27, 272, 193, 24)]
    rows = data['all']
    by_id = {r['id']: r for r in rows}
    assert len(rows) == len(by_id) == 123
    if args.duur:
        moves = read(args.duur / '2-27.json.gz')['moves']
        types = Counter((m[4].startswith('c'), m[5].startswith('c')) for m in moves)
        assert types == {(True, True): 123, (True, False): 48, (False, True): 7, (False, False): 15}
        assert sorted((m[1], m[2], m[4], m[5]) for m in moves if m[4].startswith('c') and m[5].startswith('c')) == sorted(
            (r['day'], r['id'], r['from'], r['buyer']) for r in rows)
    # Een inschatting van verdringing en een latere uitkomst zijn twee verschillende gegevens.
    count = Counter(sum(bool(x.get('loan')) for x in r['other']) for r in rows)
    assert count == {0: 91, 1: 29, 2: 3}
    existing = [(r, x) for r in rows for x in r['other'] if x.get('loan')]
    prior = [(r, x) for r, x in existing if x.get('goal') and x['available'] > 0]
    assert len(existing) == 35 and len(prior) == 29
    assert all(x['available'] > 0 for r, x in existing)
    assert all(by_id[x['id']]['day'] <= r['day'] and by_id[x['id']]['buyer'] == r['buyer'] for r, x in prior)
    assert (len({r['id'] for r, x in prior}), len({x['id'] for r, x in prior}), len({r['buyer'] for r, x in prior})) == (27, 26, 24)
    affected = [(r, x) for r, x in prior if lost(x) > 1e-7]
    flagged = {x['id'] for r, x in affected}
    assert len(affected) == 4 and len(flagged) == 3
    assert all((lost(x) > 1e-7) == (lost(x, 'known') > 1e-7) for _, x in prior)
    assert sum(r['over'] == 0 for r, x in affected) == 2
    assert sum(x['before'] >= x['required'] for r, x in affected) == 2
    assert all(r['done']['club'] == r['buyer'] and r['done']['available'] > 0 for r in rows)
    targets = [r for r in rows if r['goal']]
    missed = {r['id'] for r in targets if r['done']['minutes'] < r['done']['available'] * r['goal'] / 100}
    assert (len(targets), len(missed), len(missed & flagged)) == (114, 8, 2)
    young = [(r, x) for r in rows for x in r['other'] if not x.get('loan') and x['age'] < 23
             and x['contract'] > 1 and x['available'] > 0]
    large = sorted(((r, x) for r, x in young if x['before'] - x['next'] >= 450),
                   key=lambda row: row[1]['next'] - row[1]['before'])
    assert (len(young), len({x['id'] for _, x in young}), len(large)) == (286, 224, 6)
    if args.duur:
        closing = read(args.duur / 'season-2-players.json.gz')
        moved = [(x['name'], m[1], m[7]) for r, x in large for m in closing['market']
                 if m[0] == 2 and m[1] >= r['day'] and m[2] == x['id']]
        assert moved == [('Giacomo Marino', 11, 'Transfer'), ('Matteo Colombo', 17, 'Huur'), ('Sam Dawson', 20, 'Huur')]
        for r, x in large:
            if 'stayed' in x:
                closing_row = next(p for p in closing['rows'] if p['id'] == x['id'])
                assert closing_row['team'] == r['buyer'] and not closing_row.get('loanMinutes')
                assert closing_row['actualClubMinutes'] == x['stayed']
    assert all(isclose(sum(r['costs'].values()), r['desk']['opportunity'], abs_tol=1e-8) for r in rows)
    assert [sum(r['costs'][k] > 1e-4 for r in rows) for k in ('development', 'own', 'promise')] == [123, 122, 12]
    case = {p['name']: p for p in data['probes'] if p['club'] == 'Newcastle United'}
    assert case['Endri Zhegrova']['fresh']['goal'] == 61
    assert 0.096 < case['Pablo Ramos']['noGoal']['score'] - case['Pablo Ramos']['score'] < 0.097
    assert case['Niklas Klein']['noGoal']['score'] == case['Niklas Klein']['score']
    assert len(offices['examples']) == 4
    for deal in offices['examples']:
        shots = deal['shots']
        assert len(shots) == 3 and len({s['side'] for s in shots}) == 3
        assert all(s['ok'] and s['moved'] and s['consent'] and not s['held'] for s in shots)
        assert all(isclose(payment, deal['fee'], abs_tol=1e-8) for s in shots for payment in s['price'])
        assert all(s['current'] == shots[0]['current'] for s in shots)
    save(base / 'verdringing.csv', [pair(r, x) for r, x in prior])
    save(base / 'eigen-jeugd.csv', [{**key(r, x), 'leeftijd': x['age'], **figures(x),
                                   'seizoen_bij_zelfde_club': round(x['stayed'], 2) if 'stayed' in x else None}
                                  for r, x in large])
    print(f'{len(rows)} huren, {len(prior)} combinaties met doel, {len(affected)} extra tekorten bij {len(flagged)} spelers.')
    print(f'{len(missed)} van {len(targets)} doelen gemist. Daarvan {len(missed & flagged)} met eerder gesignaleerd risico.')
    print(f'{len(large)} van {len(young)} vergelijkingen onder 23 met ten minste 450 minuten verlies in de raming.')
    print('Kantoorproef geslaagd bij vier dossiers in drie rollen.')


if __name__ == '__main__':
    main()
