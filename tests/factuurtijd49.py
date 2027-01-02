"""Controleer op welk moment een transfertermijn is ontstaan.

Uitvoeren vanaf de projectmap met python3 tests/factuurtijd49.py.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from posten44 import Audit


def bill(amount=118):
    return dict(year=3,day=1,to='huurder',**{'from':'eigenaar'},amount=amount,name='Proefspeler')


class Moment(unittest.TestCase):
    def setUp(self):
        self.a=Audit(Path('.'),Path('tests'))
        self.a.year=2
        self.a.rows=[]
        self.a.last_position=0
        self.a.track([],164,'spread20',405)

    def transfer(self,n,phase='',amount=118):
        for i,k in enumerate(['huurder','eigenaar']):
            self.a.rows.append(dict(post='term20',koppeling='',regel=n+i,fase=phase,id=k,dag=164,bedrag=amount*1000*(1-2*i)))

    def test_purchase_then_next_update(self):
        self.transfer(406)
        self.a.track([bill()],164,'spread20',408)
        self.a.pair()
        q=self.a.invoices[0]
        self.assertEqual((q['laatste_stand'],q['uitstel_plus'],q['uitstel_min'],q['eerste_stand']),(405,406,407,408))
        self.assertFalse(self.a.exceptions)

    def test_different_interval(self):
        self.transfer(406)
        self.a.track([],164,'new',408)
        self.a.track([bill()],164,'spread20',409)
        self.a.pair()
        self.assertEqual(self.a.invoices[0]['uitstel_plus'],'')
        self.assertEqual([x['soort'] for x in self.a.exceptions],['grens'])

    def test_identical_amounts_distinct_windows(self):
        self.transfer(406)
        self.a.track([bill()],164,'spread20',408)
        self.transfer(409,'spread20')
        self.a.track([bill(),bill()],164,'spread20',411)
        self.a.pair()
        self.assertEqual([q['uitstel_plus'] for q in self.a.invoices],[406,409])
        self.assertFalse(self.a.exceptions)

    def test_advance_netting(self):
        self.transfer(406,amount=214)
        self.a.track([bill()],164,'spread20',408)
        self.a.pair()
        self.assertEqual(self.a.invoices[0]['verrekening'],96000)
        self.assertFalse(self.a.exceptions)

    def test_wrong_amount_is_not_a_regular_transfer(self):
        self.transfer(406,'spread20',119)
        self.a.track([bill()],164,'spread20',408)
        self.a.pair()
        self.assertEqual(self.a.invoices[0]['uitstel_plus'],'')
        self.assertIn('verschil',[x['soort'] for x in self.a.exceptions])

    def test_ambiguous_evidence_is_not_a_match(self):
        self.transfer(406)
        self.a.track([bill(),bill(105)],164,'spread20',408)
        self.a.pair()
        self.assertEqual([q['uitstel_plus'] for q in self.a.invoices],['',''])
        self.assertEqual([x['soort'] for x in self.a.exceptions],['grens','grens'])


if __name__=='__main__':
    unittest.main()
