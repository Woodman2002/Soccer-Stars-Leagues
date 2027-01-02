"""Vergelijk de marktwaarnemer met de eigen tellers, contracten en jaarboeken."""
import json,csv,gzip,unittest
from collections import Counter
from pathlib import Path
src=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/heroverweging'
def table(name):
    with (src/name).open(encoding='utf-8-sig',newline='')as f:
        rows=list(csv.DictReader(f,delimiter=';'))
    result={(r['seizoen'],r['club']):r for r in rows}
    assert len(result)==len(rows)==1088
    return result
def load(name):return json.loads((src/name).read_text())
class Check(unittest.TestCase):
    def test_days(self):
        main=load('opening/meting.json')
        self.assertEqual(main,load('opening/basis.json'))
        for label in ('opening','opening/antwerp'):
            book=load(label+'/meting.json')
            self.assertEqual(book['build'],main['build'])
            self.assertEqual([x['day']for x in book['days']],list(range(17)))
            with gzip.open(src/label/'waarnemingen.json.gz')as f:
                data=json.load(f)
            rows,moves=data['rows'],data['moves']
            counts=Counter((a[0],a[3])for a in rows)
            for x in book['days']:
                for event,key in [('positief','positive'),('verkenning','looked')]:
                    self.assertEqual(sum(counts[i,event] for i in range(x['day']+1)),x[key])
            if label.endswith('antwerp'):
                self.assertEqual(book['trainer'],'c211')
                self.assertFalse(any(a[1]=='c211'for a in rows))
                self.assertFalse(any(a[5]=='c211'for a in moves))
                continue
            rows=[r for r in rows if r[1]in book['clubs']]
            deals=[x for x in moves if x[5]in book['clubs']and x[7]in ('Transfervrij','Transfer')]
            def group(k):return [a for a in rows if a[3]==k]
            def pairs(items):return {(a[1],a[2])for a in items}
            search=group('verkenning')
            seen={tuple(a[:3])for a in search}
            self.assertEqual(len(seen),len(search))
            for event in ('gesprek','positief','bod'):
                self.assertTrue(all(tuple(a[:3])in seen for a in group(event)))
            valid=[a for a in group('gesprek')if a[10] is not None]
            offers=pairs(group('bod'))
            self.assertTrue(offers<=pairs(group('positief'))<=pairs(valid))
            signed={tuple(a[:3]) for a in group('handtekening')}
            for _,day,p,name,old,t,price,kind in deals:
                self.assertIn((day,t,p),signed)
                self.assertIn((t,p),offers)
                self.assertTrue(any(x[1]==t and x[2]==p and x[0]<=day for x in group('bod')))
                if kind=='Transfervrij':self.assertEqual(price,0)
            self.assertEqual(len({(e[1],e[2],e[5])for e in deals}),len(deals))
            self.assertEqual((len(offers),len(deals)),(226,81))
            self.assertEqual(Counter(x[3]for x in rows if x[1]=='c211'),dict(verkenning=2128,gesprek=59,positief=17,bod=3,handtekening=5))
            self.assertEqual(Counter(x[7]for x in moves if x[5]=='c211'),{'Huur':1,'Transfervrij':1})
    def test_books(self):
        x,y,z=map(table,['markt44-trechter.csv','markt43-clubs.csv','heroverweging.csv'])
        self.assertEqual(x.keys(),y.keys());self.assertEqual(x.keys(),z.keys())
        for key in x:
            a,b,c=x[key],y[key],z[key]
            self.assertEqual(a['verkenning'],b['overleg'])
            self.assertEqual(a['positief'],b['persoonlijk_akkoord'])
            for col in a.keys()&c.keys():
                self.assertEqual(a[col],c[col],(key,col))
            self.assertEqual(int(a['verkenning']),int(a['herhaald'])+int(a['uniek']))
            self.assertEqual(int(a['gelijk_en_zelfde_kas']),sum(int(c[k])for k in ('extra_informatie','zelfde_later_zonder_signaal','zelfde_dag_zonder_signaal')))
            self.assertLessEqual(int(c['omslag_later']),int(c['nee_naar_ja']))
        self.assertEqual(sum(int(a['nee_naar_ja'])for a in x.values()),2200)
        self.assertEqual(sum(a['positief']=='0'for a in x.values()),104)
        self.assertEqual(sum(a['verkenning']=='0'for a in x.values()),44)
    def test_search(self):
        rows=load('geheugen.json')
        for n in range(0,len(rows),2):
            a,b=rows[n:n+2]
            self.assertEqual((a['memory'],b['memory']),(0,1))
            self.assertEqual(a['cash'],b['cash'])
            self.assertEqual(*[[r for r in c['records']if not r[0]]for c in [a,b]])
            for c in [a,b]:
                self.assertEqual(len(c['cpu']),6)
                self.assertEqual(len(c['records']),c['calls'])
                self.assertEqual(len({r[1]for r in c['records']}),c['candidates'])
            self.assertGreater(b['candidates'],a['candidates'])
if __name__=='__main__':unittest.main()
