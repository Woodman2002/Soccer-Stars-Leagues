"""Vergelijk twee bundels met en zonder de namen die een clubpartner aandraagt."""
import argparse
import csv
import gzip
import json
from collections import Counter
from pathlib import Path
from statistics import median

MOMENTEN = [0, 1, 7, 17, 18, 27]
ZOMERS = [23901, 717, 64113, *range(2, 11)]
LOKETTEN = ('eerder', 'huidig')


def meting(root, sleutel, tips):
    naam = f"jaar-{sleutel}-{'met' if tips else 'zonder'}.jsonl"
    bestand = root / naam
    regels = [json.loads(r) for r in bestand.read_text().splitlines()]
    assert [r['day'] for r in regels] == MOMENTEN, naam
    for r in regels:
        assert r['tips'] is tips
        assert (r['seed'], r['year']) == ((23901, sleutel) if sleutel < 100 else (sleutel, 1))
        assert r['count'] >= r['names'] >= r['signed'] >= 0
        assert tips or r['count'] == 0
        assert r['moves'] >= r['loans'] >= r['partnerLoans']
        assert r['loans'] >= r['outside'] >= 0
        assert r['rented'] >= r['borrowers'] >= len(r['high'])
        assert len({c[0] for c in r['high']}) == len(r['high'])
        assert len({c[0] for c in r['small']}) == len(r['small'])
        assert all(0 <= n < 7 for _, n in r['small'])
        assert all(n >= 4 and k >= n >= p >= 0 for _, n, k, p in r['high'])
        if r['high']:
            assert max(x[1] for x in r['high']) == r['max']
        else:
            assert 0<=r['max']<4
        over = r['rented'] - sum(x[1] for x in r['high'])
        rest = r['borrowers'] - len(r['high'])
        assert rest <= over <= 3 * rest
        assert 272 >= r['borrowers']
    for a, b in zip(regels, regels[1:]):
        assert all(a[k] <= b[k] for k in ('calls', 'count', 'names', 'moves', 'loans', 'outside'))
    return regels


def tabel(doel, naam, rows):
    with (doel / naam).open('w', encoding='utf8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def standen(r):
    return dict(huurders=r['rented'], clubs_met_huur=r['borrowers'],
                minstens_vier=len(r['high']), meeste=r['max'],
                minder_dan_zeven=len(r['small']), minder_dan_vijf=sum(n < 5 for _, n in r['small']),
                van_partner=r['partnerLoans'], getipt_en_gehuurd=r['signed'],
                via_partner_bij_vier_of_meer=sum(q[3] for q in r['high']))


def verwerken(voor, na, doel, zomers=ZOMERS):
    if not __debug__:
        raise RuntimeError('Voer de controle zonder -O uit.')
    assert zomers and len(set(zomers)) == len(zomers)
    data, hashes, tab, diff, pieken, smal = [], {}, [], [], [], []
    for y in zomers:
        proef = {}
        for generatie, root in zip(LOKETTEN, (voor, na)):
            for tip in (True, False):
                reeks = meting(root, y, tip)
                for r in reeks:
                    assert hashes.setdefault(generatie, r['build']) == r['build']
                    data.append(r)
                    key = dict(versie=generatie, tips=int(tip), startwaarde=r['seed'], seizoen=r['year'], dag=r['day'])
                    tab.append(dict(**key, partners=r['active'], zoekbeurten=r['calls'], tips_verstrekt=r['count'],
                                    spelers_per_ontvanger_uniek=r['names'], alle_huurcontracten=r['loans'],
                                    naar_buiten=r['outside'], **standen(r)))
                    if r['day'] != 27:
                        continue
                    for club, n, k, m in r['high']:
                        pieken.append(dict(**key, club=club, huurlingen=n, selectie=k, eigen_op_club=k-n, via_partner=m))
                    for club, n in r['small']:
                        smal.append(dict(**key, club=club, inzetbaar=n))
                begin = {k: v for k, v in reeks[0].items() if k not in ('build', 'tips')}
                assert begin == proef.setdefault('begin', begin)
                proef[generatie, tip] = reeks
        for naam, links, rechts in [
            ('nieuwe_afweging', ('eerder', True), ('huidig', True)),
            ('nieuwe_afweging_zonder_tips', ('eerder', False), ('huidig', False)),
            ('invloed_tips_voor', ('eerder', False), ('eerder', True)),
            ('invloed_tips_na', ('huidig', False), ('huidig', True))]:
            for a, b in zip(proef[links], proef[rechts]):
                x, z = standen(a), standen(b)
                diff.append(dict(vergelijking=naam, startwaarde=a['seed'], seizoen=a['year'], dag=a['day'],
                                 **{k: z[k] - x[k] for k in x}))
    assert len(set(hashes.values())) == 2
    doel.mkdir(exist_ok=True, parents=True)
    raw = ''.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) + '\n' for r in data)
    (doel / 'waarnemingen.jsonl.gz').write_bytes(gzip.compress(raw.encode(), mtime=0))
    tabel(doel, 'meetdagen.csv', tab)
    tabel(doel, 'verschillen.csv', diff)
    if pieken:
        tabel(doel, 'veel_huur.csv', pieken)
    if smal:
        tabel(doel, 'krap.csv', smal)
    print(hashes)
    for versie in LOKETTEN:
        for tip in (1, 0):
            rows = [r for r in tab if r['versie'] == versie and r['tips'] == tip and r['dag'] == 27]
            print(versie, tip, len(rows), 'max', max(r['meeste'] for r in rows),
                  {k: sum(r[k] for r in rows) for k in list(rows[0])[6:] if k != 'meeste'})
    for pair in dict.fromkeys(r['vergelijking'] for r in diff):
        values = [r['huurders'] for r in diff if r['vergelijking'] == pair and r['dag'] == 27]
        print(pair, min(values), median(values), max(values), Counter((v > 0) - (v < 0) for v in values))


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    for key in ('voor', 'na', 'doel'):
        p.add_argument(key, type=Path)
    p.add_argument('--zomers', type=int, nargs='+', default=ZOMERS)
    args = p.parse_args()
    verwerken(**vars(args))
