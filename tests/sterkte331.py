"""Herleid de twee oude jaargangen met een onafhankelijke bron en test de definities."""
import csv
from pathlib import Path
import sys
import unittest

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
import sterkte331 as s


def rows(p):
    with p.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


class Sterkte(unittest.TestCase):
    def test_onvolledig(self):
        team=dict(roster=[dict(id=str(n),age=24,rating=74) for n in range(4)],quality=None)
        world=dict(clubs={'a':team},freeRegistration42=[],free=[],external42=[],academy42=[])
        self.assertEqual(len(s.registers(world)),4)
        team['quality']=74
        with self.assertRaises(AssertionError):
            s.registers(world)
        team['roster'].append(dict(id='4',age=24,rating=74))
        self.assertEqual(len(s.registers(world)),5)
        team['roster'].append(dict(id='4',age=24,rating=74))
        with self.assertRaises(AssertionError):
            s.registers(world)

    def test_gelijke_grens(self):
        teams={k:dict(quality=q) for k,q in [('b',92),('a',92),('c',93),('d',None)]}
        self.assertEqual(s.top(teams,2),({'c':93,'a':92},True))
        self.assertEqual(s.top(teams,3),({'c':93,'a':92,'b':92},False))

    def test_oude_balans(self):
        data=root/'docs/meting-3.0'
        reference=rows(data/'duur257/topgeneraties/balans.csv')
        for n in ('121','257'):
            results=data/'duur327/sterkte'/n
            ages=rows(results/'generaties.csv')
            people=rows(results/'topspelers.csv')
            self.assertTrue(all(p['naam'] for p in people))
            self.assertEqual(len(people),len({p['id'] for p in people}))
            for bound in ('90','95'):
                ref,=[r for r in reference if (r['proef'],r['groep'],r['grens'])==(n,'wereld',bound)]
                a=[r for r in ages if r['grens']==bound]
                self.assertEqual(len(a),11)
                self.assertEqual(a[0]['wereld'],ref['start'])
                for r in a:
                    for fields in (['club','vrij','extern'],['behouden','gestegen_startprofs','nieuw']):
                        self.assertEqual(sum(int(r[k]) for k in fields),int(r['wereld']))
                for new,old in [('wereld','einde'),('behouden','behoud'),('gestegen_startprofs','gestegen'),('nieuw','nieuwe_prof')]:
                    self.assertEqual(a[-1][new],ref[old])
                self.assertEqual(sum(int(x['laatste_rating'])>=int(bound) and x['nog_top']=='1' for x in people),int(ref['einde']))

    def test_wisseling(self):
        for n in ('121','257'):
            folder=root/'docs/meting-3.0/duur327/sterkte'/n
            table=rows(folder/'clubontwikkeling.csv')
            self.assertEqual(len(table),2720)
            for y in range(1,11):
                ids={t['id'] for t in table if int(t['jaar'])==y}
                self.assertEqual(len(ids),272)
            for r in rows(folder/'groepen.csv'):
                self.assertEqual(int(r['paren'])+int(r['onvolledig']),int(r['clubjaren']))
                if int(r['paren']):
                    self.assertAlmostEqual(float(r['ontwikkeling'])+float(r['samenstelling']),float(r['verschil']),delta=.00002)


if __name__=='__main__':
    unittest.main()
