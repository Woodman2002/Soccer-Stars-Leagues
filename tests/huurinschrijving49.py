"""Cross-check the published four routes without a worker or world archive."""
from pathlib import Path
import json
import unittest

folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/huurinschrijving'
runs={tag:json.loads((folder/f'dag17-{tag}.json').read_text()) for tag in ('basis','Barnes','Lloyd','na')}
base=runs['basis']

def euro(n):
    amount=round(n*1000)
    assert abs(n*1000-amount)<1e-6
    return amount

class Registration(unittest.TestCase):
    def test_same_morning(self):
        for tag,data in runs.items():
            ident=data['input']
            self.assertEqual((ident['year'],ident['day']),(6,17))
            self.assertEqual(ident['hash'],'5f9d7b1bfe240a704dba751b18e96c812e3bb8c991ef562d8e351b693a884264')
            self.assertEqual(ident['source'],base['input']['source'])
            self.assertEqual(ident['test']==base['input']['test'],tag!='na')
            for key in ('before','choice'):
                self.assertEqual(data[key],base[key])
            owner=data['before'][0]
            self.assertEqual((owner['club'],owner['size'],owner['gap'],euro(owner['cash'])),('Sheffield United',4,1,8558))
        for key in ('after','moved','absent','touched'):
            self.assertEqual(runs['na'][key],runs['Barnes'][key])

    def test_routing(self):
        choices={a['name']:a for a in base['choice']}
        self.assertEqual(len(choices),3)
        self.assertEqual([x['minutes'] for x in choices.values()],[0,0,0])
        legal={x['name'] for x in choices.values() if x['terms']['rights']&1 and not x['eligible']}
        self.assertEqual(legal,{'Tino Lloyd','Harvey Barnes'})
        for tag,player in [('basis',None),('Barnes','Harvey Barnes'),('Lloyd','Tino Lloyd'),('na','Harvey Barnes')]:
            data=runs[tag]
            self.assertEqual(set(data['absent']),{'FC Volendam','Willem II','Boavista'}|({'Sheffield United'} if not player else set()))
            self.assertEqual(data['after'][0]['active'],bool(player))
            self.assertEqual([x['name'] for x in data['moved']],[player] if player else [])
            self.assertEqual(set(data['touched']),{'c58',choices[player]['from']} if player else set())
            if not player:
                continue
            row=data['moved'][0]['result']
            self.assertEqual(row[:6],[6,17,'Terug na huur','c58',0,choices[player]['from']])
            self.assertEqual(row[6][4:5],['recall'])
            self.assertEqual(row[6][-2:],[0,0])

    def test_dual_payroll(self):
        for data in runs.values():
            before,after=data['before'],data['after']
            self.assertEqual(len(after),4)
            self.assertEqual([x['cash'] for x in before],[x['cash'] for x in after])
            self.assertTrue(all(x['active'] for x in after[1:]))
            expected={}
            for moved in data['moved']:
                c=next(x for x in data['choice'] if x['name']==moved['name'])
                self.assertEqual(c['weeks'],47)
                charge=euro(c['weekly']*c['share']*c['weeks'])
                self.assertEqual(euro(c['extra']),charge)
                expected={c['club']:-charge,'Sheffield United':charge}
            for start,end in zip(before,after,strict=True):
                self.assertEqual(start['club'],end['club'])
                self.assertEqual(euro(end['annual'])-euro(start['annual']),expected.get(start['club'],0))

    def test_next_pay_and_forecast(self):
        for key,amounts in {'basis':(0,11034,-2476,-673118),'Barnes':(11883,12351,8090,-161212),
                           'Lloyd':(11883,14924,5517,-282143),'na':(11883,12351,8090,-161212)}.items():
            owner=runs[key]['after'][0]
            self.assertEqual(owner['nextDay'],20)
            self.assertEqual(euro(owner['claims']),0)
            self.assertEqual(euro(owner['cash'])+euro(owner['receipts'])-euro(owner['bills']),euro(owner['secured']))
            self.assertEqual(tuple(euro(owner[k]) for k in ('receipts','bills','secured','bankEnd')),amounts)
        self.assertEqual(euro(runs['Barnes']['after'][0]['bankEnd'])-euro(runs['Lloyd']['after'][0]['bankEnd']),120931)

if __name__=='__main__':
    unittest.main()
