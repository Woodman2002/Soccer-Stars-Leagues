"""Onderzoek de eerste acties bij minder dan vijf spelers en acuut geldtekort."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
import sys
from wachtkansen49 import SHA, lees, schrijf, geld


def momenten(root, jaar, clubs):
    events = defaultdict(list)
    with gzip.open(root / f'herstel-{jaar}.jsonl.gz') as f:
        for line in f:
            if b'"event":"opening"' not in line and b'"event":"review"' not in line and b'"event":"entry"' not in line:
                continue
            r = json.loads(line)
            if r['day'] > 17:
                break
            if r['id'] not in clubs:
                continue
            assert r['year'] == jaar
            events[r['id']].append(r)
    budget = {}
    bank = []
    for i, ev in events.items():
        opening, entry = ev[0], ev[-1]
        assert opening['event'] == 'opening' and entry['event'] == 'entry'
        e = entry['entry']
        assert geld(e['difference']) == geld(e['entered']['closing']) - geld(e['absent']['closing'])
        budget[i] = dict(rechten_bij_deelname=geld(e['entered']['rights']), begroting_met=geld(e['entered']['closing']),
                         begroting_zonder=geld(e['absent']['closing']), verschil=geld(e['difference']))
        for r in ev[:-1]:
            q = r.get('credit') or r['bank']
            vraag = max(0, geld(r['players']) + geld(r['coach']) - geld(r['cash']))
            aanbod = geld(q.get('amount'))
            assert not q['ok'] or 0 < vraag <= aanbod
            bank.append(dict(jaar=jaar, id=i, club=clubs[i]['club'], dag=r['day'], fase=r['event'], tekort=vraag,
                             bedrag=aanbod, reden=q['reason'] if vraag else 'Geen opeisbaar tekort'))
    assert set(budget) == set(clubs)
    return budget, bank


def vroege_dagen(root, jaar, clubs):
    dagen = defaultdict(list)
    with gzip.open(root / f'continuity-{jaar}.jsonl.gz') as f:
        for line in f:
            r = json.loads(line)
            if r[1] > 17:
                break
            i = r[3]
            if i not in clubs or r[2] not in ('opening', 'day', 'registration'):
                continue
            assert r[0] == jaar
            if r[21] is not None:
                assert r[10] == sum(p[5] for p in r[21])
            if dagen[i] and dagen[i][-1]['fase'] == 'registration':
                continue
            kas, spelers, trainer = map(geld, r[4:7])
            dagen[i].append(dict(jaar=jaar, id=i, club=clubs[i]['club'], dag=r[1], fase=r[2], fit=r[10], kas=kas,
                  spelers=spelers, trainer=trainer, tekort=max(0, spelers + trainer - kas), toezicht=r[8],
                  schuld=geld(r[7]), vast=geld(r[24]), verkocht_bezit=geld(r[28]['liquidation'])))
    assert set(dagen) == set(clubs)
    return dagen


def bewijs(root, out):
    keus = {}
    for naam in ('wacht', 'vierde'):
        for r in lees(out / (naam + '.csv')):
            if int(r['fit_begin']) < 5 and int(r['kas']) < int(r['open_loon']):
                k = int(r['jaar']), r['id']
                assert k not in keus or keus[k] == r
                keus[k] = r
    assert len(keus) == 21
    besluiten, dagen, cases = [], [], []
    for y in sorted(set(k[0] for k in keus)):
        clubs = {i: x for (j, i), x in keus.items() if y == j}
        budget, b = momenten(root, y, clubs)
        besluiten.extend(b)
        for i, obs in vroege_dagen(root, y, clubs).items():
            nu = clubs[i]
            dagen.extend(obs)
            start, eind = obs[0], obs[-1]
            assert start['fase'] == 'opening' and eind['fase'] == 'registration'
            assert start['fit'] == int(nu['fit_begin']) and eind['fit'] == int(nu['fit17'])
            assert eind['tekort'] == int(nu['tekort_geld17'])
            def eerste(test):
                return next((x['dag'] for x in obs if test(x)), '')
            ja = next((x for x in b if x['id'] == i and x['bedrag'] > 0), {})
            cases.append(dict(jaar=y, land=nu['land'], id=i, club=nu['club'], niveau=nu['niveau'], fit_begin=start['fit'],
                tekort_begin=start['tekort'], verbod_begin=nu['verbod_begin'], krediet_dag=ja.get('dag', ''),
                krediet=ja.get('bedrag', ''), gedekt_dag=eerste(lambda x: x['tekort'] == 0),
                onder_verbod_dag=eerste(lambda x: x['toezicht'] >= 6), vijf_dag=eerste(lambda x: x['fit'] >= 5),
                fit17=eind['fit'], tekort17=eind['tekort'], gemist=nu['gemist'], failliet=nu['failliet'], **budget[i]))
    schrijf(out / 'samenloop.csv', cases)
    schrijf(out / 'dagstappen.csv', dagen)
    schrijf(out / 'bank.csv', besluiten)


def gebeurtenissen(root, out):
    with gzip.open(root / 'duels-4.json.gz') as f:
        g = json.load(f)
    assert g['build'] == SHA and g['year'] == 4
    games = [x for x in g['results'] if x['type'] == 'league' and x['code'] == 'Nederland/2']
    assert len(games) == 56 and max(x['day'] for x in games) == 146
    table = Counter()
    for x in games:
        for k, club in enumerate((x['h'], x['a'])):
            u, v = x['sc'][k], x['sc'][1-k]
            table[club] += 3 if u > v else int(u == v)
    assert table.most_common()[-1] == ('c28', 12) and table.most_common()[-2][1] == 15
    with gzip.open(root / 'season-5-opening.json.gz') as f:
        t = json.load(f)['clubs']['c28']
    wages = sum(geld(x['weekly']) for x in t['roster']) * 52
    assert len(t['roster']) == 12 and wages == geld(t['annualWages']) == 730652
    with gzip.open(root / 'season-4-events.jsonl.gz') as f:
        rows = [json.loads(l) for l in f if b'"c28"' in l and (b'"event":"pre-offer"' in l or b'"event":"pre-decision"' in l)]
    starts = []
    for r in rows:
        if r['event'] != 'pre-offer':
            continue
        p = next(x for x in t['roster'] if x['id'] == r['player'])
        a, = [x for x in rows if x['event'] == 'pre-decision' and x['player'] == p['id']]
        assert r['year'] == a['year'] == 4 and r['submitted'] and r['club'] == a['winner'] == 'c28'
        assert [p['weekly'], p['contract']] == [r['weekly'], r['years']]
        starts.append(dict(speler=p['name'], id=p['id'], bod=r['day'], getekend=a['day'], week=geld(p['weekly']),
            loonjaar=52 * geld(p['weekly']), jaren=p['contract'], tekengeld=geld(r['signing']), geldige_biedingen=a['assessment']['valid']))
    assert len(starts) == 3 and sum(x['loonjaar'] for x in starts) == 256672
    schrijf(out / 'contracten.csv', starts)
    with gzip.open(root / 'season-7-events.jsonl.gz') as f:
        acts = [json.loads(l) for l in f if b'"p18wjpgo-4"' in l and b'"event":"renewal"' in l and b'"club":"c28"' in l]
    data = []
    for a in acts:
        assert a['year'] == 7 and not a['accepted']
        variants = a['review']['variants44']
        totals = Counter(x['decision'] for x in variants)
        assert not set(totals) - {'funding', 'negotiation', 'signing', 'refused'}
        reasons = Counter(x['reason'] for x in variants if x['decision'] == 'funding')
        assert sum(reasons.values()) == totals['funding']
        data.append(dict(dag=a['day'], kas=geld(a['cash']), loon=geld(a['arrears']), toezicht=a['watch'],
            varianten=len(variants), begroting=totals['funding'], gesprek=totals['negotiation'],
            tekengeld=totals['signing'], geweigerd=totals['refused'], reden_begroting=' / '.join(f'{v} × {k}' for k, v in reasons.items())))
    assert len(data) == len(set(r['dag'] for r in data)) == 85
    schrijf(out / 'Willems.csv', data)


if __name__ == '__main__':
    root, out = map(Path, sys.argv[1:])
    bewijs(root, out)
    gebeurtenissen(root, out)
