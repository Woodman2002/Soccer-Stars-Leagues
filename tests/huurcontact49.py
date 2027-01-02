"""Herbereken de huurgesprekken zonder de AI-waardering zelf als bewijs te gebruiken."""
from pathlib import Path
import json
import unittest

folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/huurcontact'

def pair(kind):
    return [[json.loads(s) for s in (folder/(x+'-'+kind+'.jsonl')).read_text().splitlines()]
            for x in ('oorspronkelijk','nieuwe-volgorde')]

def tally(rows,field):
    calls=[x for r in rows for x in r['calls']]
    return len(calls),len({x[field] for x in calls}),sum(x[-1] for x in calls)

class Check(unittest.TestCase):
    def test_control(self):
        for runs,stats in zip(pair('zoekronde'),(
            [(12,10,4),(18,17,7),(2,2,1)],[(12,12,9),(18,18,15),(2,2,0)])):
            self.assertEqual(len(runs),13)
            for club,expected in zip(('Vitesse','Willem II','FC Volendam'),stats):
                clubrows=[r for r in runs if r['club']==club]
                self.assertEqual(tally(clubrows,0),expected)
                self.assertFalse(any(r['decision'] for r in clubrows))
                self.assertEqual([r['day'] for r in clubrows],[17] if club=='FC Volendam' else list(range(6)))

    def test_calendar(self):
        earlier,new=pair('kalender')
        self.assertEqual(len(earlier),102)
        self.assertEqual(len(new),102)
        self.assertEqual(earlier[0]['source'],new[0]['source'])
        self.assertNotEqual(earlier[0]['build'],new[0]['build'])
        self.assertNotEqual(earlier[-1]['end'],new[-1]['end'])
        for a,b in zip(earlier[1:-1],new[1:-1]):
            self.assertEqual({k:v for k,v in a.items() if k!='calls'},{k:v for k,v in b.items() if k!='calls'})
        for club,calls,a,b,n,pending,ban in (
            ('Vitesse',16,2,8,4,True,8),('Heist',0,0,0,1,True,0),('FC Volendam',0,0,0,6,False,0),
            ('Willem II',57,17,17,5,False,None),('Boavista',16,1,10,6,False,8)):
            for run,positive,number in [(earlier,a,49),(new,b,40)]:
                rows=[r for r in run[1:-1] if r['name']==club]
                self.assertEqual([r['day'] for r in rows],list(range(20)))
                self.assertTrue(rows[-1]['closed'])
                self.assertEqual([rows[-1]['count'],rows[-1]['pending']],[n,pending])
                self.assertEqual(next((r['day'] for r in rows if r['ban']),None),ban)
                self.assertEqual(tally(rows,2)[::2],(calls,positive))
                self.assertFalse(rows[-1]['trades'])
                if club=='Willem II':
                    self.assertEqual(len({(x[2],x[3]) for r in rows for x in r['calls']}),number)

if __name__=='__main__':unittest.main()
