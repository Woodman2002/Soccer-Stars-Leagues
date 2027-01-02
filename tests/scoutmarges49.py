"""Reken de drie ontwikkelmetingen van scouting afzonderlijk na."""
from pathlib import Path
import json
import unittest

DATA=Path(__file__).resolve().parents[1]/'docs/meting-3.0/scouting'
vorig,tussen,actueel=[json.loads((DATA/(name+'.json')).read_text()) for name in ('voor','tussen','na')]

class Scoutmarges(unittest.TestCase):
    def test_population(self):
        for run in (vorig,tussen,actueel):
            self.assertRegex(run['worker'],'^[0-9a-f]{64}$')
            self.assertEqual([(x['seed'],x['n']) for x in run['cohorts']],[(23901,2388),(23903,2371),(123,2395)])
            for group in run['cohorts']:
                self.assertEqual([x['n'] for x in group['byKnowledge']],[0,40,70,85,92,97])
                for row in group['byKnowledge']:
                    self.assertEqual(sum(row[k] for k in ('below','above','center')),group['n'])
                    self.assertLessEqual(row['outsideLow'],row['below'])
                    self.assertLessEqual(row['outsideHigh'],row['above'])
                    self.assertGreaterEqual(row['absError'],group['n']-row['predicted'])
                for sample in group['live']:
                    ratings=sample['ranges']
                    estimate=sum(ratings[k][2] for k in ('power','aim','mass','stamina'))
                    self.assertEqual((estimate+2)//4,ratings['rating'][2])
    def test_bounds_not_rating(self):
        for a,b in zip(tussen['cohorts'],actueel['cohorts']):
            old,new=a['byKnowledge'],b['byKnowledge']
            self.assertEqual([(x['predicted'],x['absError']) for x in old],[(x['predicted'],x['absError']) for x in new])
            self.assertGreater(old[-1]['outsideHigh'],0)
            self.assertEqual(old[-1]['outsideLow'],0)
            self.assertEqual(new[-1]['outsideHigh']+new[-1]['outsideLow'],0)
            self.assertEqual([x['absError'] for x in new],sorted({x['absError'] for x in new},reverse=True))
            for info,ranges in b['sameLevel'].items():
                self.assertGreater(len(ranges),1,info)
                lows,highs=zip(*(map(int,x.split('–')) for x in ranges))
                self.assertTrue(any(l+h<134 for l,h in zip(lows,highs)))
                self.assertTrue(any(l+h>134 for l,h in zip(lows,highs)))
    def test_example(self):
        a,b=vorig['cohorts'][0],actueel['cohorts'][0]
        self.assertEqual([x['ranges']['rating'][:2] for x in a['live']],[[62,72],[66,68]])
        self.assertEqual([x['ranges']['rating'][:2] for x in b['live']],[[63,70],[66,68]])
        self.assertEqual({(x['id'],x['name'],x['real']) for x in a['live']+b['live']},{('p5bjffl-0','Rafael Nascimento',67)})
        self.assertEqual(b['sameInterval']['92'],{'65':1,'66':17,'67':15,'68':13})
    def test_totals(self):
        def total(run,i,key):
            return sum(x['byKnowledge'][i][key] for x in run['cohorts'])
        for i,correct,now,err,low,high in [(1,1467,1147,1.89,328,307),(2,2374,1736,1.19,211,194),(4,4958,2615,.71,109,102),(5,4958,3112,.56,0,0)]:
            self.assertEqual(total(vorig,i,'predicted'),correct)
            self.assertEqual(total(actueel,i,'predicted'),now)
            self.assertEqual(round(total(actueel,i,'absError')/7154,2),err)
            self.assertEqual(total(actueel,i,'outsideLow'),low)
            self.assertEqual(total(actueel,i,'outsideHigh'),high)

if __name__=='__main__':
    unittest.main()
