"""Controleer de gepubliceerde gegevens van de eerste versterking zonder lokale spelarchieven."""
import csv
import gzip
import hashlib
import json
from pathlib import Path
import unittest

DOC = Path(__file__).resolve().parents[1] / 'docs/meting-3.0'
BASE = DOC / 'duur327/reactie'
BUILD = 'f3a7e5e333368b78a9cac3d8650b3a750f99d7530821f949a4d63652361eb004'


def read(path):
    if path.suffix=='.gz':
        return gzip.decompress(path.read_bytes()).decode('utf-8')
    return path.read_text(encoding='utf-8')


def lines(path):
    return [json.loads(row) for row in read(path).splitlines()]


class Instap(unittest.TestCase):
    def test_vervangers_en_alle_starters(self):
        def records(name):
            result=lines(BASE/name)
            hashes={r.pop('build') for r in result if 'build' in r}
            # The two original decision files record individual branches
            # without a header. Compare every field in those files as is.
            if name.endswith(('-besluit.jsonl','-direct.jsonl','-rang.jsonl')):
                self.assertEqual(hashes,set())
                return result
            self.assertEqual(len(hashes),1,name)
            if name.startswith('instap337-'):
                self.assertEqual(next(iter(hashes))[:8],'f9bec27d' if 'vervanger' in name else 'c94c9ab7')
            return result
        for old,new in [('markt.jsonl.gz','markt.jsonl.gz'),('voorwaarden.json','voorwaarden.json'),
                        ('besluit.jsonl','direct.jsonl'),('rang.jsonl','rang.jsonl')]:
            self.assertEqual(records('instap333-'+old),records('instap337-'+new))
        left=records('instap333-tekort.jsonl')
        right=records('instap337-tekort.jsonl')
        self.assertEqual(right,records('instap337-vervanger.jsonl'))
        (a,b),=[pair for pair in zip(left,right,strict=True) if pair[0]!=pair[1]]
        self.assertEqual((b['club'],b['year']),('Fortuna Sittard',8))
        self.assertEqual([x['allThree'] for x in b['eligible']['trials']],[870,883,886])
        self.assertEqual([x['budget'] for x in b['eligible']['trials']],[11,11,11])
        for group in ('eligible','advertised'):
            for old,new in zip(a[group]['trials'],b[group]['trials'],strict=True):
                for key in ('allThree','lender','gained'):
                    old.pop(key)
                    new.pop(key)
        self.assertEqual(left,right)

    def test_vrije_markt(self):
        old=lines(DOC/'markt/toegang/biedingen.jsonl.gz')
        new=lines(BASE/'instap333-markt.jsonl.gz')
        self.assertEqual(len(new),272)
        self.assertEqual(len({t['id'] for t in new}),272)
        self.assertEqual({row.pop('build') for row in new},{BUILD})
        for row in old:
            self.assertTrue(row.pop('build').startswith('40ecdd63'))
        self.assertEqual(new,old)
        self.assertEqual(sum(r['placed'] for r in new),240)
        self.assertTrue(all(r['modest']['playerOpen'] and (r['cash']>=0)==r['placed'] for r in new))
        self.assertEqual(sum(not r['costly']['playerOpen'] for r in new),236)
        self.assertEqual(sum(bool(r['costly'].get('permit')) for r in new),32)
        checked=json.loads(read(BASE/'instap333-voorwaarden.json'))
        self.assertEqual(checked['build'],BUILD)
        self.assertEqual(sum(x['tested'] for x in checked['variants'].values()),1360)
        self.assertEqual(checked['totals']['sameControl'],544)
        self.assertEqual(checked['totals']['sameBeginner'],544)

    def test_tekorten(self):
        data=lines(BASE/'instap333-tekort.jsonl')
        snapshots=[x for x in data if 'partners' in x]
        self.assertEqual([x['year'] for x in snapshots],list(range(1,11)))
        self.assertEqual(sum(x['clubs'] for x in snapshots),2720)
        states=json.loads(read(BASE/'instap333-partners.json.gz'))
        self.assertEqual([hashlib.sha256(x.encode()).hexdigest() for x in states],[x['partners'] for x in snapshots])
        rows=[x for x in data if 'id' in x]
        self.assertEqual(len(rows),28)
        self.assertEqual(sum(r['banned'] for r in rows),26)
        old=csv.DictReader(read(DOC/'duur257/huurinstap/clubs.csv').splitlines())
        self.assertEqual([(r['year'],r['id'],r['ready'],r['banned']) for r in rows],
                         [(int(r['jaar']),r['club'],int(r['inzetbaar']),bool(int(r['verbod']))) for r in old])
        for r in rows:
            if r['banned']:
                self.assertNotIn('tip',r)
                continue
            pool=r['eligible']
            self.assertEqual(pool['n'],r['probe']['tested'])
            for g in pool['trials']:
                self.assertEqual(g['budget'],11 if r['id']=='c11' else 0)
                self.assertEqual(g['budgetGained']+g['budgetLost'],0)
                if r['id']=='c19':
                    self.assertEqual(pool['noMinutes'],pool['n'])
                    self.assertEqual(g['better']+g['lender'],0)

    def test_besluit(self):
        direct=lines(BASE/'instap333-besluit.jsonl')
        day=lines(BASE/'instap333-rang.jsonl')
        self.assertEqual(len(direct),12)
        for row in day:
            rank=row.pop('ranking')[0]
            self.assertGreater(rank['total'],rank['reach'])
            self.assertEqual(rank['place'],43 if rank['buyer']=='c11' else 0)
        self.assertEqual(day,[x for x in direct if x['branch']=='day'])
        self.assertEqual([x['goal'] for x in direct if x['signed']],[72,72,0,83])
        for x in direct:
            self.assertEqual(x['signed'],x['entered'])
            if x['signed']:
                self.assertEqual(x['cost'],[0,0])
                self.assertEqual(x['player'],'Vincent Bissouma')
            if x['branch']=='partner':
                self.assertEqual(x['tip'],x['player'])


if __name__=='__main__':
    unittest.main()
