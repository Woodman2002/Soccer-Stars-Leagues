"""Controleer de aansluitingen van de gespeelde loon- en transferproeven."""
from pathlib import Path
import csv
import unittest


def tabel(name):
    with (Path('docs/meting-3.0/markt/weeklonen') / f'{name}.csv').open(encoding='utf-8') as f:
        return list(csv.DictReader(f, delimiter=';'))


bron, groepen, keuzes, stappen, transacties = map(tabel, ('bron', 'groepen', 'keuzes', 'stappen', 'overgangen'))


def som(rows, kolom):
    return sum(int(x[kolom]) for x in rows)


class Loon(unittest.TestCase):
    def test_vijf_werelden(self):
        self.assertEqual(len(bron), 10)
        for nr in range(23901, 23906):
            oud, nieuw = [x for x in bron if int(x['wereld']) == nr]
            self.assertEqual(oud['buitenlandse_kandidaten'], nieuw['buitenlandse_kandidaten'])
            self.assertNotEqual(oud['wereldcode'], nieuw['wereldcode'])
            for afdruk in (oud, nieuw):
                self.assertEqual((afdruk['geldig'], afdruk['herladen']), ('1', '1'))
            g = [x for x in groepen if int(x['wereld']) == nr]
            s = [x for x in stappen if int(x['wereld']) == nr]
            self.assertEqual(len(g), 6)
            self.assertEqual(som(g, 'zelfde'), int(oud['contracten']))
            self.assertEqual(som(s, 'aantal'), int(nieuw['contracten']))
            self.assertEqual(som(s, 'aantal'), som(g, 'zelfde') + som(g, 'extra'))
            self.assertEqual(som(s, 'som'), som(g, 'week_na') + som(g, 'week_extra'))
            self.assertEqual([int(x['stap']) for x in s], [1, 5, 10, 25, 50, 100, 500, 1000])
            self.assertTrue(all(int(x['som']) % int(x['stap']) == 0 for x in s))

    def test_competities(self):
        rows = [r for r in groepen if r['klasse'] != '6']
        self.assertEqual(som(rows, 'zelfde'), 11963)
        self.assertEqual(som(rows, 'extra'), 0)
        self.assertEqual(som(rows, 'week_voor'), 78550434)
        self.assertEqual(som(rows, 'week_na'), 78543090)
        self.assertEqual(som(rows, 'gewijzigd'), 11310)
        self.assertEqual(som(rows, 'geen_tiental_voor'), 10745)
        self.assertEqual(som(rows, 'geen_tiental_na'), 1777)
        self.assertEqual(som([r for r in rows if r['klasse'] == '5'], 'zelfde'), 668)
        self.assertLess(max(float(r['verschil_max_pct']) for r in rows), 2)

    def test_buitenland(self):
        rows = [r for r in groepen if r['klasse'] == '6']
        self.assertEqual(som(rows, 'zelfde'), 5197)
        self.assertEqual(som(rows, 'extra'), len(keuzes))
        self.assertEqual(som(rows, 'week_extra'), som(keuzes, 'loon_na'))
        self.assertEqual([x['speler'] for x in keuzes], ['Yeferson Borges', 'Ardian Hasani'])
        for r in keuzes:
            self.assertLess(float(r['gewogen_kans_voor']), float(r['getal']))
            self.assertGreater(float(r['gewogen_kans_na']), float(r['getal']))
            self.assertGreater(int(r['loon_voor']), int(r['loon_na']))
            self.assertGreater(float(r['loondruk_voor']), float(r['loondruk_na']))

    def test_overgangen(self):
        self.assertEqual(len(transacties), 32)
        self.assertEqual(som(transacties, 'afwijkend'), 0)
        for soort, aantal in [('Transfer', 2495), ('Huur', 2681), ('Koopoptie', 24), ('Transfervrij', 2297)]:
            rows = [r for r in transacties if r['soort'] == soort]
            self.assertEqual(len(rows), 8)
            self.assertEqual(som(rows, 'aantal'), aantal)
            self.assertEqual(som(rows, 'som') % 1000, 0)
            for x in rows:
                self.assertGreaterEqual(int(x['aantal']), int(x['nul']))
                if soort == 'Transfervrij':
                    self.assertEqual(int(x['som']), 0)
                    self.assertEqual(int(x['nul']), int(x['aantal']))


if __name__ == '__main__':
    unittest.main()
