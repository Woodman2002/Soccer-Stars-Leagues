"""Controleer alle gepubliceerde kruisproeven zonder de spelcode."""
from pathlib import Path
import csv
import unittest

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/bankkeuze'
def load(key):
    with (root/(key+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))

class Proef(unittest.TestCase):
    def test_aanmaak(self):
        old,new=load('aanmaak')
        self.assertEqual([old['totaal'],new['totaal']],['91','93'])
        for key in ('wereld','start','vrije_lijst'):self.assertNotEqual(old[key],new[key])
        for x in old,new:
            self.assertEqual(int(x['gezamenlijk']),60)
            self.assertEqual(int(x['totaal'])-60,int(x['alleen_hier']))
            self.assertLessEqual(int(x['elders_gekoppeld']),int(x['alleen_hier']))

    def test_vergelijking(self):
        rows=load('vergelijking')
        self.assertEqual(len(rows),28)
        self.assertEqual(len({(x['bron'],x['variant'],x['vijfde'])for x in rows}),28)
        ref={(x['bron'],x['vijfde']):x for x in rows if x['variant']=='eigen'}
        self.assertEqual(len(ref),4)
        self.assertEqual(len({x['trekking']for x in rows if x['variant']!='alleen'}),1)
        for x in rows:
            own=ref[x['bron'],x['vijfde']]
            other=ref[x['markt'],x['vijfde']]
            self.assertEqual(x['bron']!=x['markt'],x['variant']in ('namen','markt'))
            if x['variant'] in ('namen','markt'):
                self.assertEqual(x['kas'],own['kas'])
                self.assertNotEqual(x['aanwinst'],own['aanwinst'])
            for k in ('groep','volgorde','aanwinst','rol','basis','eerste_wissel','daarna'):
                self.assertEqual(x[k],other[k])
            order=x['volgorde'].split(' / ')
            self.assertEqual(len(order),15)
            self.assertEqual(order.index(x['aanwinst'])+1,int(x['gesprek']))
            self.assertEqual(x['basis']=='1',float(x['daarna'])>float(x['eerder']))
            self.assertEqual(int(x['eerste_wissel'])+int(x['basis']),1)
            self.assertGreater(int(x['weekloon']),0)

if __name__=='__main__':unittest.main()
