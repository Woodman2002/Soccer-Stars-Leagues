"""Controleer de bronkopie, de loonverdeling, inschrijvingen en verschillen op dag 27."""
from pathlib import Path
import json
import sys
import unittest

filename=Path(sys.argv.pop(1)) if len(sys.argv)>1 and sys.argv[1].endswith('.json') else Path('docs/meting-3.0/duur327/reactie/keuzedag.json')
proof=json.loads(filename.read_text())
def rows(s):
    return {t['id']:t for t in s['clubs']}


class Keuze(unittest.TestCase):
    def test_bron(self):
        self.assertEqual(proof['initial'],proof['houden']['states'][0])
        base=rows(proof['initial'])
        self.assertEqual(len(base),16)
        for k in ['houden','verhuren']:
            route=proof[k]
            self.assertEqual([x['day'] for x in route['states']],[0,17,18,27])
            self.assertEqual(route['weekly'],850)
            self.assertEqual(route['matches'],16)
            for x in route['states']:
                self.assertEqual(set(rows(x)),set(base))
                for t in x['clubs']:
                    self.assertEqual(t['eligible'],len(t['bench'])+5)
                    self.assertEqual(len(t['assigned']),t['own']+t['borrowed'])
                    if x['day']>=18 and t['id'] in ['c218','c221']:
                        self.assertTrue(t['registered'] and t['league']==14)
        now=rows(proof['verhuren']['states'][0])
        for k in base.keys()-{'c218','c221'}:
            self.assertEqual(now[k],base[k])
        self.assertEqual(base['c221']['cash']-now['c221']['cash'],proof['verhuren']['deposit'])
        self.assertEqual(now['c218']['cash'],base['c218']['cash'])
        self.assertEqual(set(base['c218']['assigned'])-set(now['c218']['assigned']),{'pwmeeum-8'})
        self.assertEqual(set(now['c221']['assigned'])-set(base['c221']['assigned']),{'pwmeeum-8'})

    def test_loon_en_bank(self):
        dates=[round(172*i/52) for i in range(1,53)]
        for a,b in zip(proof['houden']['states'],proof['verhuren']['states'],strict=True):
            left=rows(a)['c218']
            right=rows(b)['c218']
            weeks=sum(day<a['day'] for day in dates)
            # payEuro45 rekent met het cumulatieve loon ten laste van Beveren.
            # Halve euro's ronden op de factuur naar boven af.
            in_dienst=weeks*850
            eigen_deel=(in_dienst*25+50)//100
            self.assertEqual(right['cash']-left['cash'],in_dienst-eigen_deel)
            self.assertEqual(left['bench'][:2],right['bench'][:2])
            self.assertEqual(left['five'],right['five'])
        other=lambda k: rows(proof[k]['states'][-1])
        a,b=other('houden'),other('verhuren')
        self.assertEqual(sum(a[k]!=b[k] for k in a.keys()-{'c218','c221'}),10)
        self.assertEqual(b['c221']['cash']-a['c221']['cash'],110413)


if __name__=='__main__':
    unittest.main()
