"""Controleer de ingevoerde afspraken en alle uitkomsten uit de onafhankelijke kopieën."""
from pathlib import Path
import unittest,json
path=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/loonantwoord.jsonl'
person,*rows=map(json.loads,path.read_text().splitlines())
cases={(x['key'],x['manager'],x['answer']):x for x in rows if x['type']=='bieding'}
def bid(key,manager=False,answer=False):
    return cases[key,manager,answer]
class Trial(unittest.TestCase):
    def test_terms(self):
        self.assertEqual(len(cases),20)
        self.assertEqual(person['rating'],91)
        a,b=bid('basis')['plans']
        self.assertTrue(a['share']>.99 and b['share']<.35 and a['quality']<b['quality'])
        changed={'basis':set(),'belangstelling':set(),'laagLoon':{(0,'offer')},'tegenbod':{(0,'offer')},
         'meerLoon':{(0,'offer')},'minderKas':{(0,'cash')},'royaleKas':{(0,'cash')},
         'hogereBelofte':{(1,'role')},'minderBijPSG':{(1,'offer')},'meerBijPSG':{(1,'offer')},
         'korter':{(0,'years')},'anderTekengeld':{(0,'bonus')}}
        for case in cases.values():
            with self.subTest(case=case['key']):
                change={(i,f) for i,x in enumerate(case['plans']) for f in ('id','cash','offer','years','role','bonus')if x[f]!=(a,b)[i][f]}
                self.assertEqual(change,changed[case['key']])
                self.assertEqual(case['due'],3 if case['key']=='belangstelling' else 2)
                winner,=[x for x in case['plans'] if x['id']==case['winner']]
                self.assertTrue(winner['wants'] and winner['sustainable'] and winner['permitted'])
                for plan in case['plans']:
                    self.assertEqual(plan['debit'],plan['bonus'] if plan is winner else 0)
    def test_reply(self):
        for key in ['laagLoon','tegenbod','meerBijPSG']:
            accepted=bid(key,True,True)
            auto=bid(key)
            self.assertEqual((auto['winner'],auto['salary']),(accepted['winner'],accepted['salary']))
            self.assertEqual(bid(key,True)['winner'],'c170')
            self.assertEqual(accepted['reply']['expires'],accepted['due'])
        for key in ['laagLoon','tegenbod']:
            self.assertEqual(bid(key)['salary'],bid(key,True)['reply']['ask'])
        self.assertFalse(bid('minderKas')['plans'][0]['permitted'])
        self.assertFalse(bid('meerLoon')['plans'][0]['sustainable'])
        self.assertTrue(bid('basis')['winner']==bid('belangstelling')['winner']=='c131')
    def test_year(self):
        clubs={(r['club'],r['year']):r for r in rows if r['type']=='groei'}
        self.assertEqual(len(clubs),12)
        for club in ['Burnley','Beveren','RKC Waalwijk','Bristol City']:
            a,b=(clubs[club,y] for y in [1,4])
            self.assertEqual(a['build'],b['build'])
            self.assertGreater(b['quality'],a['quality'])
            self.assertFalse(a['quote']['wants'])
            self.assertEqual(b['quote']['wants'],club=='Burnley')
            self.assertEqual(a['quote']['years'],b['quote']['years'])
if __name__=='__main__':unittest.main()
