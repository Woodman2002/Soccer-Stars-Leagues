"""Controleer de financiële dwarsdoorsnede en de opgeslagen praktijktests.
python3 tests/draagkracht49.py [BEWIJSMAP]"""
from pathlib import Path
import sys
import json
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from draagkracht49 import audit,rows,paths,windows,RECEIPTS,OUTGOINGS,ADDITIONS,CHARGES
from wachtvergelijking18 import check,SOURCE

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/vergelijking18')

class Analysis(unittest.TestCase):
    def record(self):
        record={k:0 for k in RECEIPTS+OUTGOINGS+ADDITIONS+CHARGES}
        return dict(record,id='c0',club='Ploeg',land='Land',rechten=30,baten=30,
            spelersloon=40,lasten=40,regulier=-10,overige_baten=30,overige_kosten=40,
            verkoop=20,aankoop=10,verkoopkas=17,aankoopkas=6,huurboete=1,uitdeling=2,termijnen=4,
            kas_open=2,kas_slot=6,mutatie=4,boedel=0,kas_uitspraak=None)
    def test_components(self):
        source=self.record()
        x=audit(source)
        self.assertEqual((x['slot_voor_doorstart'],x['zonder_spelershandel'],x['zonder_aankoopsom']),(6,-8,12))
        for k in ('rechten','spelersloon','overige_baten','boedelmutatie','termijnen','verkoopkas','uitdeling'):
            with self.assertRaises(AssertionError,msg=k):audit(dict(source,**{k:source[k]+1}))
    def test_legal_employer(self):
        x=audit(dict(self.record(),boedel=1,kas_uitspraak=-12,boedelmutatie=12,
            overige_kosten=58,herstart=9,kas_slot=9,mutatie=7,klasse=5,volgend=5,promotie=0,degradatie=0,europa=0))
        self.assertEqual(x['slot_voor_doorstart'],-12)
        self.assertEqual(list(paths({(1,'c0'):x,(2,'c0'):dict(x,kas_open=9,opening_klasse=5)},2)),[])
    def test_forecast(self):
        r=dict(self.record(),opening_klasse=5)
        cases=[dict(begroot_in=1,id='c0',club='Ploeg',opening=5,jaar=i+1,
            inkomsten=10,vast=2,loon=7-i,termijnen=1,vervangingsraming=i,
            slot=2+i*(i+1)//2,met_openingsloon=2,met_vervanging=2,zelfde_niveau=0,
            eerste_tekort=0,laagste=0)for i in range(5)]
        out=list(windows(cases,{(1,'c0'):r}))[0]
        self.assertEqual((out['zonder_vervanging'],out['met_vervanging_5'],out['ononderbroken']),(12,2,0))
        cases[-1]['loon']+=1
        with self.assertRaises(AssertionError):list(windows(cases,{(1,'c0'):r}))
    def test_loaded_reference(self):
        for file in ('start-a.json','start-b.json'):
            x=json.loads((folder/file).read_text())
            self.assertEqual(x['bron'],SOURCE)
            check(x)
            x['wacht'][0]['stappen'][0]['loon']+=1
            with self.assertRaises(AssertionError):check(x)
    def test_historical_totals(self):
        data=rows(folder/'niveaus.csv')
        all_years=[x for x in data if x['periode']=='alle']
        by_level={x['niveau']:x for x in all_years}
        self.assertEqual(set(by_level),{'alle',1,2,3,4,5})
        self.assertEqual(by_level['alle']['worker'],'d4ede470668f3ab5aa01de540b22fe5dcb7bcd2855ff663a388a206de0d6de79')
        for k in ('clubjaren','boedels','gemist','negatief_einde','regulier_verlies','met_afstoting','loon_te_laat'):
            self.assertEqual(by_level['alle'][k],sum(by_level[i][k]for i in range(1,6)))
            self.assertEqual(by_level['alle'][k],sum(x[k] for x in data if x['periode']!='alle'and x['niveau']=='alle'))
        self.assertEqual([by_level['alle'][k] for k in ('clubjaren','boedels','negatief_einde')],[1088,1,40])
        self.assertEqual([by_level[5][k]for k in ('clubjaren','regulier_verlies')],[64,60])
    def test_paths(self):
        data=rows(folder/'vervolg.csv')
        for kind in ('promotie','degradatie','Europa erbij','geen terugkeer','verkoop activa'):
            first=[x for x in data if x['na']==1 and x['gebeurtenis']==kind]
            total=next(x for x in first if x['van']=='alle')
            self.assertEqual(total['gevallen'],sum(x['gevallen']for x in first if x['van']!='alle'))
            self.assertEqual(total['gevallen'],total['met_jaarafsluiting']+total['uitspraak'])
            if kind=='degradatie':self.assertEqual(total['meer_opbrengst'],0)
            elif kind=='promotie':self.assertEqual(total['meer_opbrengst'],total['gevallen'])
    def test_ratio_does_not_replace_an_estate_with_its_successor(self):
        data=rows(folder/'routes.csv')
        start={(x['jaar'],x['id'])for x in data if x['richting']=='degradatie'and x['na']==0}
        self.assertEqual(len(start),89)
        last=[x for x in data if x['richting']=='degradatie'and x['na']==2]
        self.assertEqual(start,{(x['jaar'],x['id'])for x in last})
        observed=[x for x in last if x['ratio']is not None]
        self.assertEqual(len(observed),88)
        self.assertTrue(all(x['boedel']for x in last if x['ratio']is None))
        self.assertTrue(all(float(x['ratio'])==round(100*x['spelersloon']/x['baten'],3)for x in observed))
    def test_sales(self):
        data=rows(folder/'activa.csv')
        self.assertEqual(len(data),54)
        self.assertEqual(len({r['id']for r in data}),42)
        self.assertEqual(sum(r['verkopen']for r in data),118)
        self.assertEqual(sum(r['plaatsen']!=r['na_verkoop']for r in data),18)
        self.assertTrue(all(r['bruto']-r['service']-r['direct_loon']==r['netto_kasmutatie']for r in data))
        self.assertEqual(sum(r['netto_kasmutatie']for r in data),12122978)
        self.assertEqual(sum(r['slot_1']is not None for r in data),38)
    def test_forecast_counts(self):
        data=rows(folder/'begrotingen.csv')
        self.assertEqual(len(data),len(set((x['jaar'],x['id'])for x in data)))
        xs=[x for x in data if x['niveau']==5]
        self.assertEqual(len(xs),64)
        self.assertEqual([sum(x[k]>=0 for x in xs)for k in ('zonder_vervanging','met_vervanging_5','minstens_openingsloon')],[61,14,13])

if __name__=='__main__':unittest.main()
