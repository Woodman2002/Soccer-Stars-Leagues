"""Controleer de gepubliceerde aannames en de telling per dag."""
from pathlib import Path
import math,csv,unittest
folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/premiekeuze-uitvoering'

def read(name):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig')as f:return list(csv.DictReader(f,delimiter=';'))

class TestSelection(unittest.TestCase):
    def test_grid(self):
        periods=read('ochtenden')
        self.assertEqual(len(periods),8)
        self.assertEqual(len({t['begin']for t in periods}),7)
        self.assertEqual(len({t['basis']for t in periods}),1)
        self.assertEqual(len({t['proef']for t in periods}),1)
        self.assertTrue(all(t['proef']!=t['basis']for t in periods))
        for t in periods:
            for name,kind in [('biedingen','bod'),('contracten','contract')]:
                chosen=[r for r in read('keuzes')if r['ochtend']==t['ochtend'] and r['soort']==kind and r['anders']=='1']
                extra=sum(not r['voor_loon']for r in chosen)
                lost=sum(not r['na_loon']for r in chosen)
                self.assertEqual(extra,int(t[name+'_extra']))
                self.assertEqual(lost,int(t[name+'_weg']))
                self.assertEqual(len(chosen)-extra-lost,int(t[name+'_gewijzigd']))
                self.assertEqual(int(t[name+'_voor'])+extra-lost,int(t[name+'_na']))
    def test_totals(self):
        single=[t for t in read('ochtenden')if t['dagen']=='1']
        self.assertEqual(len(single),7)
        self.assertEqual([sum(int(t[k])for t in single)for k in 'beoordeeld vergelijkingen biedingen_voor biedingen_na biedingen_gewijzigd contracten_voor contracten_na contracten_gewijzigd'.split()],[729,356,478,478,14,2116,2116,5])
        kept=[t['naam']for t in read('keuzes')if t['oorspronkelijke_afspraak']=='1']
        self.assertEqual(sorted(kept),['Fernando Ortiz','Louis Michel'])
    def test_price(self):
        outcomes={}
        for t in read('keuzes'):
            if t['soort']!='contract'or not t['ochtend'].endswith('(1)'):continue
            self.assertEqual((t['dag'],t['na_goal'],t['na_duel']),('0','0','0'))
            for k in ['rol','jaren','tekengeld']:self.assertEqual(t['voor_'+k],t['na_'+k])
            cost=52*int(t['na_jaren'])*(int(t['na_loon'])-int(t['voor_loon']))
            outcomes[t['naam']]=math.ceil(cost/(int(t['voor_goal'])+int(t['voor_duel'])))
        self.assertEqual(outcomes,{'Josh Ellis':3,'Christian Mukau':5,'Dani Fernández':4,'Lars van der Heijden':0,'Piotr Wróbel':14})

if __name__=='__main__':unittest.main()
