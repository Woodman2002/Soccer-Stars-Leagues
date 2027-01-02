"""Herbereken de drie metingen uit alle afzonderlijke biedmomenten."""
from pathlib import Path
import json
import unittest

folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/scouting/zonder'

class ZonderRapport(unittest.TestCase):
    def test_biedingen(self):
        for origin,expected in [('oud',(118,114,80,96,29,2)),('nieuw',(140,131,95,90,37,1)),('herstart',(120,117,93,102,47,0))]:
            with self.subTest(origin=origin):
                d=json.loads((folder/(origin+'.json')).read_text())
                s,rows=d['summary'],d['calls']
                self.assertEqual(d['signature'],d['controle'])
                self.assertEqual((s['seed'],s['day']),(23901,2))
                self.assertEqual(s['build'],'eec8636e51c1d053b60ae37fafc57e7b21a58558ac3c54544a41edf673a92bee')
                self.assertEqual(len(set((x['buyer'],x['id']) for x in rows)),len(rows))
                plain=[x for x in rows if not (x['prior'] or x['known'] or x['sent'])]
                for x in rows:
                    self.assertIn(x['via'],('hold28','submit42'))
                    if x['arrived']:
                        self.assertTrue(x['transfer'])
                        self.assertGreaterEqual(x['transfer'][0],x['day'])
                self.assertEqual((len(rows),len(plain),sum(x['estimated']!=x['actual'] for x in plain),
                                  sum(x['paid']==0 for x in plain),
                                  sum(x['arrived'] and not x['loan'] for x in plain),
                                  sum(x['loan'] for x in plain)),expected)
                self.assertEqual(s['withoutReport']['bids'],len(plain))
                if origin=='herstart':
                    absent=[x for x in plain if x['kind']=='ontbreekt']
                    self.assertEqual(len(s['clubs']),6)
                    self.assertEqual({x['club'] for x in absent},{'FC Volendam','Willem II','Boavista'})
                    self.assertEqual([x['paid'] for x in absent if x['paid']],[442])
                    self.assertEqual(len(absent),6)
                    self.assertEqual(sum(x['estimated']!=x['actual'] for x in absent),4)
                    self.assertEqual({x['name']:x['transfer'] for x in absent if x['arrived']},
                                     {'Geovany Silva':[1,'Transfer',15],'Ricardo Sousa':[1,'Transfervrij',0]})
                    later=[x for x in plain if x['transfer'] and not x['arrived']]
                    self.assertEqual(len(later),1)
                    self.assertEqual(later[0]['name'],'Renato Keller')
                    loan,sign=later[0]['trace']['actions']
                    self.assertEqual((loan['type'],loan['day'],loan['from'],loan['to']),
                                     ('Huur',2,sign['to'],later[0]['trace']['employer']))
                    self.assertEqual((sign['to'],sign['type'],sign['day']),(later[0]['buyer'],'Transfervrij',0))

if __name__=='__main__':
    unittest.main()
