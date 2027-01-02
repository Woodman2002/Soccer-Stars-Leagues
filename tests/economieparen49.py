"""Controleer hergebruik, selectieverschil en de richting van economische metingen."""
from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from economischegevolgen49 import matches,summarize,relative,distance,OUTCOMES,BASE,rows,results

def record(year,id,cash,level=2,next_level=2,europe=False,land='X'):
    x=dict.fromkeys(OUTCOMES+BASE,0)
    x.update(jaar=year,id=id,club=id,land=land,klasse=level,volgend=next_level,europa=europe,
        kas_open=cash,inschrijving=1,boedel=0,jaarbesluit='geen',promotie=int(level>next_level),
        degradatie=int(level<next_level),gespeeld=14)
    return x

class Pairs(unittest.TestCase):
    def test_distance(self):
        self.assertEqual(relative(0,0),0)
        self.assertEqual(relative(None,65),1)
        self.assertEqual(relative(500,-50),1)
        a,b=record(1,'a',12),record(1,'b',15)
        self.assertEqual(distance(a,b),distance(b,a))
    def test_reuse(self):
        data={(year,id):record(year,id,cash,2,1 if id!='b' and year==2 else 2)
              for year in range(1,4)for id,cash in [('a',10),('b',14),('c',19)]}
        for id in ('a','c'):data[3,id]['klasse']=1
        for year in (1,2,3):
            data[year,'a']['baten']=year**2
            data[year,'b']['baten']=year
        pairs=list(matches(data,3))
        self.assertEqual([x['ander_id']for x in pairs],['b','b'])
        self.assertEqual((pairs[0]['delta_baten'],pairs[0]['verschil_baten'],pairs[0]['vooraf_baten']),(5,4,2))
        summary=next(x for x in summarize(pairs) if x['jaar']=='alle' and x['bereik']=='alle')
        self.assertEqual((summary['gekoppeld'],summary['andere_clubs']),(2,1))
    def test_europe(self):
        data={(year,id):record(year,id,100,europe=(year==2 and id=='a')) for year in (1,2)for id in 'abc'}
        data[2,'b']['klasse']=3
        data[2,'c']['boedel']=1
        hit=next(x for x in matches(data,2) if x['id']=='a')
        self.assertEqual(hit['bereik'],'geen vergelijking')
        self.assertIsNone(hit['verschil_baten'])
        data[2,'c']['boedel']=0
        data[1,'c']['land']=data[2,'c']['land']='Y'
        hit=next(x for x in matches(data,2)if x['id']=='a')
        self.assertEqual((hit['ander_id'],hit['bereik']),('c','ander land'))
    def test_near(self):
        xs=[dict(jaar=1,soort='cup',thuis=1,verliezer=str(k),afstand=d,kwaliteitsverschil=0,
                 kas_vooraf=0,loonsom_vooraf=0,premie_verschil=-4,eindstand_verschil=-6)
            for k,d in enumerate([0,2,2,4])]
        small=next(x for x in results(xs)if x['vergelijking']=='nabije helft')
        self.assertEqual((small['duels'],small['premie_totaal']),(3,-12))

def audit(path):
    clubs=rows(path/'clubs.csv');n=max(r['jaar']for r in clubs)
    scores=rows(path/'nederlagen.csv')
    assert all(x['verliezer']!=x['winnaar']for x in scores)
    if n==1:return
    ledger={(r['jaar'],r['id']):r for r in clubs}
    events=rows(path/'gebeurtenissen.csv')
    assert len({(r['jaar'],r['id'],r['gebeurtenis'])for r in events})==len(events)
    for r in events:
        y,id,o=r['jaar'],r['id'],r['ander_id']
        assert id!=o and y<n
        for k in OUTCOMES:
            absolute=ledger[y+1,id][k]-ledger[y,id][k]
            assert r['delta_'+k]==absolute
            if o:assert r['verschil_'+k]==absolute+ledger[y,o][k]-ledger[y+1,o][k]
            else:assert r['verschil_'+k]==None
    print(len(events),'gebeurtenissen',len(scores),'besliste wedstrijden')

if __name__=='__main__':
    if len(sys.argv)>1:audit(Path(sys.argv.pop(1)))
    unittest.main()
