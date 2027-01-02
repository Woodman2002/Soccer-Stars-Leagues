"""Controleer de bronketens en herken opzettelijk verbroken verbanden."""
import csv
import gzip
import json
from pathlib import Path
import sys
import unittest

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "tools"))
from banen241 import inspect, totals

directory = root / 'docs/meting-3.0/trainers/241'


class Vacatures(unittest.TestCase):
    def setUp(self):
        with gzip.open(directory / 'opening8.json.gz', 'rt') as source:
            self.data = json.load(source)

    def test_tellingen(self):
        rows = inspect(self.data)
        with (directory / 'zeven.csv').open() as source:
            values = list(csv.reader(source))[1:]
        self.assertEqual(list(totals(self.data, rows)), [list(map(int, row)) for row in values])
        for r in rows:
            for field in ('club', 'trainer'):
                if field+'_volgt' in r:
                    other = rows[r[field+'_volgt'] - 1]
                    self.assertEqual(other[field+'_vorige'], r['n'])

    def test_dubbel_ontslag(self):
        row = next(r for r in self.data['spells'] if r.get('why') == 'Einde interim' and r['c']=='c0')
        row['why'] = 'Ontslag'
        with self.assertRaises(AssertionError):
            inspect(self.data)

    def test_te_late_overname(self):
        self.data['spells'][0]['end'] -= 1
        with self.assertRaises(AssertionError):
            inspect(self.data)

    def test_vrij_en_in_dienst(self):
        self.data['free'].append(self.data['starts'][-1]['open'][0][1])
        with self.assertRaises(AssertionError):
            inspect(self.data)

    def test_verkeerde_opening(self):
        self.data['starts'][2]['open'][0][1] = 'onbekend'
        with self.assertRaises(AssertionError):
            inspect(self.data)

    def test_dubbele_aankondiging(self):
        self.data['cover'].append(self.data['cover'][0])
        with self.assertRaises(AssertionError):
            inspect(self.data)


if __name__ == '__main__':
    unittest.main()
