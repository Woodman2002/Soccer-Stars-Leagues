"""Controleer de anonieme sleutels, tijdlijn en noemers van twee jeugdmetingen."""
from pathlib import Path
from collections import Counter
import csv,gzip,json,sys,unittest,statistics
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from geldverloop49 import rows
D=root/'docs/meting-3.0/jeugd'
groups=[(68,4,2643,716,441),(121,3,1966,524,315)]

def read(name):
    with gzip.open(name,'rt',encoding='utf-8-sig',newline='')as f:
        return [{k:int(v)if v.isdecimal()else v or None for k,v in a.items()}for a in csv.DictReader(f,delimiter=';')]

def pupils(n):
    with gzip.open(D/str(n)/'leerlingen49.jsonl.gz','rt')as f:return list(map(json.loads,f))

class Follow(unittest.TestCase):
    def test_moments(self):
        for run,years,size,signed,played in groups:
            p=D/str(run)
            records=pupils(run)
            people={r['id']:r for r in records}
            data=read(p/'opleiding.csv.gz')
            self.assertEqual(len(records),size)
            self.assertEqual(len(data),size)
            self.assertEqual(len(people),size)
            self.assertEqual(set(people),{r['speler']for r in data})
            for r in data:
                a=people[r['speler']]
                self.assertEqual(r['dag eerste meting'],a['first']['day'])
                self.assertEqual(r['niveau eerste meting'],a['first']['rating'])
                self.assertEqual(r['niveau opleiding'],a['entryRating'])
                self.assertEqual(r['niveau contract'],a.get('contractRating'))
                self.assertEqual(r['niveau debuut'],a.get('firstMatchRating'))
                t=[(a['first']['year'],a['first']['day'])]
                for b,y,d in [((a['bids']or[None])[0],'eerste bod jaar','dag bod'),
                               (a.get('signDate'),'contractjaar','dag contract'),
                               (a.get('debutDate'),'minuten jaar','dag debuut')]:
                    self.assertEqual((r[y],r[d]),(b['year'],b['day'])if b else (None,None))
                    if b:t.append((b['year'],b['day']))
                self.assertEqual(t,sorted(t))
                self.assertEqual(a.get('signed'),r['contractjaar'])
                self.assertEqual((a['bids']or[{}])[0].get('club'),r['bieder'])
                self.assertEqual((a['bids']or[{}])[0].get('due'),r['deadline'])
                if a.get('signed'):self.assertTrue(a['bids'])
                if a.get('debutDate'):self.assertTrue(a.get('signed'))
            self.assertEqual(sum(r['contractjaar']is not None for r in data),signed)
            self.assertEqual(sum(r['minuten jaar']is not None for r in data),played)

    def test_ability(self):
        for run,years,size,*_ in groups:
            p=D/str(run)
            people={r['id']:r for r in pupils(run)}
            data=read(p/'instroom.csv.gz')
            self.assertEqual({r['id']for r in data},set(people))
            self.assertEqual(len(data),size)
            self.assertEqual(104,sum(r['bron basis']=='reconstructie'for r in data))
            for r in data:
                a=people[r['id']]
                traits=['kracht','precisie','massa','conditie']
                v=[float(r['ruw '+k].replace(',','.')) for k in traits]
                self.assertEqual([r[k]for k in traits],a['initialSkills'])
                self.assertEqual(r['rating'],a['entryRating'])
                self.assertEqual(r['rating'],int(.5+statistics.mean(a['initialSkills'])))
                self.assertEqual(r['99 totaal'],sum(k==99 for k in a['initialSkills']))
                self.assertEqual(r['afgerond op 99'],sum(98.5<=k<99.5 for k in v))
                self.assertEqual(r['afgekapt op 99'],sum(k>=99.5 for k in v))

    def test_groups(self):
        for run,years,*_ in groups:
            p=D/str(run)
            a=rows(p/'lichtingen49.csv')
            b={(x['groep'],x['lichting'],x['jaren']):x for x in rows(p/'spelers44-lichtingen.csv')}
            self.assertEqual(years*(years+1),len(a))
            self.assertEqual(len(a),len(b))
            people=pupils(run)
            for x in a:
                key=x['group'],x['entry'],x['followed']
                y=b[key]
                for i,j in [('N','totaal'),('offers','aanbod'),('contracts','contract'),('minutes','minuten'),
                            ('retained','baan over'),('pupils','in opleiding'),('free','vrij'),('absent','vertrokken')]:
                    self.assertEqual(x[i],y[j],(run,key,i))
                pop=[r for r in people if (r['group'],r['entry'])==key[:2]]
                self.assertEqual(len(pop),x['N'])
                stop=key[1]+key[2]
                for field in ('contractsWithoutBid','contractsWithoutDay','playedWithoutDay','withoutFirstPro'):
                    self.assertEqual(x[field],0)
                for k in ('offers','contracts','minutes','retained'):
                    field='offer' if k=='offers'else k
                    self.assertAlmostEqual(float(x[field+'Pct']),100*x[k]/len(pop),delta=.00051)
                for group,rule in [('all',lambda r:True),('signed',lambda r:r.get('signed',stop)<stop),
                    ('played',lambda r:any(v['year']<stop and v['official']>0 for v in r['years'])),
                    ('regular',lambda r:any(v['year']<stop and v['official']>0 and v['starts']>=5 for v in r['years']))]:
                    vals=[r['entryRating']for r in pop if rule(r)]
                    self.assertEqual(x[group+'Measured'],len(vals))
                    if vals:self.assertAlmostEqual(float(x[group+'Mean']),statistics.mean(vals),delta=.00051)

    def test_thresholds(self):
        for run,years,*_ in groups:
            p=D/str(run)
            a=rows(p/'top49.csv')
            allplayers=rows(p/'spelers44-grenzen.csv')
            for g in [90,93,95]:
                last=set()
                ever=set()
                for y in range(1,years+2):
                    group=[r for r in a if r['year']==y and r['grade']==g]
                    current={r['id']for r in group if (r['after']or 0)>=g and r['to'] in ('prof','extern')}
                    self.assertEqual(len(last|current),len(group))
                    self.assertEqual(last|current,{r['id']for r in group})
                    pool={r['id']for r in allplayers if r['opening']==y and r['grens']==g and (r['nieuwe score']or 0)>=g and r['status'] in ('club','extern')}
                    self.assertEqual(current,pool)
                    for r in group:
                        i=r['id']
                        if y==1:route='start'
                        elif i in last and i in current:route='behoud'
                        elif i not in current:route='terugval' if r['to']in('prof','extern')else 'vertrek'
                        elif i in ever:route='terugkeer'
                        else:route='groei' if r['from']in('prof','extern')else 'instroom'
                        self.assertEqual(route,r['movement'])
                    ever|=current
                    last=current
if __name__=='__main__':unittest.main()
