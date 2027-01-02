"""Herbereken de contracten, selectie en kas per ochtend.
python3 tests/boavistabewijs49.py [MAP]"""
import csv
import json
from pathlib import Path
import sys
import unittest

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/boavista')

def read(label):
    with (folder/(label+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))


class Evidence(unittest.TestCase):
    def test_sale(self):
        training,stand,lease=read('verkoop')
        self.assertEqual((training['gebouw'],training['ontvangst']),('training','7000'))
        self.assertEqual(stand['erna'],lease['voor'])
        self.assertEqual(int(stand['voor'])+int(stand['ontvangst'])-int(stand['loon_betaald']),int(stand['erna']))
        self.assertEqual(int(lease['voor'])+int(lease['ontvangst']),1154455)
        self.assertEqual(lease['erna'],next(x for x in read('begroting')if x['ochtend']=='21')['kas'])

    def test_offers(self):
        candidates=read('kandidaten')
        self.assertEqual(len(candidates),79)
        orders=[x for x in read('biedingen')if x['proef']=='basis']
        self.assertEqual(len(orders),5)
        for x in orders:
            choice=[r for r in candidates if r['day']==x['dag_bod']]
            best=max(choice,key=lambda t:float(t['score']))
            self.assertEqual(best['player'],x['id'])
            self.assertEqual(int(best['price']),int(x['bod']))
            self.assertEqual(float(best['score']),float(x['oud']))
            if x['dag_overgang']:
                self.assertEqual(x['oud'],x['aangepast'])
                self.assertLess(int(x['dag_bod']),int(x['dag_overgang']))
        evans=next(x for x in candidates if x['name']=='Harry Evans')
        self.assertEqual((evans['held'],evans['heldPay']),('247000','1524'))

    def test_forecast(self):
        rows=read('begroting')
        for d in range(19,28):
            q=[x for x in rows if int(x['ochtend'])==d]
            used=0
            for i,x in enumerate(q,1):
                self.assertEqual(int(x['year']),i)
                used+=int(x['replacement']or 0)
                self.assertEqual(int(x['cumulatief']),used)
                self.assertEqual(int(x['na_vervanging']),int(x['cash'])-used)
        self.assertEqual([int(x['na_vervanging'])for x in q[:3]],[250415,66323,-88201])
        self.assertTrue(all(int(x['cash'])>0 for x in q))

    def test_promotion(self):
        s=json.loads((folder/'sport.json').read_text())
        r=s['placement']
        self.assertEqual([r[k]for k in ('from','place','sport','final','winner','vacancy')],[5,2,4,4,True,None])
        self.assertEqual([(x['own'],x['other'])for x in s['matches']],[(0,2),(0,1),(0,5),(2,1)])
        self.assertEqual(sum(x['known']for x in s['matches']),2)
        players=read('inzet')
        self.assertEqual(sum(int(x['koopsom'])for x in players),695000)
        self.assertEqual(sum(int(x['goals'])for x in players),2)
        self.assertEqual(sum(int(x['onder_contract_S2'])for x in players),1)
        for x in players:
            self.assertEqual((x['duels'],x['minuten']),('3','270'))
            self.assertEqual(int(x['jaarloon']),52*int(x['wekelijks']))

    def test_forks(self):
        a,b,c=read('vergelijking')
        for key in a:
            if key!='proef':self.assertEqual(a[key],b[key])
        self.assertEqual([int(x['bedrag'])for x in (a,b,c)],[695000,695000,768000])
        for record in (a,b,c):
            cases=[x for x in read('biedingen')if x['proef']==record['proef'] and x['dag_overgang']]
            self.assertEqual(sum(int(x['bod'])for x in cases),int(record['bedrag']))

    def test_moments(self):
        for version,ban,active,cash,spots in [('68',7,2,78564,9),('121',8,1,56263,8)]:
            group=[x for x in read('inschrijving_Brest')if x['reeks']==version]
            self.assertEqual(len(group),20)
            self.assertEqual(min(int(x['fit'])for x in group),active)
            self.assertEqual(min(int(x['dag'])for x in group if x['verbod']=='0'),ban)
            self.assertEqual(min(int(x['dag'])for x in group if int(x['fit'])>=5),11)
            morning,decision,after=group[-3:]
            self.assertEqual((morning['dag'],morning['fase'],int(morning['fit'])),('17','ochtend',spots))
            self.assertEqual((decision['fase'],decision['fit']),('voor','9'))
            self.assertEqual((after['deelname'],int(after['kas'])),('1',cash))
            late=[x for x in read('bewegingen')if x['id']=='c178'and x['reeks']==version and x['voor_dag17']=='0']
            self.assertEqual(len(late),1)
            self.assertEqual(late[0]['player']in after['spelers'].split(','),version=='121')
        rows=read('inschrijving_Boavista')
        self.assertEqual([[int(x[k])for k in ['contracten','verbod','deelname','kas','loon_open']]for x in rows],
                         [[3,1,0,-69396,4623],[8,0,1,42326,0]])

    def test_registration(self):
        self.assertEqual(len(read('bronnen')),12)
        for record in read('openingen'):
            if record['day']!='19':continue
            def same(x):return x['reeks']==record['reeks']and x['id']==record['id']
            team=list(filter(same,read('groepering')))
            entries=list(filter(same,read('bewegingen')))
            self.assertEqual(len({x['player']for x in team}),int(record['roster']))
            self.assertEqual(sum(int(x['price'])for x in entries if x['direction']=='uit'),int(record['sales']))
            self.assertEqual(sum(int(x['price'])for x in entries if x['direction']=='in'),int(record['paid']))
            self.assertEqual(record['entered'],'0' if record['reeks']=='68' and record['id']=='c271'else'1')
            self.assertTrue(all(x['from']!='andere instroom'for x in team))

if __name__=='__main__':unittest.main()
