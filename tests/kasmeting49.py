"""Gerichte randgevallen en onafhankelijke bewaking van de jaartotalen.

python3 tests/kasmeting49.py [UITVOERMAP_GELDVERLOOP]
"""
import csv
import gzip
import json
from tempfile import TemporaryDirectory
import sys
import unittest
from collections import defaultdict
from pathlib import Path
from statistics import median

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from geldverloop49 import band,portfolio,ranges,closing_cash,trainer_cost
from geldverschuiving49 import means
from doorverkoop49 import aandeel
from loonverklaring27 import startbetaling

class Grenzen(unittest.TestCase):
    def test_doorverkoop_bij_twee_spelversies(self):
        for unit, half, racing in [(1, 500, 6100), (1000, 1000, 6000)]:
            self.assertEqual(aandeel(1763000, 1702000, 10, unit), racing)
            self.assertEqual(aandeel(5000, 0, 10, unit), half)
            self.assertEqual(aandeel(1702000, 1763000, 10, unit), 0)
        self.assertEqual(aandeel(5, 0, 10, 1), 1)
        with self.assertRaises(ValueError):
            aandeel(1000, 0, 10, 0)

    def test_tekengeld_bij_jaarovergang(self):
        # € 600 meteen, € 400 later betaald, nog open of in de boedel.
        for paid,owed,estate in [(1000,0,0),(600,400,0),(600,0,400)]:
            self.assertEqual(trainer_cost(0,paid,owed,estate,400,400),1000)
        self.assertEqual(trainer_cost(0,400,0,0,400,0),0)
        self.assertEqual(trainer_cost(2000,600,400,0,700,400),2700)
        # Oud salaris gaat voor. De € 9.500 die nog openstaat gaat
        # als vordering van de trainer mee na zijn vertrek.
        self.assertEqual(trainer_cost(2000,1500,9500,0,9500,9500,2000),11000)
        self.assertEqual(trainer_cost(2000,11000,0,0,9500,9500,2000),11000)
        with self.assertRaises(AssertionError):
            trainer_cost(0,600,0,0,0,400)

    def test_tekengeld_met_nieuwe_schuld_op_dag_nul(self):
        # Genk in proef 257. Het contract sluit na de jaarafrekening.
        info=dict(ledger=dict(closing=3.254,balance9=dict(salaryDue=0,playerDue=0)),
                  flows=dict(coach=3.254),cash=0,arrears=.746)
        book=dict(year=8,build='test',issues=[],clubs=dict(c207=info))
        opening=[9,0,'opening','c207',0,0,.746]
        case=dict(bron='opening',loon_oorzaak='Tekengeld bij aanstelling op dag 0',
                  kas_bij_loon='0',loon_spelers='0',loon_trainer='746')
        with TemporaryDirectory() as temp:
            def check():
                with gzip.open(Path(temp)/'season-8-cash.json.gz','wt') as f:
                    json.dump(book,f)
                return startbetaling(Path(temp),9,'c207','test',opening,case)
            self.assertEqual(check(),(3254,3254))
            for obj,key,n in [(case,'loon_trainer','747'),(info['ledger'],'closing',3.255),
                              (info['flows'],'coach',3.253),(book,'year',9),
                              (info['ledger']['balance9'],'salaryDue',.001)]:
                old=obj[key]
                obj[key]=n
                with self.assertRaises(AssertionError):
                    check()
                obj[key]=old

    def test_afwikkeling_en_nieuw_krediet(self):
        self.assertEqual(closing_cash(-92202,99478,92202,10000),10000)
        self.assertEqual(closing_cash(-92202,99478,92202,0),0)
        self.assertEqual(closing_cash(5,100,-5,0),0)
        self.assertEqual(closing_cash(-500,None,0,0),-500)
        for record in [(-92202,99478,92201,10000),(-92202,None,92202,10000),
                       (500,None,0,10000),(-92202,99478,92202,-1)]:
            with self.assertRaises(AssertionError):
                closing_cash(*record)

    def test_quality_boundaries(self):
        self.assertEqual(list(map(band,[None,0,54.99,55,69.99,70,84.99,85,100])),
            ['geen vijf','onder 55','onder 55','55–<70','55–<70','70–<85','70–<85','85 en hoger','85 en hoger'])

    def test_top_ten_uses_positive_amounts(self):
        q=portfolio([dict(kas=x)for x in [-50,0,15,85]],'kas')
        self.assertEqual((q['tekorten'],q['som'],q['tien_rijkste'],q['mediaan']),(1,50,100,7.5))
        self.assertEqual((q['aandeel_top10'],q['aandeel_netto']),(100,200))
        r=portfolio([dict(kas=-12)],'kas')
        self.assertIsNone(r['aandeel_top10'])
        self.assertIsNone(r['aandeel_netto'])

    def test_partial_never_counted_as_complete(self):
        q=list(ranges([{'jaar':y}for y in range(1,8)]))
        self.assertEqual([x[0]for x in q[-2:]],['S1–5','S6–7 onvolledig'])
        self.assertEqual(sum(len(x[1])for x in q[-2:]),7)

    def test_composition_and_duration_separate(self):
        def data(*xs):return [dict(kas=x)for x in xs]
        a=means(dict(k=data(10,20),l=data(0),m=data(70)),['k','l'],'kas',1)
        b=means(dict(k=data(20),l=data(10,10)),['k','l'],'kas',1)
        self.assertEqual(a,(25,10,7.5))
        self.assertEqual(b,(40/3,40/3,15))
        self.assertAlmostEqual(b[2]-a[2],7.5)
        self.assertAlmostEqual((b[0]-a[0])-(b[1]-a[1]),-15)
        self.assertEqual(means({'k':data(50)},[],'kas',1),(50,None,None))

def verify(folder):
    def read(name):
        with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='')as f:
            return list(csv.DictReader(f,delimiter=';'))
    clubs=read('clubs')
    names=set(r['id']for r in clubs)
    years=max(int(r['jaar'])for r in clubs)
    seen=set()
    for r in clubs:
        key=(r['jaar'],r['id'])
        assert key not in seen;seen.add(key)
        def value(key):return int(r[key])
        delta=(value('verkoopkas')-value('aankoopkas')+value('uitdeling')+value('huurboete')
            +value('trainer_ontvangen')-value('trainer_afkoop')+value('afstoting')-value('investering')
            +value('overige_baten')-value('overige_kosten')+value('kapitaal')+value('opname')
            +value('herstart')-value('aflossing')+value('depot')+value('boedelmutatie')+value('overige_huur'))
        assert delta==value('kas_slot')-value('kas_open')==value('mutatie'),key
        assert value('kas_dag0')==value('kas_open')-value('trainer_dag0')-value('aflossing_dag0'),key
        assert value('volgende_kas_dag0')==value('kas_slot')-value('volgende_trainer_dag0')-value('volgende_aflossing_dag0'),key
        assert value('kas_dag0')-value('gereserveerd')-value('loon_open')==value('vrij_bij_koop'),key
        assert value('krap_bij_slot')==int(value('loon_slot')>0)
        assert value('aanstellingen_betaald')>=value('trainer_dag0')>=0
        assert value('spelersloon')>=0 and value('trainer_salaris')>=0
    assert len(seen)==years*len(names)
    distribution={(r['jaar'],r['veld']):r for r in read('verdeling')}
    for tick in range(1,years+1):
        y=str(tick)
        obs=[r for r in clubs if r['jaar']==y]
        assert sum(int(r['onderling'])for r in obs)==sum(int(r['trainer_netto'])for r in obs)==0
        for column in ('kas_open','kas_slot','mutatie'):
            bucket=distribution[y,column];s=sorted(int(r[column])for r in obs)
            assert int(bucket['som'])==sum(s) and float(bucket['mediaan'])==median(s)
            assert int(bucket['tien_rijkste'])==sum(max(x,0)for x in s[-10:])
    groups=read('vergelijking')if years>1 else []
    for row in groups:
        components=[row[k]for k in ('binnen_dezelfde_clubs','weging_aantal_jaren','wisseling_deelnemers')]
        if int(row['zelfde_clubs']):
            assert abs(sum(map(float,components))-float(row['verschil']))<.0021,row
        else:assert not any(components),row
    members=read('wachtleden');history=defaultdict(list)
    all_clubs={(r['jaar'],r['id']):r for r in clubs}
    for r in members:
        history[r['id']].append(r)
        actual=all_clubs[r['seizoen'],r['id']]
        assert r['begin_divisie']==actual['opening_klasse']
        assert r['opening']==actual['kas_dag0'] and r['volgende_opening']==actual['volgende_kas_dag0']
        assert all(r[k]!='' for k in ('contracten_d17','tekort_d17','achterstand_d17'))
    pairs=read('wachtparen')
    assert all(r['opening_klasse']=='5' and r['vierde_opening_klasse']=='4' for r in pairs)
    expected={(r['seizoen'],r['id']) for r in members if r['begin_divisie']=='5' and r['vergelijkingsclub']}
    assert {(r['jaar'],r['id']) for r in pairs}==expected and len(pairs)==len(expected)
    spells=read('wachtduur')
    assert set(history)=={r['id']for r in spells}
    assert sum(int(r['duur'])for r in spells)==len(members)
    for r in spells:assert int(r['duur'])==int(r['tot'])-int(r['van'])+1
    print(len(names),'clubs in',years,'seizoenen,',len(clubs),'boeken,',len(members),'wachtclubjaren,',len(groups),'vergelijkingen')

if __name__=='__main__':
    if len(sys.argv)>1:verify(Path(sys.argv.pop(1)))
    unittest.main()
