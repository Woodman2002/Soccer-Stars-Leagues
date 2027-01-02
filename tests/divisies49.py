"""Kruisproeven voor de twee vastgelegde reeksen tot de opening van S5."""
import csv,unittest
from pathlib import Path
from collections import defaultdict,Counter
from statistics import mean

ROOT=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/divisies'
def rows(name):
    with (ROOT/(name+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))
def field(s):
    try:return int(s)
    except ValueError:return 0 if not s else float(s)
def club(tag,season,name):
    return next(x for x in rows('clubs') if (x['reeks'],x['seizoen'],x['club'])==(str(tag),str(season),name))
def line(key,*fields):
    r=club(*key)
    return [field(r[x])for x in fields]
def selected(table,key):
    return [r for r in rows(table)if (r['reeks'],r['seizoen'],r['club'])==tuple(map(str,key))]

class Divisions(unittest.TestCase):
    def test_calendar(self):
        src=rows('bronnen')
        self.assertEqual(len(src),8)
        self.assertEqual(len(set(x['slot']for x in src)),8)
        self.assertEqual(len(set(x['duel']for x in src)),2)
        self.assertEqual(len(set(x['wereld']for x in src)),2)
        totals=Counter()
        for x in rows('toets'):
            n=field(x['clubs'])
            totals[x['reeks'],x['seizoen']]+=n
            self.assertEqual(field(x['tv_bruto']),field(x['rechten'])+field(x['fonds']))
            if not x['vorige_klasse']:continue
            move=int(x['vorige_klasse'])-int(x['klasse'])
            self.assertEqual(field(x['omhoog']),n if move>0 else 0)
            self.assertEqual(field(x['omlaag']),n if move<0 else 0)
        self.assertEqual(list(totals.values()),[272]*8)
        self.assertEqual([sum(field(x[k])for x in rows('toets'))for k in ('sponsor','afgestaan','omhoog','omlaag')],
            [2168,120,271,271])
    def test_fees_and_market(self):
        self.assertEqual(len(rows('clubs')),24)
        for r in rows('clubs'):
            k=(r['reeks'],r['seizoen'],r['club'])
            q=selected('spelers',k)
            self.assertEqual(len(q),len(set(x['speler']for x in q)))
            for indicator,level,total in [('eerste_vijf','sterkte','start_vijf'),('markt_vijf','na_markt','markt_vijf')]:
                group=[int(x[level])for x in q if int(x[indicator])]
                self.assertEqual(len(group),5)
                self.assertEqual(mean(group),float(r[total]))
            self.assertEqual(sum(field(x['jaren'])==1 for x in q),int(r['aflopend']))
            self.assertEqual(sum(int(x['verlengingen'])for x in q),len(selected('verlengingen',k)))
            if int(r['seizoen'])>1:
                self.assertEqual(field(r['oude_tv'])+field(r['klasseverschil'])+field(r['ander_verschil']),field(r['tv_bruto']))
            if field(r['sponsor']):self.assertEqual(r['sponsorjaar'],r['seizoen'])
            self.assertEqual(field(r['baten'])-field(r['kosten']),field(r['regulier']))
        self.assertEqual([len(rows(x))for x in ('spelers','verlengingen','transfers')],[282,82,85])
    def test_renewals(self):
        for r in rows('verlengingen'):
            self.assertGreater(field(r['jaren_na']),field(r['jaren_voor']))
            self.assertEqual(field(r['loon_na'])%52,0)
        for key in [(68,1,'Elche'),(121,2,'Virton')]:
            by_id=defaultdict(list)
            for x in selected('verlengingen',key):by_id[x['speler']].append(x)
            pairs=[v for v in by_id.values()if len(v)>1]
            self.assertTrue(pairs)
            for a,b in pairs:
                self.assertLess(int(a['dag']),int(b['dag']))
                self.assertEqual(a['loon_na'],b['loon_voor'])
    def test_eibar_after_relegation(self):
        self.assertEqual([int(club(68,y,'Eibar')['klasse'])for y in (1,2,3,4)],[3,4,4,5])
        self.assertEqual(line((68,2,'Eibar'),'eis','punten','regulier'),[21,15,-781809])
        key=(68,4,'Eibar')
        self.assertEqual(line(key,'tv_bruto','afgestaan','rechten','toezegging','aandeel'),[597304,41811,555493,3,7])
        departure=next(x for x in selected('transfers',key)if x['naam']=='Anass El Mansouri')
        self.assertEqual((departure['dag'],departure['bedrag']),('1','1959000'))
        self.assertEqual(line(key,'start_vijf','markt_vijf','eind_vijf'),[67.2,64.8,66])
    def test_loan_return(self):
        ids={x['speler']for x in selected('spelers',(121,3,'Eibar'))if x['eerste_vijf']=='1'}
        loans=[x for x in selected('transfers',(121,3,'Eibar'))if x['speler']in ids and x['soort']=='Huur' and x['verkoper']=='c124']
        self.assertEqual((len(loans),sum(int(x['bedrag'])for x in loans)),(3,1494000))
        arrivals={x['speler']for x in loans}
        self.assertEqual(sum(r['speler']in arrivals for r in selected('spelers',(121,4,'Eibar'))if r['eerste_vijf']=='1'),3)
        self.assertEqual(sum(r['speler']in arrivals for r in selected('verlengingen',(121,4,'Eibar'))),2)
    def test_elche(self):
        self.assertEqual(line((121,3,'Elche'),'regulier','punten','volgend'),[1876937,3,2])
        self.assertEqual(line((121,4,'Elche'),'regulier','aankoop','volgend'),[-733330,3452000,2])
        t=[r for r in rows('transfers')if r['reeks']=='121' and r['naam']=='Jorge Villamíl']
        self.assertEqual([r['bedrag'] for r in t],['1012000','724000'])
        minutes=next(x for x in selected('spelers',(121,4,'Elche'))if x['naam']=='Jorge Villamíl')
        self.assertEqual((minutes['duels'],float(minutes['minuten'])),('1',73.719))
    def test_virton_bid(self):
        for name,accepted in [('original',1326),('update',1325)]:
            offers=[r for r in rows('amrani')if r['ronde']==name]
            self.assertEqual(len(offers),4)
            self.assertEqual(len({x['bron']for x in rows('amrani')}),1)
            winners=[r for r in offers if int(r['winnaar'])]
            self.assertEqual(len(winners),1)
            x=winners[0]
            self.assertEqual([field(x[k])for k in 'dag keuze slot_dag weekbod weekloon tekengeld positief herwaardering'.split()],
                [19,20,22,1199,accepted,16000,1,1])
    def test_virton_book(self):
        k=(121,4,'Virton')
        self.assertEqual(line(k,'jaarloon','loonruimte','werkelijk','betaald'),[131300,27142,131300,48689])
        players=[r for r in selected('spelers',k)if r['sterkte']]
        self.assertEqual([int(float(x['minuten']))for x in players],[480]*5)
        self.assertEqual(sum(int(x['jaarloon'])for x in players),131300)
        self.assertEqual(line(k,'schuld_players','schuld_salary','schuld_overdraft','open'),[117012,2154,19395,138561])
        self.assertEqual(sum(line(k,'schuld_players','schuld_salary','schuld_overdraft')),field(club(*k)['boedel']))
        self.assertEqual(sum(field(x['nieuw_loon'])for x in selected('spelers',k)),29536)
        self.assertEqual(line(k,'volgende_bezetting','nieuw_krediet'),[7,5000])

if __name__=='__main__':unittest.main()
