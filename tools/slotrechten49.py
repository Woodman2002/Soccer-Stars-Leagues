"""Vergelijk per beoordeling de rechten uit de volledige jaarzittingen."""
from pathlib import Path
import csv
import json
import sys


def euro(n):
    return round(1000 * n)


def schrijf(dest, naam, rows):
    with (dest / f'{naam}.csv').open('w', encoding='utf-8', newline='') as out:
        writer = csv.DictWriter(out, list(rows[0]), delimiter=';', lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    print(naam, len(rows))


def vergelijk(src, dest):
    dest.mkdir(parents=True, exist_ok=True)
    punten, clubs, spelers, uitstroom = [], [], [], []
    def lees(name):
        return json.loads((src / f'{name}.json').read_text())
    for test in (68, 121):
        for jaar in range(1, 5):
            token = f'{test}-{jaar}-'
            basis = lees(token + 'basis')
            proef = lees(token + 'proef')
            assert basis['same'] and basis['changed'] == basis['build']
            assert proef['changed'] != proef['build']
            actueel = lees(token + 'actueel') if jaar == 4 else None
            for naam, item in (('oorspronkelijk', basis), ('afzonderlijk', proef), ('volledige proef', actueel)):
                if not item:
                    continue
                assert not item['missing']
                assert item['valid'] and item['reload']
                for key in ('seed', 'year', 'build', 'round', 'start', 'next'):
                    assert item[key] == basis[key], key
                punten.append(dict(reeks=test, jaar=jaar, variant=naam, clubs_met_rechten=len(item['all']),
                                   geteld=sum(c['contracts'] for c in item['all']), verschil_besluit_klasse=len(item['moves']),
                                   geldig=int(item['valid']), herladen=int(item['reload']), archief=item['start'],
                                   controlepunt=item['next'], wedstrijdcode=item['round'], wereldcode=item['changed']))
            if not actueel:
                actueel = proef
            for variant in (proef, actueel):
                assert set(c['id'] for c in variant['all']) == set(c['id'] for c in basis['all'])
            for oud in basis['all']:
                select = lambda item: next(c for c in item['all'] if c['id'] == oud['id'])
                nieuw, nu = select(proef), select(actueel)
                for c in (oud, nieuw, nu):
                    assert len(c['used']) == c['contracts']
                    assert sum(euro(p['net']) for p in c['used']) == euro(c['amount'])
                assert nieuw['contracts'] == nu['contracts']
                assert nieuw['action'] == nu['action']
                assert oud['shortfall'] == nieuw['shortfall']
                key = dict(reeks=test, jaar=jaar, id=oud['id'], club=oud['name'])
                clubs.append(dict(**key, tekort=euro(oud['shortfall']), geteld=oud['contracts'],
                                  over=nieuw['contracts'], waarde_voor=euro(oud['amount']), waarde_na=euro(nieuw['amount']),
                                  dekking_voor=euro(oud['eligible']), dekking_na=euro(nieuw['eligible']),
                                  eerder=oud['action'], daarna=nieuw['action']))
                for p in oud['used']:
                    q = next((x for x in nieuw['used'] if x['id'] == p['id']), None)
                    assert bool(q) != p['retired']
                    assert p['retired'] == p['archived']
                    if q:
                        assert p['net'] == q['net'] and not q['retired']
                    spelers.append(dict(**key, speler=p['id'], naam=p['name'], leeftijd=p['age'],
                                        contract=p['years'], jaarontwikkeling=p.get('development'), gestopt=int(p['retired']),
                                        in_archief=int(p['archived']), waarde=euro(p['net']), over=euro(q['net']) if q else 0))
            for e in proef['affected']:
                # Alleen de hier onderzochte jaarzittingen met onderpand.
                # Een eerder gesloten boedel kon al tijdens het jaar spelers vrijgeven.
                if not any(t['id'] == e['id'] for t in proef['all']):
                    continue
                for p in e['players']:
                    assert int(p['archived']) + int(p['free']) == 1
                    uitstroom.append(dict(reeks=test, jaar=jaar, club=e['id'], id=p['id'],
                                          in_archief=int(p['archived']), vrij=int(p['free']), nieuwe_kern=e['roster']))
    for name, rows in zip(('bron', 'zittingen', 'rechten', 'uitstroom'), (punten, clubs, spelers, uitstroom)):
        schrijf(dest, name, rows)


if __name__ == '__main__':
    vergelijk(*(Path(x) for x in sys.argv[1:]))
