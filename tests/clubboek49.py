"""Controleer afzonderlijk de contracten, volledige kernen en kas per ochtend."""
import csv
from collections import defaultdict
from pathlib import Path
import unittest


def tabel(name):
    with (Path('docs/meting-3.0/markt/clubbod') / f'{name}.csv').open(encoding='utf-8') as f:
        return list(csv.DictReader(f, delimiter=';'))


basis, wacht, minder = 'oorspronkelijk', 'zonder c230 dag 19', 'zonder c28 dag 20'
clubs = {(t['proef'], t['club'], int(t['ochtend'])): t for t in tabel('clubs')}
deals = tabel('contracten')


class Markt(unittest.TestCase):
    def test_ochtend(self):
        src = tabel('bron')
        self.assertEqual(len(set(x['archief'] for x in src if x['ochtend'] == '19')), 1)
        self.assertEqual([x['ochtend'] for x in src if x['proef'] == basis], ['19', '22', '27'])
        for col in ('wereldcode', 'wedstrijdcode'):
            self.assertEqual(len(set(x[col] for x in src)), 1)
        self.assertEqual(len(clubs), 3 * 4 * 9)
        for club in ('c230', 'c28', 'c224', 'c262'):
            for test in (wacht, minder):
                self.assertEqual({**clubs[test, club, 19], 'proef': basis}, clubs[basis, club, 19])

    def test_bod_en_handtekening(self):
        rows = tabel('biedingen')
        self.assertEqual([sum(r['proef'] == x for r in rows) for x in (basis, wacht, minder)], [4, 4, 3])
        self.assertEqual([r['boddag'] for r in rows if r['club'] == 'c230'], ['19', '20', '19'])
        self.assertFalse(any(r['club'] == 'c28' and r['proef'] == minder for r in rows))
        actual = [(r['proef'], r['naar'], r['tekendag'], r['weekloon']) for r in deals if r['id'] == 'p196u2ls-6']
        self.assertEqual(actual, [(basis, 'c230', '20', '1326'), (wacht, 'c28', '20', '1264'),
                                  (minder, 'c230', '20', '1307')])

    def test_huur(self):
        r, = [r for r in deals if r['naar'] == 'c230' and r['proef'] == wacht]
        self.assertEqual((r['speler'], r['soort'], r['prijs'], r['tekendag']), ('Mattia Rossi', 'Huur', '12000', '22'))
        p, = [p for p in tabel('lonen') if p['id'] == r['id']]
        self.assertEqual((p['eigenaar'], p['loonaandeel'], p['weekloon']), ('c158', '1', '1854'))

    def test_alle_lonen(self):
        grouped = defaultdict(list)
        for r in tabel('lonen'):
            grouped[r['proef'], r['club'], int(r['ochtend'])].append(r)
        self.assertEqual(len(grouped), 3 * 4 * 2)
        for key, players in grouped.items():
            t = clubs[key]
            self.assertEqual(int(t['spelers']), len(set(p['id'] for p in players)))
            self.assertEqual(int(t['loonjaar']), 52 * sum(int(p['weekloon']) * float(p['loonaandeel']) for p in players))
            self.assertEqual(int(t['ruimte']), int(t['raming']) - int(t['loonjaar']))
            self.assertEqual(float(t['beste_vijf']), sum(sorted(int(p['niveau']) for p in players)[-5:]) / 5)

    def test_verschillen(self):
        a, b, c = (clubs[key, 'c230', 27] for key in (basis, wacht, minder))
        self.assertEqual(int(b['kas']) - int(a['kas']), 4180)
        self.assertEqual(int(b['loonjaar']) - int(a['loonjaar']), 52 * (1854 - 1326))
        self.assertEqual(int(c['kas']) - int(a['kas']), 2 * (1326 - 1307))
        self.assertEqual(int(c['loonjaar']) - int(a['loonjaar']), -52 * (1326 - 1307))
        self.assertFalse(any(int(t['onbetaald']) for t in clubs.values()))


if __name__ == '__main__':
    unittest.main()
