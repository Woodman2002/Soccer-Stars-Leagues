"""Controleer de jaarzitting vanuit de onderliggende spelers en boedels."""
import csv
from collections import defaultdict
from pathlib import Path
import unittest


def tabel(name):
    with (Path('docs/meting-3.0/markt/slotrechten') / f'{name}.csv').open(encoding='utf-8') as f:
        return list(csv.DictReader(f, delimiter=';'))


bron, clubs, spelers, uitstroom = map(tabel, ('bron', 'zittingen', 'rechten', 'uitstroom'))


class Zittingen(unittest.TestCase):
    def test_controlepunten(self):
        self.assertEqual(len(bron), 18)
        for reeks in ('68', '121'):
            for jaar in ('1', '2', '3', '4'):
                rows = [r for r in bron if r['reeks'] == reeks and r['jaar'] == jaar]
                for veld in ('archief', 'controlepunt', 'wedstrijdcode'):
                    self.assertEqual(len(set(x[veld] for x in rows)), 1)
                self.assertEqual(len(set(x['wereldcode'] for x in rows)), 3 if jaar == '4' else 2)
                for x in rows:
                    self.assertEqual((x['geldig'], x['herladen']), ('1', '1'))

    def test_zittingen(self):
        grouped = defaultdict(list)
        self.assertEqual(len(spelers), 705)
        self.assertEqual(len(clubs), 93)
        for p in spelers:
            grouped[p['reeks'], p['jaar'], p['id']].append(p)
            self.assertEqual(p['gestopt'], p['in_archief'])
            self.assertEqual(p['over'], '0' if int(p['gestopt']) else p['waarde'])
            self.assertGreater(int(p['contract']), 1)
        self.assertEqual(len(grouped), len(clubs))
        for t in clubs:
            rows = grouped[t['reeks'], t['jaar'], t['id']]
            self.assertEqual(len(set(r['speler'] for r in rows)), int(t['geteld']))
            self.assertEqual(sum(not int(r['gestopt']) for r in rows), int(t['over']))
            self.assertEqual(sum(int(r['waarde']) for r in rows), int(t['waarde_voor']))
            self.assertEqual(sum(int(r['over']) for r in rows), int(t['waarde_na']))

    def test_een_uitspraak(self):
        wijzigingen = [t for t in clubs if t['eerder'] != t['daarna']]
        t, = wijzigingen
        self.assertEqual((t['reeks'], t['jaar'], t['club']), ('121', '4', 'Heist'))
        self.assertEqual((t['eerder'], t['daarna']), ('drop', 'bankrupt'))
        self.assertLess(int(t['dekking_na']), int(t['tekort']))
        self.assertGreater(int(t['dekking_voor']), int(t['tekort']))
        self.assertEqual((int(t['waarde_voor']), int(t['waarde_na'])), (162000, 117000))

    def test_eigen_afweging(self):
        stopped = [p for p in spelers if int(p['gestopt'])]
        self.assertEqual(len(stopped), 21)
        self.assertEqual(sum(int(p['waarde']) for p in stopped), 8211000)
        self.assertEqual(min(int(p['leeftijd']) for p in stopped), 25)
        self.assertTrue(any(int(p['leeftijd']) > 35 and not int(p['gestopt']) for p in spelers))
        self.assertEqual(sum(t['geteld'] != t['over'] for t in clubs), 20)

    def test_herstart(self):
        self.assertEqual(len(set(p['id'] for p in uitstroom)), 13)
        for p in uitstroom:
            self.assertEqual(p['nieuwe_kern'], '7')
            self.assertEqual(int(p['vrij']) + int(p['in_archief']), 1)
        self.assertEqual(sum(int(p['in_archief']) for p in uitstroom if p['club'] == 'c232'), 2)
        self.assertEqual(sum(int(p['vrij']) for p in uitstroom if p['club'] == 'c230'), 5)


if __name__ == '__main__':
    unittest.main()
