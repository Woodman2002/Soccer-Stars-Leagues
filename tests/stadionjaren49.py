"""Toets de gepubliceerde jaren en contractbedragen onafhankelijk van het spel."""
from collections import Counter
import csv
from pathlib import Path
import unittest
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from stadionjaren49 import balances

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/stadionjaren'
def read(key):
    with (root/(key+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return [{k:(v if k in ('id','club','handeling','wereld','duel','land')else int(v)if v else None)
                 for k,v in row.items()}for row in csv.DictReader(f,delimiter=';')]

trials=read('jaren')
events=read('contracten')
cases=read('uitspraken')
leases=read('huurjaren')
starts=read('start')

class Stadium(unittest.TestCase):
    def test_speelvelden(self):
        for run,stop in [(240,7),(68,4),(121,6)]:
            applicable=[t for t in trials if t['proef']==run]
            self.assertEqual(list(range(1,stop+1)),[t['jaar']for t in applicable])
            self.assertEqual(len({t['wereld']for t in applicable}),1)
            self.assertEqual(len({t['duel']for t in applicable}),1)
            group=[s for s in starts if s['proef']==run]
            self.assertEqual(Counter(x['klasse']for x in group),{1:64,2:64,3:64,4:64,5:16})
            self.assertEqual(len({x['id']for x in group}),272)
            self.assertEqual(sum(x['kas']for x in group),applicable[0]['saldo_open'])
            self.assertEqual(sum(x['kas']<0 for x in group),applicable[0]['open_rood'])
            for first,next_year in zip(applicable,applicable[1:]):
                self.assertEqual(first['saldo_volgend'],next_year['saldo_open'])

    def test_uitspraak_en_inschrijving(self):
        for t in trials:
            select=[r for r in cases if r['proef']==t['proef']and r['jaar']==t['jaar']]
            self.assertEqual(sum(r['gemist']for r in select),t['gemist'])
            self.assertEqual(sum(r['duels']==0 for r in select),t['zonder_duel'])
            self.assertEqual(sum(bool(r['uitspraak'])for r in select),t['boedels'])
            self.assertEqual(sum(bool(r['teruggetrokken'])for r in select),t['teruggetrokken'])
            for r in select:
                self.assertLessEqual(r['competitie'],r['duels'])
                if r['geen_tegenstander']:self.assertEqual(r['competitie'],0)
                if r['gemist']:self.assertEqual(r['duels'],0)
                if r['fit17']is not None and r['gemist']:self.assertLess(r['fit17'],5)
        self.assertEqual({(r['proef'],r['club'])for r in cases if r['uitspraak']and not r['gemist']},
            {(240,'Knokke'),(121,'Virton')})
        self.assertEqual({(r['proef'],r['club'])for r in cases if not r['uitspraak']and r['gemist']},{(240,'Oostende')})

    def test_verkoop(self):
        for t in trials:
            section=[e for e in events if e['proef']==t['proef']and e['jaar']==t['jaar']]
            sales=[e for e in section if e['handeling']=='verkoop']
            exits=[e for e in section if e['handeling']=='afkoop']
            self.assertEqual(len(sales),t['verkopen'])
            self.assertEqual(sum(e['bedrag']for e in sales),t['opbrengst'])
            self.assertEqual(len(exits),t['afkopen'])
            self.assertEqual(sum(e['bedrag']for e in exits),t['afkoopsom'])
            if t['proef']!=240:
                for e in sales:
                    self.assertLessEqual(e['plaatsen'],3000)
                    self.assertLessEqual(e['plaatsen'],e['plaatsen_eerder'])
                    self.assertEqual(e['einde_recht']*55//1000+e['einde_service'],e['einde_huur'])

    def test_jaarhuur(self):
        originals={(r['proef'],r['jaar'],r['id']):r for r in events if r['handeling']=='verkoop'}
        for e in leases:
            original=originals[e['proef'],e['verkoopjaar'],e['id']]
            self.assertLess(e['verkoopjaar'],e['jaar'])
            self.assertEqual(original['bedrag']*55//1000,e['kale_huur'])
            self.assertEqual(e['kale_huur']+e['service'],e['huur'])
            self.assertLessEqual(e['huur'],e['onderhoud'])
            self.assertEqual(e['regulier'],e['baten']-e['lasten'])
            self.assertEqual(e['zonder_huur']-e['zonder_service'],e['kale_huur'])
            self.assertEqual(e['zonder_service']-e['opbouw'],e['service'])
        for run,n,counts in [(121,60,(36,54,54,50)),(68,18,(11,18,18,16))]:
            data=[x for x in leases if x['proef']==run]
            self.assertEqual(n,len(data))
            self.assertEqual(sum(x['volle_huurjaren']for x in trials if x['proef']==run),n)
            self.assertEqual(counts,(sum(x['spelersloon']>x['baten']for x in data),
                *(sum(x[k]<0 for x in data)for k in ('opbouw','zonder_service','zonder_huur'))))

    def test_boekopening_en_aanstelling(self):
        self.assertEqual(balances(dict(kas_slot='100'),100),100)
        changed=dict(kas_open='100',kas_dag0='84',trainer_dag0='10',aflossing_dag0='6',
                     kas_slot='200',volgende_kas_dag0='196',volgende_trainer_dag0='1',volgende_aflossing_dag0='3')
        self.assertEqual(balances(changed,196),200)
        with self.assertRaises(AssertionError):balances(changed,200)
        for k in changed:
            with self.assertRaises(AssertionError,msg=k):balances(dict(changed,**{k:int(changed[k])+1}),196)

if __name__=='__main__':unittest.main()
