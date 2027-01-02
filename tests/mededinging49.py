"""Herbereken concurrentie zonder de selectiefuncties van het meetprogramma."""
from pathlib import Path
import csv,gzip,json,unittest
ROOT=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
def data(n):
    with gzip.open(ROOT/'beslisdag'/f'{n}.json.gz','rt',encoding='utf8') as f:
        world=json.load(f)
    assert world['opener']==len({r['id'] for r in world['players']})==len(world['players'])
    return {r['id']:r for r in world['players'] if r['day'] is not None}

class Check(unittest.TestCase):
    def test_journal(self):
        for i in [35,37,48]:
            with (ROOT/f'mededinging-{i}.csv').open(encoding='utf-8-sig')as f:
                table={x['id']:x for x in csv.DictReader(f,delimiter=';')}
            players=data(i)
            self.assertEqual(set(players),set(table))
            for pid,r in players.items():
                with self.subTest(i=i,pid=pid):
                    old=table[pid]
                    self.assertEqual((r['day'],r['first'],r['club']),(int(old['besluit']),int(old['bod']),old['getekend_bij']))
                    for field,label in [('followers','andere_volgers'),('beforeOffer','eerder_dan_bod'),('beforeDecision','eerder_dan_besluit'),('revisited','opnieuw_beoordeeld'),('proposals','overige_bieders')]:
                        self.assertEqual(len(r[field]),int(old[label]),label)
    def test_last_round(self):
        for i in [35,37,48,68,121]:
            for r in data(i).values():
                actor,day=r['winner'],r['day']
                with self.subTest(i=i,pid=r['id']):
                    self.assertTrue(set(r['beforeOffer'])<=set(r['beforeDecision'])<=set(r['followers']))
                    self.assertTrue(set(r['revisited'])<=set(r['terms'])&set(r['followers']))
                    self.assertEqual(min([x['day']for x in r['trace']]+[day]),r['first'])
                    self.assertEqual({x['club']for x in r['trace']}-{actor},set(r['proposals']))
                    live,eligible,late=set(),set(),set()
                    for x in r['rounds']:
                        self.assertLessEqual(x['day'],day)
                        if x['winner'] is None:
                            self.assertFalse(any(b['valid'] for b in x['bids']))
                            continue
                        self.assertEqual((x['day'],x['winner']),(day,actor))
                        for b in x['bids']:
                            self.assertLessEqual(b['day'],day)
                            self.assertEqual(b['owner'],'free')
                            if b['club']==actor:
                                self.assertTrue(b['valid'])
                                continue
                            live.add(b['club'])
                            if b['valid']:
                                eligible.add(b['club'])
                                if b['day']==day:
                                    late.add(b['club'])
                    self.assertEqual(live,set(r['simultaneous']))
                    self.assertEqual(eligible,set(r['eligible']))
                    self.assertEqual(late,set(r['sameDay']))
    def test_new_round(self):
        r=data(121)['p102v9jj-0']
        self.assertEqual([(x['day'],x['winner'])for x in r['rounds']],[(1,None),(3,r['winner'])])
        self.assertEqual([x['valid']for x in r['rounds'][0]['bids']],[False])
        self.assertEqual(len(r['eligible']),1)
        self.assertEqual(sorted(b['day']for b in r['rounds'][-1]['bids'] if b['valid']),[2,3])
        self.assertNotIn(r['rounds'][0]['bids'][0]['club'],r['eligible'])

if __name__=='__main__':unittest.main()
