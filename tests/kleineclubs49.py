"""Controleer kosten, echte beslissingen en alle vijftallen zonder de meetcode te laden."""
import csv, gzip, json, statistics, unittest
from calendar import isleap
from collections import Counter, defaultdict
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/kleine-clubs'

def table(n,name):
    with (ROOT/str(n)/(name+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))

def five(players):
    ratings=sorted(v for _,v in players)
    return sum(ratings[-5:])/5 if len(ratings)>=5 else None

def number(x):
    return float(x) if x else None

class Small(unittest.TestCase):
    def test_decisions(self):
        for n,expected in [(68,(1815,1335,2037)),(121,(1921,1451,2335))]:
            players=table(n,'aanbod')
            submitted=table(n,'biedingen')
            batches=defaultdict(list)
            for x in submitted:
                batches[int(x['year']),x['day'],x['route'],x['id'],x['winner']].append(x)
            self.assertEqual((len(players),len(batches),len(submitted)),expected)
            for x in players:
                if not x['year']:
                    self.assertFalse(x['club'] or x['competitors'] or x['package'])
                    continue
                pre=x['source']=='Voorcontract'
                y=int(x['year'])
                offers=batches.pop((y-int(pre),x['decision'],'voorcontract'if pre else'vrij',x['id'],x['club']))
                self.assertEqual(len(set(o['bidder']for o in offers)),1+int(x['submitted']))
                ok=1+int(x['competitors'])
                states=Counter(o['valid']for o in offers)
                self.assertLessEqual(states['True'],ok)
                self.assertLessEqual(ok,states['True']+states[''])
                if pre:self.assertFalse(x['wait'])
                else:
                    self.assertFalse(states[''])
                    self.assertEqual(int(x['wait']),173*(y-int(x['opening']))+int(x['day'])-int(x['release']))
                winner,=[o for o in offers if o['bidder']==x['club']]
                self.assertEqual(winner['valid'],'True')
                self.assertEqual(float(winner['weekly']),float(x['salary']),x['name'])
                self.assertEqual(float(winner['bonus']),float(x['bonus']))
            self.assertFalse(batches)

    def test_direct_contract(self):
        # The buyer signed directly on the last day. The season counter
        # includes that date. The contract still specifies two full years.
        bid,=[x for x in table(121,'biedingen') if x['id']=='p1xe401n-6']
        self.assertEqual((bid['name'],bid['club'],bid['day'],bid['years']),('Ryan de Graaf','Lommel','172','2'))
        row,=[a for a in table(121,'aanbod') if a['id']==bid['id'] and a['club']==bid['winner']]
        self.assertEqual(float(row['package']),3000+301*52*2)

    def test_all_packages(self):
        # Sample the pay schedule with integer arithmetic. A late agreement
        # covers the remaining days and the full years in its contract.
        for n in (68,121):
            winning={(a['id'],int(a['year']),a['day'],a['winner'],a['route']):a
                     for a in table(n,'biedingen') if a['bidder']==a['winner']}
            for r in table(n,'aanbod'):
                if not r['club']:continue
                pre=r['source']=='Voorcontract'
                k=(r['id'],int(r['year'])-pre,r['decision'],r['club'],'voorcontract' if pre else 'vrij')
                b=winning.pop(k)
                d=int(r['day'])
                tick=lambda i:(i*172+26)//52
                weeks=0
                for i in range(52):
                    weeks+=min(max(0,tick(i+1)-d),tick(i+1)-tick(i))/(tick(i+1)-tick(i))
                duration=52*(int(b['years'])-int(d<164))+weeks
                estimate=float(b['weekly'])*duration+float(b['bonus'])
                self.assertAlmostEqual(estimate,float(r['package']),delta=.00501,msg=r['name'])
            self.assertFalse(winning)

    def test_waiting(self):
        for n,levels,counts in [(68,[60,55,61,55,52,34,68],[599,455,25,39]),
                                (121,[60,53,60,55,51,47,67],[614,449,21,38])]:
            with gzip.open(ROOT/str(n)/'vrijeperiodes.json.gz') as f:a=json.load(f)
            with gzip.open(ROOT/str(n)/'selecties.json.gz') as f:s=json.load(f)
            self.assertEqual(a['build'],s['1-opening']['build'])
            rows=table(n,'aanbod')
            self.assertEqual(len(rows),len(a['periods']))
            seen=defaultdict(list)
            times=defaultdict(list)
            outcomes=Counter()
            for r,v in zip(rows,a['periods']):
                start=[int(r['opening']),int(r['release'])]
                stop=v['end']
                self.assertEqual((r['id'],start),(v['player'],v['release']))
                stamp=v['rating']
                self.assertLessEqual(start,stamp[:2])
                self.assertLessEqual(stamp[:2],stop)
                self.assertLessEqual(stop,[5,0])
                self.assertIn(stamp[3],range(1,100))
                seen[r['source']].append(stamp[3])
                if r['outcome']=='getekend':
                    self.assertEqual(stop,[int(r['year']),int(r['day'])])
                    self.assertEqual(v['contract'][1],float(r['salary']))
                else:
                    self.assertIsNone(v['contract'])
                    if r['outcome']=='nog vrij':self.assertEqual(stop,[5,0])
                    else:self.assertEqual(stop[1],172)
                if stamp[2]=='aansluiting':
                    self.assertEqual(stop,stamp[:2])
                    self.assertEqual(stamp[3],int(r['level']))
                if r['level'] and int(r['level'])!=stamp[3]:outcomes['gewijzigd']+=1
                if r['source']=='Voorcontract':
                    self.assertIsNone(v['steps'])
                    self.assertIsNone(v['days'])
                    continue
                outcomes[r['outcome']]+=1
                times[r['outcome']].append((stamp[3],v['steps'],v['days']))
                elapsed=stop[1]-start[1]
                for y in range(start[0],stop[0]):
                    elapsed+=365+int(isleap(2026+y))
                self.assertEqual(v['days'],elapsed)
                self.assertEqual(v['steps'],173*(stop[0]-start[0])+stop[1]-start[1])
            keys=['Startvoorraad','Contractafloop','Extern afgelopen','Uit opleiding','Contract ontbonden','Faillissement','Voorcontract']
            self.assertEqual([statistics.median(seen[k]) for k in keys],levels)
            self.assertEqual([outcomes[k]for k in ('getekend','nog vrij','gestopt','gewijzigd')],counts)
            medians=[tuple(map(statistics.median,zip(*times[k]))) for k in ('getekend','nog vrij','gestopt')]
            self.assertEqual(medians,[(57,10,200),(57,1,193),(45,173,365)] if n==68 else
                             [(56,6,197),(55,1,193),(47,173,365)])

    def test_departures(self):
        for n,totals in [(68,[80,12,7,32,19,3,1]),(121,[84,6,5,32,22,1,1])]:
            with gzip.open(ROOT/str(n)/'vrijeperiodes.json.gz') as f:raw=json.load(f)
            with gzip.open(ROOT/str(n)/'selecties.json.gz') as f:record=json.load(f)
            stats=Counter()
            for r,v in zip(table(n,'aanbod'),raw['periods']):
                p=r['id']
                if v['destination']:
                    squad=raw['samples'][v['destination']]
                    self.assertEqual(r['club'],v['destination'].split('/')[-1])
                    if p not in squad:
                        day,to,route=v['onward']
                        self.assertLessEqual(v['end'][1],day)
                        self.assertLessEqual(day,int(v['destination'].split('/')[1]))
                        self.assertNotEqual(to,r['club'])
                        stats[route]+=1
                    else:self.assertIsNone(v['onward'])
                else:self.assertFalse(r['club'])
                if r['source']=='Startvoorraad':
                    self.assertIsNone(v['previous'])
                    self.assertIsNone(v['following'])
                    continue
                before,after=(raw['samples'][v[key]] for key in ('previous','following'))
                y,d=v['release']
                self.assertIn(p,before)
                self.assertNotIn(p,after)
                for key in ('previous','following'):self.assertEqual(v[key].split('/')[-1],r['old'])
                if d==172 and v['previous'].split('/')[3]=='active':
                    self.assertEqual(before,dict(record[f'{y}-last-match']['clubs'][r['old']][2]))
                    self.assertEqual(after,dict(record[f'{y+1}-opening']['clubs'][r['old']][2]))
                if r['source']!='Contract ontbonden':continue
                self.assertGreaterEqual(v['exitFee'],0)
                self.assertEqual(before[p],v['rating'][3])
                stats['ontbonden']+=1
                stats['nieuw']+=bool(after.keys()-before.keys())
                stats['sterker']+=five(after.items())>five(before.items())
                if r['small']=='True':
                    self.assertIn(p,squad)
                    stats['klein']+=1
                    stats['beter']+=five(squad.items())>five([(i,q) for i,q in squad.items() if i!=p])
            self.assertEqual([stats[k]for k in ('ontbonden','nieuw','sterker','klein','beter','Transfer','Huur')],totals)

    def test_teams(self):
        for n,expected in [(68,(138,92,69,64,5,0)),(121,(149,103,59,74,13,3))]:
            with gzip.open(ROOT/str(n)/'selecties.json.gz')as f:s=json.load(f)
            self.assertEqual(len({v['build']for v in s.values()}),1)
            eligible=set()
            for y in range(1,5):
                clubs=s[f'{y}-opening']['clubs']
                self.assertEqual(len(clubs),272)
                eligible.update((str(y),code)for code in sorted(clubs,key=lambda code:clubs[code][0])[:68])
            acquired=defaultdict(set)
            for x in table(n,'aanbod'):
                y=x['year']
                if x['oldLevel']:
                    before=s[x['opening']+'-last-match']['clubs'][x['old']][2]
                    self.assertEqual(dict(before)[x['id']],float(x['oldLevel']))
                    self.assertEqual(five(before),number(x['oldFive']))
                    if x['opening']=='4':
                        self.assertFalse(x['successors'] or x['newCount'])
                    else:
                        after=s[str(int(x['opening'])+1)+'-deadline']['clubs'][x['old']][2]
                        self.assertEqual(five(after),number(x['successors']))
                        self.assertEqual(len(dict(after).keys()-dict(before).keys()),int(x['newCount']))
                if x['inSquad']!='True':continue
                key=(y,x['club'])
                self.assertEqual(x['small']=='True',key in eligible)
                roster=s[y+'-deadline']['clubs'][x['club']][2]
                self.assertIn(x['id'],dict(roster))
                alone=five([(k,v) for k,v in roster if k!=x['id']])
                self.assertEqual(alone,number(x['otherFive']))
                self.assertEqual(five(roster),number(x['five']))
                if alone is not None:self.assertAlmostEqual(five(roster)-alone,float(x['gain']))
                acquired[key].add(x['id'])
            counts=Counter()
            observed=set()
            for x in table(n,'clubs'):
                y=x['year']
                key=(y,x['id'])
                self.assertNotIn(key,observed)
                observed.add(key)
                self.assertEqual(x['small']=='True',key in eligible)
                roster=s[y+'-deadline']['clubs'][x['id']][2]
                next_roster=s[str(int(y)+1)+'-opening']['clubs'][x['id']][2]
                self.assertEqual(int(x['free'])+int(x['pre']),len(acquired[key]))
                without=five([(k,v)for k,v in roster if k not in acquired[key]])
                self.assertEqual(number(x['without']),without)
                self.assertEqual(number(x['five']),five(roster))
                self.assertEqual(number(x['nextYear']),five(next_roster))
                if key not in eligible or not acquired[key]:continue
                counts['totaal']+=1
                if five(roster)>without:counts['beter']+=1
                a,b=five(roster),five(next_roster)
                counts['leeg' if b is None else 'hoger' if b>a else 'lager' if b<a else 'gelijk']+=1
            self.assertEqual(len(observed),1088)
            self.assertEqual(tuple(counts[x]for x in 'totaal beter hoger lager gelijk leeg'.split()),expected)

    def test_costs(self):
        for n,normal,pre in [(68,(137,49,683,4000,68720,53,29),(84,56,1411,12000,160966,11,7)),
                             (121,(149,50,738,3000,72176,53,38),(96,56,1326,10500,115752,15,11))]:
            for is_pre,expected in enumerate([normal,pre]):
                signed=[r for r in table(n,'aanbod') if r['small']==r['inSquad']=='True' and
                        (r['source']=='Voorcontract')==is_pre]
                values=tuple(statistics.median(float(x[k])for x in signed)for k in ['level','salary','bonus','package'])
                self.assertEqual((len(signed),*values,sum(float(x['minutes'])==0 for x in signed),
                                 sum(int(x['competitors'])>0 for x in signed)),expected)

    def test_missed(self):
        m=json.loads((ROOT/'121/laine.json').read_text())
        self.assertTrue(m['result']['sameWorld'])
        self.assertEqual([len(x['bids']) for x in m['days']],[2,4,0])
        offers=[b for b in table(121,'biedingen')if b['id']==m['who']['id'] and b['year']=='3']
        self.assertEqual(len(offers),4)
        for o in offers:
            self.assertEqual(o['valid'],'True')
            submitted=[x for x in m['days']if any(b['club']==o['bidder']for b in x['bids'])]
            self.assertEqual(submitted[0]['day'],int(o['sent']))
            bid,=[b for b in submitted[0]['bids'] if b['club']==o['bidder']]
            self.assertEqual((bid['wage'],bid['bonus'],bid['years']),(float(o['weekly']),float(o['bonus']),int(o['years'])))
            self.assertEqual(m['result']['club'],o['winner'])
        self.assertEqual(m['result']['club'],'c229')
        self.assertEqual(m['result']['week'],1575)

    def test_ambition(self):
        for n,count in [(68,654),(121,625)]:
            with gzip.open(ROOT/str(n)/'clubkeuze.jsonl.gz')as f:series=list(map(json.loads,f))
            self.assertEqual([x['year']for x in series],[1,2,3,4])
            with gzip.open(ROOT/str(n)/'selecties.json.gz')as f:sample=json.load(f)
            self.assertEqual(sum(len(x['selected'])for x in series),count)
            with gzip.open(ROOT/str(n)/'vrijeperiodes.json.gz') as f:countries=json.load(f)['countries']
            for x in series:
                self.assertEqual(x['build'],sample['1-opening']['build'])
                self.assertEqual(len({a['id']for a in x['selected']}),len(x['selected']))
                clubs={r['id']:{'country':countries[r['id']],'room':int(r['capacity'])} for r in table(n,'clubs') if int(r['year'])==x['year']}
                small={r['id'] for r in table(n,'clubs') if int(r['year'])==x['year'] and r['small']=='True'}
                top=defaultdict(int)
                for c in clubs.values():top[c['country']]=max(top[c['country']],c['room'])
                for a in x['selected']:
                    low,high=a['small'],a['large']
                    self.assertLess(low['room'],high['room'])
                    self.assertEqual((low['role'],low['years']),(6,2))
                    self.assertIn(low['id'],small)
                    self.assertEqual(clubs[low['id']]['room'],low['room'])
                    self.assertEqual(clubs[high['id']]['country'],clubs[low['id']]['country'])
                    self.assertEqual(high['room'],top[clubs[low['id']]['country']])
                    self.assertEqual((low['role'],low['years']),(high['role'],high['years']))
                    self.assertGreaterEqual(a['ambition'],0)
                    self.assertLessEqual(a['ambition'],1)
            if n==121:
                petar,=[a for a in series[-1]['selected'] if a['id']=='pou1qvr-14']
                self.assertTrue(petar['small']['permission']and petar['large']['permission'])
                self.assertIn('ambitie',petar['small']['reason'])
                self.assertFalse(petar['small']['willing'])
                self.assertTrue(petar['large']['willing'])

if __name__=='__main__':unittest.main()
