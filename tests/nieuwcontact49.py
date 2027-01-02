"""Controleer de jaargangen, definitieve contracten en tegenproeven afzonderlijk."""
import json,unittest
from pathlib import Path
src=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/heroverweging'
records=json.loads((src/'spelers.json').read_text())
class New(unittest.TestCase):
    def test_choice(self):
        r=records['p19nxo09-3']
        options=[a for a in r['study'] if a[2]=='keuze']
        self.assertEqual([(a[1],a[4],a[11]) for a in options],[(16,'c108',False),(21,'c123',True),(21,'c108',False)])
        contract,=[a for a in r['contracts'] if a['handeling']=='Jeugdcontract']
        self.assertEqual(contract['club'],options[1][4])
        self.assertEqual(float(contract['loon_afspraak'].replace(',','.')),1000*options[1][6])
        self.assertGreater(options[1][9],1100)
        self.assertLess(max(options[i][9] for i in [0,2]),2)
        first,=[a for a in r['study'] if a[2]=='debuut']
        self.assertEqual(first[1:4],[27,'debuut','c123'])
        self.assertGreater(next(a for a in r['study'] if a[2]=='groei')[-3],1200)
        back,=[e for e in r['events']if e['event']=='negotiation'and e['club']=='c108']
        self.assertTrue(back['accepted'] and back['year']==4)
        self.assertFalse(any(e['event']=='transfer-proposal'and e['club']=='c108'for e in r['events']))
        finish,=[e for e in r['events']if e['event']=='pre-decision']
        self.assertEqual(finish['winner'],'extIRL')
        self.assertEqual(r['transactions'][-1]['naar'],finish['winner'])
    def test_second_enquiry(self):
        r=records['p239vpq-2']
        replies=[e for e in r['events']if e['event']=='negotiation'and e['club']=='c185']
        self.assertEqual([x['day']for x in replies],list(range(4,15)))
        self.assertEqual([x['rejection']for x in replies[:-1]],['budget']*10)
        self.assertTrue(replies[-1]['accepted'])
        self.assertEqual([q['naar'] for q in r['transactions']],['c211','c9','c9'])
        self.assertEqual([q['route'] for q in r['transactions']],['huur','huur','voorcontract'])
    def test_reach(self):
        rows=list(map(json.loads,(src/'bereik.jsonl').read_text().splitlines()))
        self.assertEqual(len({(q['id'],q['day'])for q in rows}),6)
        for q in rows:
            self.assertEqual(q['buyers'],271)
            self.assertGreater(q['observed']['minutes'],q['old']['minutes'])
            self.assertGreater(q['after'],q['prior'])
            self.assertEqual(q['after']-q['prior'],len(set(q['gained']))-len(set(q['lost'])))
            r=records[q['id']]
            self.assertEqual(r['name'],q['name'])
            self.assertAlmostEqual(q['observed']['minutes'],sum(a[-3]for a in r['study']if a[2]=='groei'and a[0]<=q['year']))
        castro=next(q for q in rows if q['name']=='Nacho Castro'and q['day']==164)
        self.assertEqual(castro['previousClub'],[False,True])
        self.assertIn('c125',castro['gained'])
        original=records[castro['id']]['contracts'][0]
        self.assertEqual(original['club'],'c98')
        self.assertEqual(original['naam_club'],'Dynamo Dresden')
if __name__=='__main__':unittest.main()
