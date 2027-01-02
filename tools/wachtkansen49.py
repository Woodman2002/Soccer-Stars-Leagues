"""Vergelijk ingeschreven en uitgevallen clubs vanuit dezelfde jaaropeningen."""
import argparse
from collections import defaultdict
import csv
from itertools import product
import gzip
import json
from math import hypot
from pathlib import Path
from statistics import median


SHA = '99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'


def lees(p):
    with p.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


def schrijf(p, rows):
    with p.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def jaar(root, y, part):
    with gzip.open(root / f'season-{y}-{part}.json.gz') as f:
        w = json.load(f)
    assert w['build'] == SHA and w['year'] == y and w['seed'] == 23901 and not w.get('issues')
    assert len(w['clubs']) == 272
    return w['clubs']


def geld(x):
    return round(1000 * (x or 0))


def afwijking(x, y):
    return abs(x - y) / (abs(x) + abs(y)) if x or y else 0


def afstand(x, y):
    return tuple(afwijking(x[k], y[k]) for k in ('kas', 'jaarloon'))


def koppels(groep, grens):
    # Maximaliseer de dekking per land en jaar, dan de overeenkomst.
    # Dezelfde vierdeklasser kan maar eenmaal in de gekozen reeks zitten.
    a = sorted(k for k, x in groep.items() if x['niveau'] == 5)
    b = sorted(k for k, x in groep.items() if x['niveau'] == 4)
    d = {(i, j): afstand(groep[i], groep[j]) for i in a for j in b}
    opties = [[j for j in b if max(d[i, j]) <= grens] + [''] for i in a]
    keuzes = []
    for z in product(*opties):
        gebruikt = [j for j in z if j]
        if len(set(gebruikt)) != len(gebruikt):
            continue
        som = sum(hypot(*d[i, j]) for i, j in zip(a, z) if j)
        keuzes.append((-len(gebruikt), som, z))
    return {i: j for i, j in zip(a, min(keuzes)[2]) if j}


def toezicht(src, y):
    metingen = {}
    with gzip.open(src / f'herstel-{y}.jsonl.gz') as f:
        for line in f:
            if b'"event":"entry"' not in line:
                continue
            t = json.loads(line)
            assert t['day'] == 17 and t['year'] == y and t['id'] not in metingen
            metingen[t['id']] = t
    assert len(metingen) == 272
    return metingen


def dagtekort(src, y):
    late = set()
    with gzip.open(src / f'continuity-{y}.jsonl.gz') as f:
        for line in f:
            jaar, dag, fase, club, kas, spelers, trainer, rest = line.split(b',', 7)
            if fase == b'"day"' and int(jaar[1:]) == y and (float(spelers) > 0 or float(trainer) > 0):
                late.add(json.loads(club))
    return late


def overzicht(src, bron):
    known = bron / 'duur121'
    first = {(int(r['jaar']), r['id']): r for r in lees(bron / 'signalen121/clubjaren.csv')}
    waits = {(int(r['seizoen']), r['id']): r for r in lees(known / 'wachtclubs.csv')}
    enrol = {(int(r['jaar']), r['club']): r for r in lees(known / 'Inschrijving.csv')}
    yearbook = {(int(r['seizoen']), r['id']): r for r in lees(known / 'jaren/clubjaren.csv')}
    assert len(enrol) == len(yearbook) == 2720
    assert len(first) == 558 and len(waits) == 172
    alle, opening = {}, jaar(src, 1, 'opening')
    for y in range(1, 11):
        entries = toezicht(src, y)
        late = dagtekort(src, y)
        close, nxt = jaar(src, y, 'cash'), jaar(src, y + 1, 'opening')
        for i, t in opening.items():
            n, e, c = nxt[i], entries[i], close[i]
            key = y, i
            s, q, m = enrol[key], yearbook[key], first.get(key, {})
            f = c['ledger']
            assert s['naam'] == t['name'] == q['club'] == n['name']
            assert int(s['klasse_start']) == t['division']
            assert int(s['bedrag_open']) == geld(t['cash'])
            assert int(s['bedrag17']) == geld(e['cash'])
            assert int(s['niveau17']) == e['watch']
            assert geld(c['cash']) == geld(n['cash']) == int(q['saldo_eur'])
            assert geld(c['arrears']) == geld(n['arrears']) == int(q['open_loon_eur'])
            assert geld(f.get('playerCost11')) == int(q['loonlast_eur'])
            assert key in waits or (not int(s['niet_ingeschreven']) and t['division'] != 5)
            later = enrol.get((y + 1, i))
            fact = waits.get(key, {})
            gemist = int(s['niet_ingeschreven'])
            if fact:
                assert geld(t['annualWages']) == int(fact['jaarloon'])
                assert int(fact['gemist']) == gemist
                assert int(fact['alle_gespeeld']) == int(s['uitgespeeld'])
                assert int(fact['failliet']) == int(q['failliet'] == 'True')
                if later:
                    assert max(0, 5 - int(later['fit_open'])) == int(fact['tekort_volgende'])
            if t['division'] < 4 and not fact and i != 'c28':
                continue
            regulier = geld(f.get('leagueNet41'))
            inkomsten = geld(f.get('outlook42', {}).get('actual'))
            assert int(q['duels_netto_eur']) - regulier == int(q['inkomsten_eur']) - inkomsten
            loan = geld(e['players']) + geld(e['coach'])
            gap = max(0, loan - geld(e['cash']))
            after = max(0, geld(n['arrears']) - geld(n['cash']))
            report = dict(jaar=y, land=t['country'], id=i, club=t['name'], niveau=t['division'],
                kas=geld(t['cash']), jaarloon=geld(t['annualWages']), loonruimte=geld(t['annualCapacity']),
                schuld=geld(t['debt']), open_loon=geld(t['arrears']), fit_begin=int(s['fit_open']),
                tekort_begin=max(0, 5 - int(s['fit_open'])), verbod_begin=int(s['verbod_open']),
                fit17=int(s['fit17']), kas17=geld(e['cash']), loon17=loan, tekort_geld17=gap,
                verbod17=int(s['verbod17']), inschrijving=fact.get('inschrijving', 'toegelaten'), gemist=gemist,
                verschoven=int(fact.get('inschrijving') == 'doorgeschoven naar divisie 4'),
                promotie=fact.get('promotie', ''), duels=int(s['uitgespeeld']), verstek=int(s['zelf_verstek']),
                rechten=geld(f.get('rights')), locatie=geld(f.get('venue42')), sponsor=geld(f.get('sponsor20')),
                duels_netto=int(q['duels_netto_eur']), basis=int(q['basis_eur']), inkomsten=int(q['inkomsten_eur']),
                competitie=regulier, inkomsten_regulier=inkomsten, einde_dag=int(i in late), eerste_bron=m.get('bron', ''),
                kosten_loon=int(q['loonlast_eur']), betaald_loon=int(q['uitbetaald_eur']),
                loon_vanaf=m.get('loon', ''), krediet_vanaf=m.get('krediet', ''), maatregel=m.get('type', ''),
                achterstand=int(bool(m.get('loon'))), failliet=int(q['failliet'] == 'True'),
                niveau_na=n['division'], kas_na=geld(n['cash']), open_loon_na=geld(n['arrears']),
                tekort_geld_na=after, tekort_spelers_na=fact.get('tekort_volgende', ''),
                ingeschreven_na=1-int(later['niet_ingeschreven']) if later else '',
                fit17_na=int(later['fit17']) if later else '')
            alle[key] = report
        opening = nxt
    return alle, waits


def analyse(alle, waits, out):
    groepen = defaultdict(dict)
    for (y, i), t in alle.items():
        groepen[y, t['land']][i] = t
    assert len(groepen) == 80
    paren, selecties, leden = [], defaultdict(list), []
    for (y, land), g in sorted(groepen.items()):
        vrij = {grens: koppels(g, grens) for grens in (.10, .15, .20, .25)}
        for i, t in sorted(g.items()):
            r = waits.get((y, i))
            if not r:
                continue
            leden.append(t)
            assert r['land'] == land
            buren = [j for j, v in g.items() if v['niveau'] == 4 and i != j]
            j = min(buren, key=lambda x: (hypot(*afstand(t, g[x])), x))
            v = g[j]
            a, b = afstand(t, v)
            assert (v['club'], v['kas'], v['jaarloon']) == (r['vergelijkingsclub'], int(r['vergelijkingskas']), int(r['vergelijkingsloon']))
            assert round(hypot(a, b), 4) == float(r['afstand'])
            paren.append(dict(jaar=y, land=land, id=i, club=t['club'], niveau=t['niveau'], naaste=j, vierde=v['club'],
                verschil_kas=round(a, 5), verschil_loon=round(b, 5), afstand=r['afstand'], kas=t['kas'], kas4=v['kas'],
                jaarloon=t['jaarloon'], jaarloon4=v['jaarloon'], fit17=t['fit17'], fit17_4=v['fit17'],
                gemist=t['gemist'], gemist4=v['gemist'], loon_te_laat=t['achterstand'], loon_te_laat4=v['achterstand'],
                failliet=t['failliet'], failliet4=v['failliet'],
                **{f'uniek_{round(100*k)}': keus.get(i, '') for k, keus in vrij.items()}))
            if t['niveau'] != 5:
                continue
            selecties['alle'].append((t, v))
            for k, keuze in vrij.items():
                if i in keuze:
                    selecties[str(round(100*k))].append((t, g[keuze[i]]))
    totals = []
    for key, batch in selecties.items():
        for klasse in (5, 4):
            q = [x[5 - klasse] for x in batch]
            rows = {(x['jaar'], x['id']) for x in q}
            assert key == 'alle' or len(rows) == len(q)
            record = dict(groep=key, niveau=klasse, totaal=len(q), clubjaren=len(rows), clubs=len({x['id'] for x in q}))
            for m in 'kas jaarloon basis duels_netto inkomsten competitie inkomsten_regulier kosten_loon duels'.split():
                record[m + '_mediaan'] = median(x[m] for x in q)
            for m in 'gemist achterstand einde_dag failliet'.split():
                record[m] = sum(x[m] for x in q)
            record['onder_vijf'] = sum(x['fit_begin'] < 5 for x in q)
            record['opeisbaar_opening'] = sum(x['kas'] < x['open_loon'] for x in q)
            record['meer_loon_dan_inkomsten'] = sum(x['kosten_loon'] > x['inkomsten'] for x in q)
            totals.append(record)
    assert len(selecties['alle']) == 161
    assert len(leden) == len(paren) == 172
    schrijf(out / 'paren.csv', paren)
    schrijf(out / 'vergelijking.csv', totals)
    schrijf(out / 'wacht.csv', leden)
    schrijf(out / 'vierde.csv', [x for x in alle.values() if x['niveau'] == 4])
    schrijf(out / 'VVV.csv', [x for x in alle.values() if x['id'] == 'c28'])


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    for key in ('opnamen', 'bestaand', 'uit'):
        args.add_argument(key, type=Path)
    opt = args.parse_args()
    opt.uit.mkdir(exist_ok=True, parents=True)
    analyse(*overzicht(opt.opnamen, opt.bestaand), opt.uit)
