"""Controleer de archiefrekeningen los van de berekening van nieuwe voorstellen."""
from collections import Counter
import csv
from pathlib import Path
import unittest

BASE=Path(__file__).resolve().parents[1]/'docs'/'meting-3.0'/'markt'/'spelerspremies'


def read(name,kind=None):
    with (BASE/f'{name}.csv').open(encoding='utf-8')as f:
        return [r for r in csv.DictReader(f,delimiter=';')if not kind or r['indeling']==kind]


class Kontrole(unittest.TestCase):
    def total(self,rows,k):
        return sum(int(r[k])for r in rows)

    def test_origin(self):
        sources=read('bron')
        self.assertEqual(len(sources),13)
        self.assertTrue(all(len(r['werker'])==64 for r in sources))
        new=[r for r in sources if r['bron']=='nieuw']
        self.assertEqual(len({r['start']for r in new}),5)
        self.assertEqual(len({r['werker']for r in new}),1)
        self.assertEqual(self.total([r for r in sources if r['bron']=='121'],'regels'),8579)

    def test_old(self):
        for kind in ('jaar','klasse','rol'):
            rows=read('ondertekend',kind)
            for k,n in [('contracten',8579),('inzet',3265),('met_duelpremie',2065),('met_doelpremie',1170),
                        ('geboekt',44983000)]:
                self.assertEqual(self.total(rows,k),n)
            for r in rows:
                self.assertEqual(int(r['wed_uitbetaald'])+int(r['doel_uitbetaald']),int(r['geboekt']))
                for n,k in [('duel','met_duelpremie'),('doel','met_doelpremie')]:
                    self.assertLessEqual(int(r[n+'_duizend']),int(r[k]))

    def test_new(self):
        for kind in ('wereld','klasse','clubaanzien vanaf','passende rol'):
            rows=read('nieuwe-voorstellen',kind)
            for k,n in [('concepten',4373),('bereid',4163),('vraag_loon_lager',2757),
                        ('vraag_loon_gelijk',1616),('vraag_loon_hoger',0)]:
                self.assertEqual(self.total(rows,k),n)
        varied=read('nieuwe-voorstellen','zelfde spelers')
        self.assertEqual([int(r['groep'])for r in varied],[2,5,7])
        self.assertTrue(all(int(r['concepten'])==4373 for r in varied))
        self.assertEqual(len({r['bereid']for r in varied}),3)

    def test_quote(self):
        rows=read('voorbeelden')
        self.assertEqual(len(rows),10)
        pair=[r for r in rows if r['club']=='c26' and r['role']in ('2','7')]
        self.assertEqual(sorted(tuple(int(r[k])for k in ('ask','appearance','goal','weekly'))for r in pair),
                         [(140,53,91,140),(930,350,600,880)])

    def test_game(self):
        rows=read('per-wedstrijd')
        players={r['id']:r for r in read('veld')}
        games=Counter()
        self.assertEqual(len({(r['player'],r['id'])for r in rows}),len(rows))
        self.assertEqual(len({r['id']for r in rows}),15)
        for r in rows:
            p=players[r['player']]
            goals=int(r['goals'])*int(p['goal'])
            fee=int(p['appearance'])if float(r['minutes'])>=20 else 0
            self.assertEqual(int(r['appearance']),fee)
            self.assertEqual(int(r['goal']),goals)
            self.assertEqual(int(r['bonus']),fee+goals)
            games[r['player']]+=fee+goals
        for pid,r in players.items():
            self.assertEqual(games[pid],int(r['bonus']))
        self.assertEqual(sum(games.values()),108000)
        self.assertEqual(self.total(rows,'appearance'),80000)
        self.assertEqual(self.total(rows,'goal'),28000)
        bought={r['naam']for r in read('biedingen')}
        self.assertEqual(sum(int(r['bonus'])for r in players.values()if r['name']in bought),88000)

    def test_signing(self):
        rows=read('biedingen')
        self.assertEqual([int(r['dag']) for r in rows],[0,1,2,5,15,22])
        self.assertEqual(self.total(rows,'koopsom'),507000)
        self.assertEqual(sum(int(r['tekengeld'])for r in rows),32000)
        self.assertEqual([r['naam']for r in rows if float(r['herwaardering'])<0],['Florian Brandon'])
        self.assertTrue(all(float(r['beoordeling_oud'])>0 for r in rows))
        for i in [1,2]:
            self.assertEqual(self.total(rows[:i],'weekloon'),int(rows[i]['eerder_loon']))
            self.assertEqual(self.total(rows[:i],'koopsom')+self.total(rows[:i],'tekengeld'),int(rows[i]['eerdere_biedingen']))


if __name__=='__main__':
    unittest.main()
