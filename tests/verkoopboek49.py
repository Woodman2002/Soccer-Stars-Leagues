"""Historische jaarrekeningen blijven op de destijds betaalde bedragen staan."""
import gzip, json, unittest
from pathlib import Path
from collections import Counter

DATA=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
CLUBS=('c19','c22','c271')

def load(name):
    return json.loads(gzip.decompress((DATA/(name+'.json.gz')).read_bytes()))

class Verkoopboek(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data=load('verkoopboek')

    def test_gecombineerde_kas(self):
        expected=[
            (285286,723000,-1044000,148000,0,0,1005100),
            (1005100,4000,-180000,-121000,0,0,51583),
            (51583,1000,-15000,2000,0,0,759625),
            (759625,35000,-252000,118000,0,0,55548),
            (55548,5000,0,-117000,0,0,-125041),
            (-125041,84000,0,0,320795,44000,44000)]
        last={}
        self.assertEqual(len(self.data['books']),18)
        for year,target in enumerate(expected,1):
            books=[b for b in self.data['books'] if b['year']==year]
            self.assertEqual([x['id'] for x in books],list(CLUBS))
            total=Counter()
            for b in books:
                self.assertEqual(last.get(b['id'],b['open']),b['open'])
                self.assertEqual(b['open']+sum(b['lines'].values()),b['close'])
                last[b['id']]=b['close']
                total.update(b['lines'])
                if year==6:
                    self.assertEqual(b['debt'],b['close'])
                    self.assertEqual(b['unpaid'],0)
                for k,idx,sign in [('sales',4,1),('signings',5,-1)]:
                    fees=sum(x[6] for x in self.data['orders'] if x[0]==year and x[idx]==b['id'])
                    share=sum(x[-1] for x in self.data['third'] if x[0]==year and x[4]==b['id']) if k=='sales' else 0
                    self.assertEqual(b['lines'].get(k,0),sign*fees+share)
            self.assertEqual((sum(b['open'] for b in books),*[total[k] for k in ('sales','signings','term20','writeoff22','principal20')],sum(last.values())),target)

    def test_termijnen_en_promotie(self):
        terms=Counter()
        self.assertEqual(len(self.data['invoices']),8)
        for year,to,source,name,amount,base,level,paid in self.data['invoices']:
            terms[year,to]-=paid
            terms[year,source]+=paid
            if base is None:
                terms[year-1,to]+=amount
                terms[year-1,source]-=amount
            self.assertEqual(paid,amount if base is None or level<base else 0)
            [deal]=[x for x in self.data['orders'] if x[0]==year-1 and x[3:6]==[name,source,to]]
            self.assertEqual(deal[7],'Transfer')
        for b in self.data['books']:
            self.assertEqual(b['lines'].get('term20',0),terms[b['year'],b['id']])

    def test_winst_oude_overdracht(self):
        claim=load('verkoopclaim')
        self.assertEqual(claim['clause'],dict(club='c271',holder='c95',price=4,percent=10))
        moves=sorted(x for x in self.data['orders'] if x[2]==claim['id'])
        self.assertEqual([x[4:7] for x in moves],[['c271','c95',4000],['c95','c199',9000]])
        self.assertEqual(self.data['third'],[[3,164,claim['id'],'c95','c271',1000]])

    def test_zelfde_overdracht_in_drie_spelversies(self):
        old=load('doorverkoopbedrag-oud')
        corrected=load('doorverkoopbedrag-nieuw')
        claim=load('verkoopclaim')
        forecast=load('doorverkoopbedrag-raming')
        self.assertEqual(len({x['worker'] for x in [old,corrected,forecast]}),3)
        self.assertEqual(corrected['after'],forecast['after'])
        self.assertEqual(corrected['originalRows'],forecast['originalRows'])
        self.assertEqual(corrected['opening'][1:],forecast['opening'][1:])
        before=corrected['opening'][0]
        after=forecast['opening'][0]
        self.assertEqual((before['proceeds'],after['proceeds']),(0,.5))
        self.assertEqual((before['expected'],after['expected']),(-5.112,-4.612))
        self.assertEqual((before['cautious'],after['cautious']),(-5.112,-5.112))
        self.assertEqual(before['cash'],after['cash'])
        self.assertEqual(old['originalRows'],corrected['originalRows'])
        self.assertEqual(old['clause'],corrected['clause'])
        self.assertEqual(old['opening'][1]['cautious'],corrected['opening'][1]['cautious'])
        for o,amount in [(old,1000),(corrected,500),(forecast,500)]:
            self.assertEqual(o['input'],claim['hash'])
            self.assertTrue(o['before'] and o['valid'])
            self.assertEqual(round(o['part']*1000),amount)
            previous,seller,buyer=o['opening']
            self.assertEqual(round(seller['proceeds']*1000),162000-amount)
            self.assertEqual(seller['proceeds'],seller['secured'])
            result=o['after']
            [event]=result['events']
            self.assertEqual(event['beneficiary'],previous['id'])
            self.assertEqual(event['share'],o['part'])
            self.assertEqual(result['sales'][0][-1],9-o['part'])
            changes=[round((a['cash']-b['cash'])*1000) for a,b in zip(result['clubs'],o['opening'],strict=True)]
            self.assertEqual(changes,[amount,162000-amount,0])
            self.assertEqual(round((result['clubs'][2]['signings']-buyer['signings'])*1000),9000)
            self.assertEqual([x['holder'] for x in result['clubs']],[False,False,True])

    def test_huur_en_aankoop(self):
        observations=load('verkoophuur')['days']
        self.assertEqual([x['day'] for x in observations],[17,27,164])
        for stage in observations:
            lender,renter,buyer=stage['clubs']
            self.assertEqual([x['id'] for x in stage['clubs']],['c19','c269','c26'])
            self.assertEqual(lender['sales'],renter['signings']+buyer['signings'])
            self.assertTrue(all(x['terms']==0 for x in stage['clubs']))
            self.assertEqual(renter['signings'],81)
            self.assertEqual(buyer['signings'],3 if stage['day']>26 else 0)
            if stage['day']<86:
                [p]=renter['players']
                self.assertEqual(p['id'],'p1v6380s-4')
                self.assertEqual(p['loan'],dict(owner='c19',start=5,end=86,share=1,fee=81,option=None,rights=3,refund='rest',penalty=0))
            else:
                [p]=lender['players']
                self.assertEqual(p['id'],'p1v6380s-4')
                self.assertEqual(p['return'][:6],[6,86,'Terug na huur','c19',0,'c269'])
                self.assertEqual(p['return'][6][4],'normal')
            if stage['day']==27:
                [d]=stage['history']
                self.assertEqual((d['type'],d['id'],d['from'],d['to'],d['day'],d['fee']),('Transfer','p7h1ksx-6','c19','c26',26,3))
                [player]=buyer['players']
                self.assertEqual((player['id'],player['years'],player['weekly']),('p7h1ksx-6',2,.056))
if __name__=='__main__':
    unittest.main()
