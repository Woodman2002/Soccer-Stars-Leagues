"""Toets de twee buiten het spel bewaarde onderzoeken opnieuw."""
from collections import Counter
import csv
from pathlib import Path
import unittest

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/grensloop'


def table(n,name):
    with (root/str(n)/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


class Routes(unittest.TestCase):
    def test_origins(self):
        for n in (68,121):
            rows=table(n,'over-de-grens')
            unique=set()
            for r in rows:
                key=tuple(r[k] for k in ('jaar','dag','speler','vertrek','aankomst'))
                self.assertNotIn(key,unique)
                unique.add(key)
                old=r['vertrek'].startswith('ext')
                new=r['aankomst'].startswith('ext')
                self.assertTrue(old or new)
                self.assertNotEqual(r['vertrek'],r['aankomst'])
                route=('zonder vorige werkgever' if not r['vertrek'] else 'extern onderling' if old and new
                       else 'naar acht' if old else 'naar buiten')
                self.assertEqual(route,r['richting'])
                if r['route']=='overgang':
                    self.assertGreater(float(r['prijs of premie euro'].replace(',','.')),0)
            self.assertEqual(len(unique),901 if n==68 else 344)

    def test_openings(self):
        for n in (68,121):
            rows=table(n,'over-de-grens')
            paths=table(n,'vervolg')
            people={r['speler']:r for r in paths}
            self.assertEqual(len(paths),len(people))
            self.assertEqual(set(people),{r['speler'] for r in rows})
            for r in rows:
                y=int(r['jaar'])
                p=people[r['speler']]
                state=p['opening '+str(y+1)]
                self.assertEqual(r['volgende opening'],state)
                if r['route']=='huur':
                    self.assertIn(state,(r['vertrek'],'pensioen'))
                if r['route']=='voorcontract':
                    self.assertIn(r['moment'],('ingegaan','vervallen bij pensioen'))
                    self.assertEqual(state,r['aankomst'] if r['moment']=='ingegaan' else 'pensioen')
                if state=='pensioen':
                    self.assertTrue(all(v=='pensioen' for v in list(p.values())[y+1:]))

    def test_contract_start_is_not_another_free_transfer(self):
        for n in (68,121):
            rows=table(n,'over-de-grens')
            starts={(int(r['jaar'])+1,r['speler'],r['aankomst']) for r in rows
                    if r['route']=='voorcontract' and r['moment']=='ingegaan'}
            free={(int(r['jaar']),r['speler'],r['aankomst']) for r in rows if r['route']=='vrij'}
            self.assertFalse(free&starts)
            self.assertEqual((len(starts),len(free)),(423,189) if n==68 else (147,20))
            actual=Counter((r['richting'],r['route']) for r in rows if r['moment']!='vervallen bij pensioen')
            for k in ('overgang','huur','voorcontract','vrij'):
                for direction in ('naar buiten','naar acht'):
                    self.assertGreater(actual[direction,k],0)


if __name__=='__main__':unittest.main()
