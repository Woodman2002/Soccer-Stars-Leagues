"""Herbereken dossier H-F04, ook zonder toegang tot de omvangrijke proefwerelden."""
import gzip,tempfile,json,sys,unittest
from pathlib import Path
from collections import Counter
from decimal import Decimal as D, ROUND_HALF_UP
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from geldverloop49 import rows
from basisvijf49 import five,observation,mornings
HERE=ROOT/'docs/meting-3.0/markt/inschrijving'

def samples(run):
    with gzip.open(HERE/str(run)/'offertes.jsonl.gz','rt') as f:return list(map(json.loads,f))

class Registration(unittest.TestCase):
    def test_population(self):
        for run,expected in [(68,[1,4,0,1083]),(121,[0,2,0,814])]:
            data=rows(HERE/str(run)/'kruistelling.csv')
            self.assertEqual(expected,[m['clubjaren']for m in data])
            self.assertEqual(run==68,sum(x['geen_duel'] for x in data))
            self.assertEqual(1,sum(x['opgeheven'] or 0 for x in data))
            hist=rows(HERE/str(run)/'verloop.csv')
            opens={(r['jaar'],r['id']):r for r in hist if r['moment']=='opening' and r['verbod']}
            finals=[r for r in hist if r['moment']=='registration' and (r['jaar'],r['id'])in opens]
            self.assertEqual(len(opens),len(finals))
            self.assertEqual([x['clubjaren']for x in data[:2]],[sum((r['fit']<5)==k for r in finals)for k in (True,False)])
            self.assertEqual(['Brest'],[r['club']for r in finals if not r['verbod']])
            self.assertEqual(data[3]['alsnog_verbod'],sum(r['verbod']and (r['jaar'],r['id'])not in opens for r in hist if r['moment']=='registration'))

    def test_brest(self):
        for run,lift,low,cash in [(68,6,2,78564),(121,7,1,56263)]:
            s=[r for r in rows(HERE/str(run)/'verloop.csv') if r['club']=='Brest' and r['jaar']==2]
            self.assertEqual(4,s[0]['fit'])
            self.assertEqual(low,min(r['fit']for r in s))
            self.assertEqual(lift,next(r['dag']for r in s if not r['verbod']))
            r,=[r for r in s if r['moment']=='registration']
            self.assertEqual((cash,9,0),(r['kas'],r['fit'],r['loon_spelers']+r['loon_trainer']))

    def test_alternatives(self):
        for run,after in [(68,0),(121,298227)]:
            data=rows(HERE/str(run)/'varianten.csv')
            a,=[r for r in data if r['club']=='Brest' and r['kopie_dag']==0 and r['keuze']=='verkoop stand']
            self.assertEqual((1,769000,after),(a['uitvoerbaar'],a['ontvangst'],a['achterstand_na']))
            if run==68:
                self.assertEqual(35194,a['kas_na'])
                for day in (0,17):
                    b=[r for r in data if r['club']=='Boavista' and r['kopie_dag']==day]
                    self.assertEqual(6,sum(r['keuze'].startswith('verkoop ') for r in b))
                    self.assertFalse(any(r['uitvoerbaar']for r in b))

    def test_boavista(self):
        a,b=[r for r in samples(68)if r['club']=='Boavista' and r['year']==4]
        self.assertEqual((0,17),(a['day'],b['day']))
        for r in (a,b):
            self.assertEqual([],r['options'])
            self.assertEqual(4,sum(n for k,n in r['reasons'].items() if k.startswith('opleiding')))
        self.assertEqual(55,sum(n for k,n in a['reasons'].items() if 'Transferverbod' in k))
        self.assertEqual((4,3),(len(a['own']),len(b['own'])))
        r,=[r for r in rows(HERE/'68/verloop.csv')if r['club']=='Boavista'and r['moment']=='registration']
        self.assertEqual((-69396,4623,0),(r['kas'],r['loon_spelers']+r['loon_trainer'],r['duels']))

    def test_offers(self):
        for run,n in [(68,64),(121,48)]:
            data=samples(run)
            table={(x['jaar'],x['dag'],x['id']):x for x in rows(HERE/str(run)/'wachtmarkt.csv')}
            self.assertEqual(2*n,len(data))
            self.assertEqual(len(data),len(table))
            self.assertEqual(Counter(x['day']for x in data),{0:n,17:n})
            for x in data:
                m=table[x['year'],x['day'],x['id']]
                self.assertEqual(m['verwacht'],len(x['own']))
                if x['day']==17:self.assertEqual(m['fit17'],len(x['own']))
                self.assertEqual(x['free']+x['school'],len(x['options'])+sum(x['reasons'].values()))
                self.assertEqual(len(x['options']),len({p['id']for p in x['options']}))
                free=[p for p in x['options']if p['kind']=='vrij']
                self.assertTrue(all(x['day']<=p['due']<=17 for p in x['options']))
                self.assertEqual(len(free),m['vrij_los'])
                self.assertEqual(len(x['options'])-len(free),m['jeugd_los'])
                due=sorted(D(str(p['rawWeek'])).quantize(D('.0000001'))*52 for p in x['own'])
                total=int(sum(due[:5]).quantize(D('1'),rounding=ROUND_HALF_UP)) if len(due)>=5 else None
                self.assertEqual(m['vijf_laagste_loonsom'],total)
                costs=sorted(p['week']*52+p['sign']for p in free)
                expected=sum(costs[:5])if len(costs)>=5 and x['combined']['ok']else None
                self.assertEqual(m['vijf_vrije_offertes'],expected)

    def test_aggregate_rounding_and_shortage(self):
        self.assertIsNone(five([{'week':110,'sign':0}]*4))
        self.assertEqual(19539,five([{'week':75,'rawWeek':75.15,'sign':0}]*5))

    def test_corruption(self):
        x=samples(68)[0]
        x['own'].append(x['own'][0])
        with self.assertRaises(AssertionError):observation(x,{})
        x=next(r for r in samples(121) if r['options'])
        x['options'][0]['due']=18
        with self.assertRaises(AssertionError):observation(x,{})

    def test_ochtend_voor_de_indeling(self):
        clubs={(1,'c1'):dict(opening_klasse=5,klasse=4),(1,'c2'):dict(opening_klasse=4,klasse=5)}
        with tempfile.TemporaryDirectory()as root:
            data=[]
            for d in (0,17):
                local=[dict(id='c1',name='A',d=4,cash=(100-d)/1000,ban=d==0),
                       dict(id='c2',name='B',d=3,cash=0,ban=False)]
                book=dict(year=1,day=d,registered=False,build='bron',clubs=local)
                with gzip.open(Path(root)/f'wacht-1-{d}.json.gz','wt')as f:json.dump(book,f)
                data.append(dict(year=1,day=d,id='c1',source='bron',build='offerte',
                                 cash=100-d,club='A',watch=6 if not d else 0))
            check=lambda quotes:mornings(Path(root),clubs,quotes)
            check(data)
            for wrong in [data[1:],data+data[:1],[dict(v,id='c2')for v in data],
                          [dict(v,source='andere motor')for v in data],
                          [data[0],dict(data[1],cash=100)],[data[0],dict(data[1],watch=6)]]:
                with self.assertRaises(AssertionError):check(wrong)

if __name__=='__main__':unittest.main()
