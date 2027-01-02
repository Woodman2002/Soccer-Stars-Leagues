"""Controleer de onderlinge aansluiting van de financiële vergelijkingen."""
from pathlib import Path
import csv
import sys
import unittest
from collections import Counter

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from prijsuitleg49 import paired_sales,proceeds
from terugkeercontrole49 import split

folder=ROOT/'docs/meting-3.0/markt'


def records(name):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig')as f:
        return list(csv.DictReader(f,delimiter=';'))


class TestControle(unittest.TestCase):
    def test_som_van_de_stappen(self):
        classified=Counter()
        for row in records('prijsrechten'):
            self.assertEqual(int(row['gewijzigd']),int(row['hoger'])+int(row['lager']))
            classified[row['jaar']]+=int(row['gewijzigd'])
        pairs=Counter()
        for row in records('prijsstappen'):
            pairs[row['jaar']]+=int(row['aantal'])
        self.assertEqual(classified,pairs)

    def test_direct_en_later(self):
        for row in records('koopsommen'):
            total=lambda *columns:sum(int(row[c])for c in columns)
            self.assertEqual(total('transfersom'),total('verkoper_netto','doorverkoop'))
            self.assertEqual(total('transfersom','tekengeld'),total('direct_koper','uitgesteld'))
            self.assertEqual(total('verkoper_netto'),total('uitbetaald','uitgesteld'))
            self.assertLessEqual(abs(total('koper_vast')-total('transfersom','tekengeld','basisloon')),total('overgestapt'))
            if not total('overgestapt'):
                self.assertEqual(0,total('koper_vast','verkoper_netto'))

    def test_precontract(self):
        for row in records('aflopende_kopen'):
            self.assertEqual(int(row['voorcontract']),52*int(row['wekelijks'])*int(row['jaren'])+int(row['tekenpremie']))
            self.assertGreaterEqual(int(row['koper']),int(row['voorcontract'])+int(row['bedrag']))

    def test_paren(self):
        def proposal(a,b,prior=False):
            return dict(pid='P',seller=a,buyer=b,earlier=prior)
        old={'deals':[proposal('a','b'),proposal('d','e',True)]}
        new={'deals':[proposal('b','c'),proposal('d','e')]}
        self.assertEqual([],list(paired_sales(old,new)))
        old['deals'].append(proposal('a','b'))
        with self.assertRaises(AssertionError):
            list(paired_sales(old,new))

    def test_dubbele_rijen_en_ordening(self):
        self.assertEqual(([1],[3]),split([dict(was=1,becomes=2),dict(was=2,becomes=1),dict(was=1,becomes=3)]))
        self.assertEqual(([],[]),split([dict(was=[1],becomes=[2]),dict(was=[2],becomes=[1])]))

    def test_verkeerde_afrekening(self):
        with self.assertRaises(AssertionError):
            proceeds([dict(net=20,fee=20,share=5)],'legger',1,'aflopend')


if __name__=='__main__':
    unittest.main()
