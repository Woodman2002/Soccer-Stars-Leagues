"""Terugkeercases en partnerschap zonder verplichte huur."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from banden334 import rates,shifts


class TestPartners(unittest.TestCase):
    def setUp(self):
        self.clubs={f'c{i}':dict(country='Nederland',quality=60,links={}) for i in range(272)}

    def test_no_partners(self):
        r=rates({},self.clubs)
        self.assertEqual((r['paren'],r['zonder'],r['een'],r['meerdere'],r['meeste']),(0,272,0,0,0))

    def test_cross_border(self):
        self.clubs['c2'].update(country='België',quality=70)
        x=rates({'c0/c1':{},'c0/c2':{}},self.clubs)
        self.assertEqual((x['nationaal'],x['over_de_grens'],x['tot_drie_punten'],x['vanaf_tien_punten']),(1,1,1,1))
        self.assertEqual((x['zonder'],x['een'],x['meerdere'],x['meeste']),(269,2,1,2))
        with self.assertRaises(AssertionError):
            rates({'c1/c0':{}},self.clubs)

    def test_fresh_record_is_not_recovery(self):
        def clubs(*values):return {'c1':{'links':{'c0':values}}}
        old=clubs(1,-.2,.3,1)
        self.assertEqual(shifts(old,old),[])
        self.assertEqual(shifts(old,clubs(2,.2,.3,1)),[])
        self.assertEqual(shifts(old,clubs(2,.1,.8,2)),[('c1','c0',-.2,.1,1)])
        self.assertEqual(shifts(clubs(2,.1,.8,2),clubs(3,-.4,1.3,4)),[('c1','c0',.1,-.4,2)])


if __name__=='__main__':unittest.main()
