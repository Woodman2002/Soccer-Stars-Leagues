"""Controleer de bronduels, de bewaarde beslissingen en de uitsplitsing per club."""
from collections import Counter
from fractions import Fraction
from itertools import groupby
from pathlib import Path
import gzip
import json
import unittest

BASE=Path(__file__).resolve().parents[1]/'docs/meting-3.0'


def read(name,trace=False):
    if trace:
        with gzip.open(BASE/'veld'/f'{name}zetten.jsonl.gz','rt') as f:return list(map(json.loads,f))
    return list(map(json.loads,(BASE/f'{name}.jsonl').read_text().splitlines()))


def blocks(name):
    version,*rows=read(name)
    assert len(rows)==3*version['amount']
    assert version['mode']==('gekoppeld' if name=='spiegel' else name)
    for seed,part in groupby(rows,lambda r:r['seed']):
        group=list(part)
        assert len(group)==3 and len(set(x['control'] for x in group))==1
        assert all(len(x['results'])==4 for x in group)
        for i,trio in enumerate(zip(*(x['results'] for x in group))):
            for case,r in zip(version['cases'],trio):
                assert r['side']==i//2 and r['first']==(i//2)^(i%2)
                assert r['initial']==[[v]*5 for v in case[3]]
                assert r['score']==[r['rows'][s]['goal']+r['rows'][1-s]['own'] for s in (0,1)]
                if name=='trainer':assert r['trainer']==case[4]
            if name!='spiegel':
                assert all(len({r[k] for r in trio})==1 for k in ['board49','opening'])
            if name=='trainer':assert len({r['teams'] for r in trio})==1
            else:assert len({tuple(r['trainer']) for r in trio})==1
            yield (seed,i),trio


def details(name):
    header,*logs=read(name,True)
    fields=header['columns']
    assert header['mode']==name
    assert header['version']==read('vast' if name=='speler' else 'trainer')[0]
    assert header['groups']==[list(key) for key,_ in groupby(logs,lambda g:(g['seed'],g['index']))]
    assert len(set(fields))==len(fields)
    for game in logs:
        assert all(len(x)==len(fields) for x in game['turns'])
        turns=[dict(zip(fields,x)) for x in game['turns']]
        assert len({x['count'] for x in turns})==len(turns)
        assert all(a['count']<b['count'] and a['elapsed']<b['elapsed'] for a,b in zip(turns,turns[1:]))
        stats=[]
        for s in range(2):
            played=[t for t in turns if t['club']==s]
            totals={k:sum(t[k] for t in played) for k in ('attack','on','goal','bank','counter','miss')}
            totals.update(own=sum(t['against'] for t in played),shots=len(played),waste=game['skipped'][s])
            stats.append(totals)
        assert game['score']==[stats[s]['goal']+stats[1-s]['own'] for s in (0,1)]
        yield game,stats,turns


def split(x,y):
    # Exact symmetric identity. The rate is a ratio of aggregates. A deflection
    # can count as a goal in the acting team's turn even without a shot on target.
    a,b=x['attack'],y['attack']
    r,s=Fraction(x['goal'],a),Fraction(y['goal'],b)
    count=(b-a)*(r+s)/2
    rate=(s-r)*(b+a)/2
    assert count+rate==y['goal']-x['goal']
    return count,rate


class Checks(unittest.TestCase):
    def test_saldo(self):
        games=dict(blocks('trainer'))
        self.assertEqual(len(games),64)
        counts=[sum((Counter(t[j]['rows'][s]) for t in games.values()),Counter()) for j in (0,2) for s in (0,1)]
        a,b,c,d=counts
        one,two=split(a,c),split(b,d)
        extra=(d['own']-c['own'])-(b['own']-a['own'])
        changes=[one[0]-two[0],one[1]-two[1],extra]
        self.assertEqual(sum(changes),180)
        print('Aanvallen, verhouding en doelpunten voor de tegenpartij',*[round(float(x),3) for x in changes])
        gap=lambda r:r['score'][0]-r['score'][1]
        delta=[gap(c)-gap(a) for a,_,c in games.values()]
        self.assertEqual(sum(delta),sum(changes))
        self.assertEqual([sum(x>0 for x in delta),delta.count(0),sum(x<0 for x in delta)],[47,5,12])
        self.assertEqual((min(delta),max(delta)),(-5,12))

    def test_spelers(self):
        fixed,free=map(lambda name:dict(blocks(name)),('vast','spiegel'))
        self.assertEqual(len(fixed),320)
        self.assertEqual([x['control'] for x in read('vast')[1:]],[x['control'] for x in read('spiegel')[1:]])
        for data,expected in [(fixed,[199,-208,-22]),(free,[153,-222,20])]:
            self.assertEqual([sum(g[n]['score'][0]-g[n]['score'][1] for g in data.values()) for n in range(3)],expected)
        self.assertEqual(fixed.keys(),free.keys())
        for key in fixed:
            for a,b in zip(fixed[key],free[key]):
                self.assertEqual((a['teams'],a['trainer']),(b['teams'],b['trainer']))
        self.assertEqual(sum(len({x['opening'] for x in t})>1 for t in free.values()),320)

    def test_herhaling(self):
        for name,base,counts in [('trainer','trainer',5),('speler','vast',3),('vijftal',None,2)]:
            historical=dict(blocks(base)) if base else {}
            data=list(details(name))
            groups=Counter()
            totals={'trainer':[[18,29],[17,21],[34,13],[15,16],[22,18]],
                    'speler':[[24,15],[21,20],[19,19]],'vijftal':[[4,6],[9,6]]}[name]
            self.assertEqual(sum(len(t) for _,_,t in data),{'trainer':1352,'speler':804,'vijftal':329}[name])
            for game,stats,turns in data:
                key=game['seed'],game['index']
                n=groups[key]
                groups[key]+=1
                if name=='vijftal':
                    self.assertEqual(game['rosterSeed'],23901+n)
                    self.assertEqual(game['managers'],[61,50])
                elif n<3:
                    old=historical[key][n]
                    for lhs,rhs in [('score','score'),('managers','trainer'),('motion','motion'),('people','teams'),('board','board49'),('plan','opening')]:
                        self.assertEqual(game[lhs],old[rhs])
                    self.assertEqual(stats,[{k:v for k,v in r.items() if k!='ms'} for r in old['rows']])
                else:self.assertEqual(game['managers'],[15 if n==3 else 85,50])
            self.assertEqual(len(groups),4 if name=='vijftal' else 7)
            self.assertEqual(set(groups.values()),{counts})
            print(name,len(data),'duels',sum(len(t) for _,_,t in data),'acties')
            for n in range(counts):
                subset=data[n::counts]
                score=[sum(g['score'][side] for g,_,_ in subset) for side in (0,1)]
                self.assertEqual(score,totals[n])
                print(' ',n,score,
                      [sum(row[0][k] for _,row,_ in subset) for k in ('shots','attack','on','miss')])
            for i in range(0,len(data),counts):
                group=data[i:i+counts]
                self.assertEqual(len({(g['plan'],g['board']) for g,_,_ in group}),1)
                if name=='trainer':
                    self.assertEqual(len({g['people'] for g,_,_ in group}),1)
                    self.assertEqual(len({(t[0]['sight'],t[0]['limit']) for _,_,t in group}),1)


if __name__=='__main__':unittest.main()
