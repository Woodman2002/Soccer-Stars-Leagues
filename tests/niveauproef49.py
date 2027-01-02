"""Controleer de gepubliceerde vergelijkingen zonder de gearchiveerde werelden."""
from collections import Counter
import csv
from pathlib import Path
import unittest

folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/niveauloon'

def read(name):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig')as f:return list(csv.DictReader(f,delimiter=';'))

class TestLevel(unittest.TestCase):
    def test_paired(self):
        rows=read('bronnen')
        self.assertEqual(len({t['hash']for t in rows}),6)
        for k in ('archive','before','after','round'):self.assertEqual(len({t[k]for t in rows}),1)
        self.assertNotEqual(rows[0]['before'],rows[0]['after'])
    def test_payroll(self):
        clubs=read('clubramingen')
        self.assertEqual(len({(r['jaar'],r['id'])for r in clubs}),305)
        for r in clubs:
            self.assertEqual(int(r['loon_na'])-int(r['loon_voor']),int(r['verschil']))
            self.assertEqual(int(r['slot_voor'])-int(r['slot_na']),int(r['verschil']))
            self.assertGreater((int(r['van'])-int(r['naar']))*int(r['verschil']),0)
            self.assertEqual(int(r['verschil'])%52,0)
        self.assertEqual(sum(int(r['slot_voor'])<0<=int(r['slot_na'])for r in clubs),17)
        self.assertEqual(sum(int(r['slot_na'])<0<=int(r['slot_voor'])for r in clubs),2)
    def test_contract(self):
        moves=read('bewegingen')
        self.assertEqual(sum(int(r['clubs'])for r in moves),1632)
        basis,trial=[sum(int(r['getekend_'+k])for r in moves)for k in ('voor','na')]
        self.assertEqual((basis,trial),(2875,2892))
        changed=Counter(r['keuze']for r in read('tekensessies'))
        self.assertEqual(changed,Counter(anders=13,weg=5,nieuw=22))
        self.assertEqual(trial-basis,changed['nieuw']-changed['weg'])
        for m in moves:
            self.assertEqual(int(m['getekend_voor'])+int(m['nieuw'])-int(m['weg']),int(m['getekend_na']))
    def test_older(self):
        old=read('uitvoering')
        self.assertEqual([sum(int(r[k])for r in old)for k in ('omhoog','omlaag','omhoog_loon','omlaag_loon','gewijzigd')],[950,993,27927276,-36045776,35])

if __name__=='__main__':unittest.main()
