"""Herbereken de tellingen, inclusief het striktere parenonderzoek."""
from collections import Counter
import csv
import json
from itertools import product
from math import hypot
from pathlib import Path
from statistics import median
import sys


HERE = Path(__file__).resolve().parent
OLD = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'
NEW = 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'


def read(stem, folder=HERE):
    with (folder / (stem + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def key(r):
    return r['jaar'], r['id']


def index(rows):
    result = {key(r): r for r in rows}
    assert len(result) == len(rows)
    return result


def total(rows, field):
    return sum(int(x[field]) for x in rows)


def dist(left, right):
    def delta(k):
        x, y = int(left[k]), int(right[k])
        return abs(x - y) / max(1, abs(x) + abs(y))
    return delta('kas'), delta('jaarloon')


def paren():
    wait, fourth, pairs = [index(read(n)) for n in ('wacht', 'vierde', 'paren')]
    assert len(wait) == len(pairs) == 172 and wait.keys() == pairs.keys()
    assert len(fourth) == 639 and len(wait.keys() & fourth.keys()) == 7
    years = read('../duur121/wachtclubs')
    for s in years:
        k = s['seizoen'], s['id']
        a, b = wait[k], pairs[k]
        assert s['inschrijving'] == a['inschrijving'] and s['alle_gespeeld'] == a['duels']
        assert s['tekort_volgende'] == a['tekort_spelers_na']
        assert s['vergelijkingsclub'] == b['vierde']
        candidates = [r for (y, i), r in fourth.items() if y == k[0] and i != k[1] and r['land'] == a['land']]
        j = min(candidates, key=lambda x: (hypot(*dist(a, x)), x['id']))
        assert j['id'] == b['naaste']
        assert round(hypot(*dist(a, j)), 4) == float(s['afstand'])
    if len(sys.argv) > 1:
        yearbook = Path(sys.argv[1])
        others = index(read('clubs', yearbook))
        selected = index(read('wachtparen', yearbook))
        assert len(others) == 2720 and len(selected) == 161
        for k, item in selected.items():
            assert item['vierde_id'] == pairs[k]['naaste']
        for k, item in (wait | fourth).items():
            for pair in ('kas:kas_open jaarloon:lonen_jaar fit_begin:fit_open fit17:fit17 gemist:gemist duels:gespeeld '
                         'rechten:rechten locatie:locatie sponsor:sponsor competitie:duels_geld inkomsten_regulier:inkomsten '
                         'kosten_loon:spelersloon betaald_loon:betaald einde_dag:te_laat failliet:boedel kas_na:kas_slot '
                         'open_loon_na:loon_slot niveau_na:volgend').split():
                a, b = pair.split(':')
                assert item[a] == others[k][b], (k, pair)
        print('Jaarboeken van de afzonderlijke telling sluiten aan op de 804 betrokken clubjaren en alle 161 koppels.')

    eligible = [r for r in pairs.values() if r['niveau'] == '5']
    assert len(eligible) == 161
    groups = {(r['jaar'], r['land']) for r in eligible}
    assert len(groups) == 80
    for g in ('10', '15', '20', '25'):
        cap = int(g) / 100
        for y, country in groups:
            a = [r for r in eligible if r['land'] == country and r['jaar'] == y]
            b = [v for k, v in fourth.items() if k[0] == y and v['land'] == country]
            options = []
            for group in product([None] + b, repeat=len(a)):
                valid = [v['id'] for v in group if v]
                if len(valid) != len(set(valid)):
                    continue
                ds = [dist(m, n) for m, n in zip(a, group) if n]
                if all(max(d) <= cap for d in ds):
                    options.append((-len(valid), sum(hypot(*d) for d in ds)))
            chosen = [r['uniek_' + g] for r in a]
            selected = [j for j in chosen if j]
            assert len(selected) == len(set(selected))
            d = [dist(r, fourth[y, j]) for r, j in zip(a, chosen) if j]
            assert all(max(v) <= cap for v in d)
            assert (-len(d), sum(hypot(*v) for v in d)) == min(options)

    for t in read('vergelijking'):
        field = 'naaste' if t['groep'] == 'alle' else 'uniek_' + t['groep']
        q = [wait[key(r)] if t['niveau'] == '5' else fourth[r['jaar'], r[field]] for r in eligible if r[field]]
        assert len(q) == int(t['totaal'])
        assert len(set(map(key, q))) == int(t['clubjaren'])
        assert len({r['id'] for r in q}) == int(t['clubs'])
        for k in ('achterstand', 'gemist', 'failliet', 'einde_dag'):
            assert total(q, k) == int(t[k])
        for k in t:
            if k.endswith('_mediaan'):
                assert median(int(r[k[:-8]]) for r in q) == float(t[k])
        assert sum(int(x['kosten_loon']) > int(x['inkomsten']) for x in q) == int(t['meer_loon_dan_inkomsten'])
    assert Counter(x['eerste_bron'] for x in wait.values() if x['einde_dag'] != x['achterstand']) == {
        'jaarafrekening': 5, 'opening': 1, 'sale-voor': 1, 'hearing-voor': 1}
    return wait, fourth


def inschrijving(wait, fourth):
    assert Counter(x['niveau'] for x in wait.values()) == {'5': 161, '4': 7, '3': 2, '2': 2}
    assert sum(int(x['duels']) > 0 for x in wait.values()) == 154
    assert total(wait.values(), 'verschoven') == 5
    assert total(wait.values(), 'gemist') == 18
    assert sum(int(x['tekort_geld_na']) > 0 for x in wait.values()) == 36
    assert sum(int(x['tekort_spelers_na']) > 0 for x in wait.values()) == 20
    both = [x for x in wait.values() if min(int(x[k]) for k in ('tekort_geld_na', 'tekort_spelers_na')) > 0]
    assert Counter(x['ingeschreven_na'] for x in both) == {'1': 1, '0': 5, '': 3}
    assert {x['club'] for x in both if not x['ingeschreven_na']} == {'West Brom', 'Bordeaux', 'Roeselare'}
    assert sum(r['ingeschreven_na'] == '0' for r in wait.values()) == 5
    chosen = index(read('samenloop'))
    assert len(chosen) == 21
    assert set(chosen) == {k for k, r in (wait | fourth).items() if int(r['fit_begin']) < 5 and int(r['kas']) < int(r['open_loon'])}
    assert {x['club'] for x in chosen.values() if not int(x['gemist'])} == {'Mafra', 'Boavista', 'Cádiz'}
    fails = [x for x in chosen.values() if int(x['gemist'])]
    assert len(fails) == 18
    assert [n for n, v in Counter(x['club'] for x in fails).items() if v > 1] == ['VVV-Venlo']
    assert {x['club'] for x in fails if x['krediet']} == {'Portsmouth', 'FC Volendam'}
    assert sum(int(x['begroting_met']) >= 0 for x in fails) == 8
    for k, r in chosen.items():
        days = [d for d in read('dagstappen') if key(d) == k]
        assert days[0]['fase'] == 'opening' and days[-1]['fase'] == 'registration'
        assert (r['fit17'], r['tekort17']) == (days[-1]['fit'], days[-1]['tekort'])
        assert r['vijf_dag'] == next((d['dag'] for d in days if int(d['fit']) >= 5), '')
        assert r['gedekt_dag'] == next((d['dag'] for d in days if not int(d['tekort'])), '')
        assert int(r['begroting_met']) - int(r['begroting_zonder']) == int(r['verschil'])
        offer = next((x for x in read('bank') if key(x) == k and int(x['bedrag'])), {})
        assert r['krediet_dag'] == offer.get('dag', '') and r['krediet'] == offer.get('bedrag', '')
    assert all(int(x['bedrag']) >= int(x['tekort']) > 0 or x['reden'] for x in read('bank'))


def venlo():
    s = read('contracten')
    assert [int(r['bod']) for r in s] == [92, 153, 154]
    assert total(s, 'loonjaar') == 256672 and total(s, 'tekengeld') == 49000
    assert all(int(r['loonjaar']) == 52 * int(r['week']) for r in s)
    attempts = read('Willems')
    assert len(attempts) == len({x['dag'] for x in attempts}) == 85
    cols = ('begroting', 'gesprek', 'tekengeld', 'geweigerd')
    assert all(sum(int(x[k]) for k in cols) == int(x['varianten']) for x in attempts)
    assert [total(attempts, c) for c in cols] == [1407, 741, 75, 48]
    old, now, off = [json.loads(l) for l in (HERE / 'besluit.jsonl').read_text().splitlines()]
    assert old['worker'] == OLD and now['worker'] == off['worker'] == NEW
    assert old['bron'] == now['bron'] == off['bron'] and off['zonderNiveau']
    assert old['checks'] == off['checks']
    for group in (old, now):
        for r in group['checks']:
            assert r['kas'] == 470023 + r['bespaard']
            assert r['latere_inkomsten'] == (746624 if group is old else 592683)
            for x in r['offertes']:
                assert x['toegelaten'] == (group is old or len(r['zonder']) == 2)
    probes = [json.loads(l) for l in (HERE / 'vijftal.jsonl').read_text().splitlines()]
    assert len(probes) == 10
    for stamp in [(7, 0), (7, 27), (7, 164), (7, 172), (8, 0)]:
        a, b = [q for q in probes if (q['year'], q['day']) == stamp]
        assert a['hash'] == b['hash'] and a['worker'] == OLD and b['worker'] == NEW
        assert a['first'] == b['first'] and a['cash'] == b['cash']
        for v in [a, b]:
            assert len(v['youth']) == (2 if stamp[0] == 7 else 1)
            assert all(len(p['terms']) == 4 and all(k['accept'] and k['blocked'] for k in p['terms']) for p in v['youth'])
            if stamp[0] == 7:
                candidate = next(p for p in v['renewals'] if p['name'] == 'Boaz Willems')
                assert candidate['retain'] and not candidate['ai']
                assert len(candidate['options']) == 3 and all(not k['allowed'] for k in candidate['options'])
    a = read('VVV')
    assert len(a) == 10 and [x['fit17'] for x in a[-3:]] == ['4', '2', '1']
    assert [x['failliet'] for x in a[-3:]] == ['0', '0', '1']


if __name__ == '__main__':
    inschrijving(*paren())
    venlo()
    print('172 betrokken clubjaren, 639 clubjaren in de vierde klasse, 161 vergelijkingen, 21 combinaties van tekorten.')
    print('VVV-Venlo gecontroleerd bij beide voorcontracten, de verlengingen en de drie gemiste inschrijvingen.')
