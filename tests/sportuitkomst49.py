"""Controleer de onderlinge aansluiting van begrotingen en beslissingen.
python3 tests/sportuitkomst49.py [BEWIJSMAP]"""
from pathlib import Path
import sys
import unittest
from tempfile import TemporaryDirectory
import json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from sportuitkomst49 import rows,clubs,observation

evidence=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/sportbegroting')
class Comparison(unittest.TestCase):
    def test_branches(self):
        r=rows(evidence/'bronnen.csv')
        self.assertEqual(len(r),6)
        self.assertEqual(len({x['beginstand'] for x in r}),6)
        self.assertEqual(len({x['archief'] for x in r}),2)
        self.assertEqual(len({x['ronde'] for x in r}),1)
        self.assertEqual(len({(x['basis'],x['proefmotor']) for x in r}),1)
        self.assertTrue(all(x['basis']!=x['proefmotor'] for x in r))
    def test_populations(self):
        for run,teams,known in [(68,1088,816),(121,544,272)]:
            data=rows(evidence/f'groepen{run}.csv')
            totals={x['groep']:x for x in data if x['jaar']=='samen'}
            self.assertEqual(totals['alle']['clubs'],teams)
            self.assertEqual(totals['alle']['inkomsten_bekend'],known)
            for x in data:
                for k in ('inkomsten','regulier'):
                    self.assertLessEqual(x[k+'_kleiner']+x[k+'_groter'],x[k+'_bekend'])
                    self.assertLessEqual(x[k+'_bekend'],x['clubs'])
                    if not x[k+'_bekend']:
                        self.assertIsNone(x[k+'_mediaan_nieuw'])
            for k in totals['alle']:
                if k in ('jaar','groep') or '_mediaan_' in k or '_mae_' in k:continue
                for name,r in totals.items():
                    self.assertEqual(r[k],sum(x[k] for x in data if x['groep']==name and x['jaar']!='samen'))
                self.assertEqual(totals['alle'][k],sum(totals[g][k]for g in ('daler','stijger','blijver','onbekend') if g in totals))
                self.assertEqual(totals['in wachtkamer'][k],totals['naar wachtkamer'][k]+totals['blijft in wachtkamer'][k])
    def test_wages(self):
        decisions=rows(evidence/'keuzes.csv')
        for x in rows(evidence/'voorbeelden.csv'):
            for tag in ('oud','nieuw'):
                signed=[a for a in decisions if (a['jaar'],a['id'],a['versie'],a['getekend'])==(x['jaar'],x['id'],tag,1)]
                self.assertEqual(len(signed),x['verlengd_'+tag])
                self.assertEqual(sum(a['tekengeld'] for a in signed),x['tekengeld_'+tag])
                first=sum(52*(a['weekbod']-a['week']*(a['duur']>1))for a in signed)
                later=sum(52*(a['weekbod']*max(0,a['duur_bod']-2)-a['week']*max(0,a['duur']-2))for a in signed)
                self.assertEqual(first,x['loon_verlenging_'+tag])
                self.assertEqual(later,x['loon_later_'+tag])
                self.assertEqual(first+x['loon_lopend']+x['rest_loon_'+tag],x['loon_na_'+tag])
                self.assertEqual(x['begroting_'+tag]-x['kosten_'+tag],x['ruimte_'+tag])
    def test_public_and_final(self):
        data=rows(evidence/'licentie68.csv')
        self.assertEqual([(x['jaar'],x['id'],x['sportief'],x['uitkomst'])for x in data],[(3,'c257',5,4),(3,'c271',4,5),(4,'c271',None,5)])
    def test_reject_mismatch(self):
        x=dict(name='x',country='y',division=1,rank=1,current=2,payroll=1,end=1,terms=0)
        q=dict(year=1,seed=1,archive='old',before='a',after='b',round='round',
               original={'c0':x},trial={'c0':dict(x,payroll=2)})
        with TemporaryDirectory()as d:
            f=Path(d)/'opening-1.json'
            f.write_text(json.dumps(q))
            with self.assertRaises(AssertionError):
                clubs(Path(d),[dict(jaar=1,id='c0',club='x',land='y',klasse=1)])
    def test_zero_receipts(self):
        x=rows(evidence/'licentie68.csv')[1]
        self.assertEqual(x['inkomsten'],0)
        r=observation(3,'stijger',[x])
        self.assertEqual(r['inkomsten_bekend'],1)
        self.assertEqual(r['inkomsten_mae_nieuw'],x['begroting_nieuw'])

if __name__=='__main__':unittest.main()
