"""Gerichte proeven voor de jaarcontrole. Optioneel met oudere lokale duurarchieven."""
from collections import Counter
import json
from pathlib import Path
import subprocess
import sys
import unittest

tools = Path(__file__).resolve().parents[1] / 'tools'
sys.path[:0] = [str(tools), str(Path.cwd() / 'tools')]
from jaarcontrole327 import check_results, check_books, check_coaches, check_external
from clubroutes327 import readings


def entry(place, earned):
    return dict(p=place, d=1, staff=4, points=dict(earned=earned, deducted=0, total=earned))


def shortage(a, b):
    absent=[a<5,b<5]
    double=all(absent)
    return dict(available=[a,b], absent=absent, double=double, reason='Minder dan vijf',
                score=[0,0] if double else [0,3] if a<5 else [3,0],
                winner=None if double else int(a<5))


def audit(data, teams):
    clubs={k:dict(country='test') for k in teams}
    stats=dict(games=len(data), byType=Counter(x[5] for x in data),
               scores=Counter(f'{x[2]}-{x[3]}' for x in data))
    give=[r for r in data if len(r)>10 and r[10]]
    stats.update(forfeits=len(give), awardedGoals=sum(r[2]+r[3] for r in give),
                 recordedGoals=sum(r[2]+r[3] for r in data if r not in give),
                 withStats=len(data)-len(give))
    return check_results(dict(year=1,clubs=teams,results=data,motor=stats['withStats']), stats, clubs, [])


class Season(unittest.TestCase):
    def setUp(self):
        self.teams={'a':entry(1,3),'b':entry(2,0)}
        self.rows=[
           ['a','b',3,0,1,'league','test/0',0,None,0,shortage(7,4)],
           ['b','a',0,0,2,'league','test/0',1,None,0,shortage(3,4)]]

    def test_double_and_international(self):
        result=audit(self.rows+[
             ['a','b',0,0,3,'cup','test',1],
             ['n1','n2',0,3,1,'intl','A',1,None,0,shortage(4,6)],
             ['n2','n1',2,1,2,'intl','B',1]],self.teams)
        self.assertEqual((result['reglementair'],result['reglementair_interland'],
                          result['clubduels'],result['internationaal'],result['met_statistieken']),
                         (3,1,1,1,2))

    def test_withdrawal(self):
        self.teams['c']=dict(p=None,d=1,withdrawn=5)
        self.rows.append(['a','c',2,0,4,'league','test/0',1])
        result=audit(self.rows,self.teams)
        self.assertEqual(result['geschrapt_voor_stand'],1)
        self.assertEqual(result['clubduels'],1)
        self.rows[-1][4]=6
        with self.assertRaises(AssertionError):
            audit(self.rows,self.teams)

    def test_false_shortage_and_gate(self):
        for field,value in [('available',[7,5]),('absent',[True,False]),('winner',1),
                            ('double',True),('score',[0,3])]:
            with self.subTest(field=field):
                self.rows[0][10]={**shortage(7,4),field:value}
                with self.assertRaises(AssertionError):
                    audit(self.rows,self.teams)
        self.rows[0][10]=shortage(7,4)
        self.rows[0][9]=100
        with self.assertRaises(AssertionError):
            audit(self.rows,self.teams)

    def test_duplicate_and_round(self):
        with self.assertRaises(AssertionError):
            audit(self.rows+[self.rows[1]], self.teams)
        with self.assertRaises(AssertionError):
            audit(self.rows[:1],self.teams)
        self.rows[1][:2]=['a','b']
        with self.assertRaises(AssertionError):
            audit(self.rows,self.teams)

    def test_double_default_earns_no_points(self):
        self.teams['b']=entry(2,1)
        with self.assertRaises(AssertionError):
            audit(self.rows,self.teams)

    def test_money_per_club(self):
        h=dict(year=2,clubs={'a':dict(money=[30,1,0,0,0,0,0])},other={'b':[10,2,0,0,0,0,0]})
        books={k:dict(opening=x,difference=0,ledger=dict(year=2,other=0,closing=x,payroll=p))
               for k,x,p in [('a',30,1),('b',10,2)]}
        check_books(h,books)
        h['clubs']['a']['money'][1]=1.001
        h['other']['b'][1]=1.999
        with self.assertRaises(AssertionError):
            check_books(h,books)

    def test_external_cash(self):
        start=[dict(id=str(n),cash=1) for n in range(87)]
        following=[dict(id=t['id'],cash=0,last=dict(year=1,opening=1,receipts=2,
            proceeds=-1,payroll=1,teaching=0,fees=0,scouts=0,closing=1)) for t in start]
        books={'c':dict(ledger=dict(sales=87))}
        self.assertEqual(check_external(1,start,following,books)['extern_tegenboek_euro'],-87000)
        with self.assertRaises(AssertionError):
            check_external(1,start,following,{'c':dict(ledger=dict(sales=86.999))})
        following[0]['last']['payroll']=1.001
        following[1]['last']['payroll']=.999
        with self.assertRaises(AssertionError):
            check_external(1,start,following,books)

    def test_coach(self):
        data=dict(clubs={'a':dict(coach='P')},coaches=[dict(id='Q')])
        self.assertEqual(check_coaches(data),1)
        data['coaches'][0]['id']='P'
        with self.assertRaises(AssertionError):
            check_coaches(data)


def archive(root):
    # Gebruik uitsluitend vertrouwde lokale V8-bestanden.
    file=root/'after-10.v8'
    history=json.loads(subprocess.check_output(['node',str(tools/'jaarwissels327.mjs'),str(file)]))
    assert history['year']==11 and history['day']==0 and len(history['years'])==10
    penalty=[]
    total=Counter()
    for h in history['years']:
        y=h['year']
        stats=json.loads((root/f'season-{y}.json').read_text())['matches']
        read=lambda phase:readings(root,y,phase,history['build'])
        opening,deadline,market,last=[read(t) for t in ('opening','deadline','after-window','last-match')]
        for stage in (opening,deadline,market,last):
            check_coaches(stage)
        clubs=opening['clubs']
        assert len(clubs)==272
        assert h['motor']==stats['withStats']
        total.update(check_results(h,stats,clubs,penalty))
        books=read('cash')['clubs']
        check_books(h,books)
        nextyear=readings(root,y+1,'opening',history['build'])
        check_coaches(nextyear)
        result=check_external(y,opening['externalEconomy42'],nextyear['externalEconomy42'],books)
        total.update({'externe_boeken':result['externe_boeken']})
        after=market['clubs']
        for k,r in h['clubs'].items():
            if r.get('p'):
                assert r['d']==after[k]['division']
        if y>1:
            for k,t in history['years'][y-2]['clubs'].items():
                assert t['n']==after[k]['division']
    print(history['build'],dict(total))


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Voer de controle zonder -O uit.')
    run=unittest.main(argv=[sys.argv[0]],exit=False)
    if not run.result.wasSuccessful():
        raise SystemExit(1)
    for arg in sys.argv[1:]:
        archive(Path(arg))
