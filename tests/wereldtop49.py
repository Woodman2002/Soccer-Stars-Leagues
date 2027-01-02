"""Toets de overgangstabellen tegen de personen, rollen en originele jaartotalen."""
import csv,json,sys,unittest
from pathlib import Path
from statistics import mean
D=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(D/'tools'))
from geldverloop49 import rows
from wereldtop49 import best,level
data=D/'docs/meting-3.0/wereldtop'
runs=[('68',4),('121',3)]

class Top(unittest.TestCase):
    def test_share(self):
        for size in (0,4,5,8,14):
            people=[dict(id=i,rating=90 if i<4 else 87)for i in range(size)]
            result=best(people)
            self.assertAlmostEqual(sum(result.values()),min(5,size))
            self.assertEqual(result,best(people[::-1]))
            if size>4:self.assertAlmostEqual(result[4],1/(size-4))

    def test_slots(self):
        for run,years in runs:
            root=data/run
            a=rows(root/'competitie.csv')
            b=rows(root/'groepen.csv')
            originals=rows(root/'spelers44-wereld.csv')
            minutes=list(map(json.loads,(data.parent/'landen'/run/'minuten.jsonl').read_text().splitlines()))
            self.assertEqual(len(minutes),years)
            for x in a:
                self.assertEqual(x['inzetbaar'],x['basis']+x['ingevallen']+x['ongebruikt'])
                self.assertGreaterEqual(x['selectie'],x['inzetbaar'])
                self.assertLessEqual(x['verschillende_starters'],x['verschillende_inzetbaar'])
            for y in range(1,years+1):
                group=[r for r in a if r['jaar']==y]
                ref=minutes[y-1]['league']
                self.assertEqual(sum(r['basis']for r in group),ref['starts'])
                self.assertAlmostEqual(sum(float(r['minuten'])for r in group),ref['minutes'],delta=.01)
            self.assertEqual(len(originals),years+1)
            for row in originals:
                group=[r for r in b if r['opening']==row['opening']]
                self.assertEqual(sum(x['wereld']for x in group),row['prof en vrij'])
                self.assertEqual(sum(x['clubs']for x in group),row['acht landen'])
                self.assertEqual(sum(x['extern']for x in group),row['extern'])
                self.assertEqual(sum(x['vrij']for x in group),row['vrij'])
                for q in (85,90,93,95):
                    self.assertEqual(sum(x['wereld']for x in group if x['vanaf']>=q),row[str(q)+'+'])

    def test_people(self):
        for run,years in runs:
            root=data/run
            people=rows(root/'personen.csv')
            self.assertEqual(len(people),len({(r['jaar'],r['id'])for r in people}))
            for r in people:
                self.assertEqual(r['rating'],(sum(r[k]for k in ('kracht','precisie','massa','conditie'))+2)//4)
            for r in rows(root/'vaardigheden.csv'):
                group=[x for x in people if x['jaar']==r['opening'] and x['rating']>=r['grens']]
                self.assertEqual(len(group),r['wereld'])
                self.assertEqual(sum(x['status']=='vrij'for x in group),r['vrij'])
                self.assertAlmostEqual(sum(float(x['bij_de_vijf'])for x in group),float(r['vijf']),delta=.001)
                for k in ('kracht','precisie','massa','conditie'):
                    self.assertAlmostEqual(mean(x[k]for x in group),float(r[k]),delta=.00051)

    def test_follow(self):
        for run,years in runs:
            root=data/run
            people=rows(root/'personen.csv')
            high=lambda y,q:{r['id'] for r in people if r['jaar']==y and r['rating']>=q}
            for r in rows(root/'generaties.csv'):
                y,q=r['eerste'],r['grens']
                self.assertEqual(r['tot']-y,r['duur'])
                self.assertLessEqual(r['tot'],years+1)
                ids=high(y,q)-set().union(*(high(i,q) for i in range(1,y)))
                self.assertEqual(len(ids),r['aantal'])
                self.assertEqual(len(ids&high(r['tot'],q)),r['behoud'])
                self.assertEqual(len(ids),r['behoud']+r['terugval']+r['vertrokken'])
            for r in rows(root/'overgang.csv'):
                group=high(r['van'],r['grens'])
                later=high(r['tot'],r['grens'])
                self.assertEqual(len(group&later),r['behoud'])
                self.assertEqual(len(group-later),r['weg']+r['terugval'])
                self.assertEqual(len(later-group),r['terugkeer']+r['gegroeid']+r['nieuwe_instroom'])
                self.assertLessEqual(r['voortdurend'],r['behoud'])

if __name__=='__main__':unittest.main()
