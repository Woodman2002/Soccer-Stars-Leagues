"""Vergelijk de eigenlijke offertes en de gescheiden gevoeligheidstoetsen."""
from collections import Counter
import csv
import math
from pathlib import Path
import unittest

bron=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/premiekeuze'


def lees(naam):
    with (bron/(naam+'.csv')).open(encoding='utf-8',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))


def som(rows,key):
    return sum(int(r[key])for r in rows)


class Controle(unittest.TestCase):
    def test_ochtenden(self):
        rows=lees('weging')
        verwacht={str(x) for x in range(23901,23906)}|{f'{n}-{d}' for n in range(2,7) for d in (0,19)}
        self.assertEqual(len(rows),len(verwacht))
        self.assertEqual({q['proef']for q in rows},verwacht)
        self.assertEqual(len({r['worker']for r in rows}),1)
        self.assertEqual(len({r['wereld']for r in rows}),15)
        self.assertEqual((14063,1279,469,1,773,3542),tuple(som(rows,k)for k in
            ('beoordeeld','premies','afname','afgevallen','biedingen','getekend')))
        for r in rows:
            self.assertEqual(r['tekst_gelijk']=='1',r['hash_voor']==r['hash_na'])
            for k in ('biedingen_vervallen','biedingen_nieuw','getekend_vervallen','getekend_nieuw'):
                self.assertEqual('0',r[k])

    def test_parallelle_voorstellen(self):
        rows=lees('varianten')
        self.assertEqual(len(rows),462)
        self.assertEqual(len({(q['proef'],q['voorstel']) for q in rows}),len(rows))
        self.assertEqual(Counter(q['geen_vergelijking']for q in rows),
                         {'':450,'incomparable':6,'budget':4,'wage':2})
        for q in rows:
            vast=int(q['prijs'])+int(q['tekengeld'])+int(q['loon'])*int(q['jaren'])*52
            self.assertEqual(vast,int(q['vast']))
            if not q['geen_vergelijking']:
                verschil=(int(q['ander_weekloon'])-int(q['loon']))*52*int(q['jaren'])
                self.assertEqual(verschil,int(q['verschil']))
                self.assertEqual(vast+verschil,int(q['ander_vast']))
            else:
                self.assertEqual('',q['andere_waardering'])

    def test_alleen_openbare_cijfers(self):
        for q in lees('varianten'):
            aandeel=float(q['minuten'])/90
            gespeeld=min(aandeel*1.25,int(q['beschikbaar']))
            afwerking=int(q['eerdere_goals'])/(5+float(q['eerdere_minuten'])/90)
            premie=gespeeld*int(q['wedstrijd'])+aandeel*afwerking*int(q['doelpunt'])
            self.assertLessEqual(abs(premie-int(q['premie_in_vergelijking'])),.500001)
            if premie==0:
                self.assertAlmostEqual(float(q['gewogen']),float(q['eerst']))

    def test_horizon(self):
        matched=[x for x in lees('varianten')if not x['geen_vergelijking']]
        for x in matched:
            eerste,nu,langer,ander=[float(x[k])for k in ('eerst','gewogen','herhaald','andere_waardering')]
            self.assertLessEqual(langer,nu+1e-10)
            if x['jaren']=='1':
                self.assertTrue(math.isclose(langer,nu,abs_tol=1e-12))
            self.assertEqual(nu<ander<eerste,x['omslag']=='1')
            self.assertEqual(langer<ander<eerste,x['omslag_langer']=='1')
        gemaakt=[x for x in matched if x['bod']=='1']
        self.assertEqual((450,39,67,45,7,9),tuple(n for g in (matched,gemaakt)
                         for n in (len(g),som(g,'omslag'),som(g,'omslag_langer'))))

    def test_daadwerkelijke_afspraken(self):
        totaal=lees('besluiten')
        wijziging=lees('aanpassingen')
        basis={r['proef']:r for r in lees('weging')}
        self.assertEqual((462,158,47,10,941,5),tuple(som(totaal,k)for k in
            ('beoordeeld','gewisseld','bod','bod_verschil','contract','contract_verschil')))
        for t in totaal:
            self.assertEqual(t['basis'],basis[t['proef']]['hash_voor'])
            for soort in ('bod','contract'):
                self.assertEqual(t[soort],t[soort+'_beide'])
                andere=[q for q in wijziging if q['proef']==t['proef'] and q['soort']==soort]
                self.assertEqual(len(andere),int(t[soort+'_verschil']))
                for r in andere:
                    self.assertGreater(int(r['eerder']),0)
                    self.assertGreater(int(r['nu']),0)
                    self.assertGreater(int(r['wedstrijd'])+int(r['doel']),0)
                    self.assertEqual(0,int(r['wedstrijd_nu'])+int(r['doel_nu']))


    def test_bedenktijd(self):
        rows=lees('reacties')
        starts={r['proef']:r for r in lees('besluiten')}
        marked={(r['proef'],r['code'])for r in lees('aanpassingen')}
        self.assertEqual(marked,{(r['proef'],r['code']) for r in rows})
        for r in rows:
            self.assertIn(r['ochtend'],{'1','2','3'})
            if r['ochtend']=='1':
                key='basis' if r['variant']=='eerder' else 'na'
                self.assertEqual(starts[r['proef']][key],r['wereld'])
            if r['soort']=='in beraad':
                self.assertGreaterEqual(int(r['termijn']),int(r['ochtend']))
        for variant,loon in [('eerder',20500),('alternatief',19500)]:
            selected=[x for x in rows if x['code']=='p1hz5vw4-4' and x['variant']==variant]
            for day in ('1','2'):
                open_offers=[x for x in selected if x['ochtend']==day]
                self.assertEqual(4,len(open_offers))
                self.assertTrue(all(x['soort']=='in beraad' for x in open_offers))
            actual=[x for x in selected if x['ochtend']=='3']
            self.assertEqual([('getekend','c177',str(loon))],[(x['soort'],x['id'],x['week']) for x in actual])


if __name__=='__main__':unittest.main()
