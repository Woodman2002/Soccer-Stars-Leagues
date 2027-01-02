"""Controleer de boedel en de afzonderlijke keuzes vanaf de jaarzitting."""
import csv
from collections import Counter
import math
from pathlib import Path
import unittest

markt = Path(__file__).resolve().parents[1] / 'docs/meting-3.0/markt'


def lees(naam, bron='herstart'):
    with (markt / bron / f'{naam}.csv').open(encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))


class Herstart(unittest.TestCase):
    def test_schulden_en_einde_contract(self):
        zittingen = {r['id']: r for r in lees('zittingen', 'slotrechten')
                     if r['reeks'] == '121' and r['jaar'] == '4'}
        uitstroom = lees('uitstroom', 'slotrechten')
        self.assertEqual({'c230', 'c232'}, {r['id'] for r in lees('boedel')})
        for row in lees('boedel'):
            zitting = zittingen[row['id']]
            namen = [r for r in uitstroom if r['club'] == row['id']]
            self.assertEqual(int(row['spelers']), len(namen))
            self.assertEqual(int(row['archief']), sum(int(r['in_archief']) for r in namen))
            self.assertEqual(zitting['tekort'], row['boedelschuld'])
            self.assertEqual(zitting['over'], row['erkend'])
            self.assertEqual(zitting['waarde_na'], row['spelerwaarde'])
            self.assertGreater(int(row['tekort_na_verkoop']), int(row['spelerwaarde']) + int(row['overige_dekking']))
            self.assertGreaterEqual(int(row['boedelschuld']), int(row['spelersloon']) + int(row['trainersloon']))

    def test_opening_en_aanmelding(self):
        rows = lees('herstart')
        self.assertEqual(len(rows), 40)
        verwacht = {'c230': (9, 35898, 31252, 41113), 'c232': (8, 2140, 35204, 33374)}
        for id, slot in verwacht.items():
            club = [r for r in rows if r['id'] == id]
            self.assertEqual(list(range(20)), [int(r['ochtend']) for r in club])
            self.assertEqual((7, 5000, 5000), tuple(int(club[0][k]) for k in ('kern', 'kas', 'schuld')))
            self.assertEqual(slot, tuple(int(club[-1][k]) for k in ('kern', 'kas', 'loonjaar', 'raming')))
            self.assertEqual('0', club[-1]['onbetaald'])
            self.assertTrue(all(r['klasse'] == '5' and r['ontbreekt'] == '0' for r in club))

    def test_voorstel_voor_voorstel(self):
        voorstellen = lees('afweging')
        self.assertEqual(5, len(voorstellen))
        for r in voorstellen:
            vaste_som = int(r['koopsom']) + int(r['tekengeld'])
            self.assertEqual(vaste_som, int(r['nu']) + int(r['volgend']))
            self.assertEqual(int(r['vast']), vaste_som + int(r['week']) * int(r['jaren']) * 52)
            self.assertAlmostEqual(float(r['sport']) - float(r['last']), float(r['waarde']))
            self.assertEqual(int(r['diepste_tekort']) > 0, float(r['betaling']) > 0)
        gekocht, = [r for r in voorstellen if r['gekozen'] == '1']
        self.assertEqual(gekocht, max(voorstellen, key=lambda x: float(x['waarde'])))
        self.assertEqual((11864, 3000), (int(gekocht['vast']), int(gekocht['bij_promotie'])))
        self.assertEqual('Aurélien Fournier', gekocht['naam'])

    def test_betaaldag_en_eerstvolgende_ochtend(self):
        club = {r['ochtend']: r for r in lees('herstart') if r['id'] == 'c232'}
        events = lees('betaaldag')
        self.assertEqual([0, 1, 3, 7, 10, 13, 17], [int(r['dag']) for r in events])
        self.assertEqual([84, 166, 250, 333, 416], [int(r['open']) for r in events if r['soort'] == 'pay'])
        for r in events:
            self.assertEqual(1 + int(r['dag']), int(r['ochtend']))
            echt = club[r['ochtend']]
            self.assertEqual((echt['kas'], echt['onbetaald']), (r['kas'], r['open']))
            self.assertEqual(int(r['vooraf']), int(r['kas']) - int(r['open']))
            self.assertEqual('0', r['verschil'])
            self.assertGreater(int(r['zonder']), 0)

    def test_betaalrisico_bij_andere_besturen(self):
        voorstellen = {r['id']: r for r in lees('afweging')}
        profielen = lees('gevoeligheid')
        self.assertEqual(len(profielen), 272)
        self.assertEqual(len({r['club'] for r in profielen}), 272)
        weight = lambda q: 5 + 5 * float(q['financieel']) + 6 * (1 - float(q['risico']))
        eigen, = [r for r in profielen if r['club'] == 'c232']
        for r in profielen:
            for id, q in voorstellen.items():
                verschil = float(q['betaling']) * (1 - weight(r) / weight(eigen))
                self.assertTrue(math.isclose(float(r[id]), float(q['waarde']) + verschil, abs_tol=1e-12))
            self.assertEqual(r['voorkeur'], max(voorstellen, key=lambda id: float(r[id])))
        self.assertEqual(Counter(voorstellen[r['voorkeur']]['naam'] for r in profielen),
                         {'Aurélien Fournier': 99, 'Tomás Teixeira': 173})

    def test_herladen(self):
        checks = lees('opslag')
        self.assertEqual(list(range(20)), [int(r['ochtend']) for r in checks])
        bron, = [r for r in lees('bron', 'slotrechten')
                 if r['reeks'] == '121' and r['jaar'] == '4' and r['variant'] == 'oorspronkelijk']
        for r in checks:
            self.assertEqual('1', r['inhoud_gelijk'])
            self.assertEqual(bron['archief'], r['zitting'])
            self.assertEqual(bron['wedstrijdcode'], r['wedstrijdcode'])
            self.assertEqual(r['direct'] == r['geladen'], r['tekst_gelijk'] == '1')


if __name__ == '__main__':
    unittest.main()
