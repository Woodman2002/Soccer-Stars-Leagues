"""Vergelijk gerichte marktproeven vanaf exact dezelfde speeldag."""
import csv
import json
from pathlib import Path
import sys


def schrijf(dest, naam, rows):
    with (dest / f'{naam}.csv').open('w', encoding='utf-8', newline='') as out:
        writer = csv.DictWriter(out, list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def vergelijk(src, dest):
    dest.mkdir(parents=True, exist_ok=True)
    punten, standen, bod, gekocht, lonen = [], [], [], [], []
    base = None
    for test in ('-', 'c230', 'c28'):
        a = json.loads((src / f'boek-{test}.json').read_text())
        if base is None:
            base = a
        for key in ('seed', 'year', 'build', 'round', 'first', 'end', 'player'):
            assert a[key] == base[key]
        assert a['decline'] == test
        assert a['checks'][0] == base['checks'][0]
        assert a['refusal'] == int(test != '-')
        assert [x for x in a['state'] if x['day'] == a['first']] == base['state'][:4]
        if test == '-':
            assert [x[0] for x in a['checks']] == [19, 22, 27]
        else:
            assert [(x['day'], x['id'], x['player']) for x in a['quotes'] if x['skip']] == [(a['day'], test, a['player'])]
        proef = 'oorspronkelijk' if test == '-' else f'zonder {test} dag {a["day"]}'
        for day, point in a['checks']:
            punten.append(dict(proef=proef, wereld=a['seed'], jaar=a['year'], ochtend=day,
                               archief=point, wereldcode=a['build'], wedstrijdcode=a['round']))
        for t in a['state']:
            basis = dict(proef=proef, ochtend=t['day'], club=t['id'], naam=t['club'])
            spelers = sorted([p['quality'] for p in t['roster']], reverse=True)
            assert t['players'] == len(spelers)
            assert t['five'] == sum(spelers[:5]) / 5
            assert t['bench'] == spelers[5:]
            assert t['wages'] == sum(p['pay'] * p.get('share', 1) for p in t['roster']) * 52
            standen.append(dict(**basis, kas=t['cash'], spelers=t['players'], beste_vijf=t['five'],
                                zesde=t['bench'][0], loonjaar=t['wages'], raming=t['annual'],
                                ruimte=t['annual'] - t['wages'], onbetaald=t['debt']))
            if t['day'] in (a['first'], a['end']):
                for p in t['roster']:
                    lonen.append(dict(**basis, id=p['p'], speler=p['name'], leeftijd=p['age'],
                                      niveau=p['quality'], weekloon=p['pay'], eigenaar=p.get('owner', t['id']),
                                      loonaandeel=p.get('share', 1), contract=p['years']))
        for r in a['proposals']:
            if r['player'] == a['player']:
                bod.append(dict(proef=proef, boddag=r['day'], club=r['id'], naam=r['club'], speler=r['name'],
                                loonbod=r['weekly'], tekengeldbod=r['sign'], geldig=int(r['held'])))
        for r in a['purchases']:
            gekocht.append(dict(proef=proef, tekendag=r['day'], van=r['from'], naar=r['to'],
                                id=r['p'], speler=r['name'], soort=r['kind'], prijs=r['price'],
                                weekloon=r['weekly'], contract_speler=r['years']))
    for name, rows in zip(('bron', 'clubs', 'biedingen', 'contracten', 'lonen'),
                          (punten, standen, bod, gekocht, lonen)):
        schrijf(dest, name, rows)
        print(name, len(rows))


if __name__ == '__main__':
    vergelijk(*(Path(x) for x in sys.argv[1:]))
