"""Toets de ochtend vóór inschrijving en de afzonderlijke boekopening."""
from pathlib import Path
import sys
import unittest
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'tools'))
from geldverloop49 import rows
D=BASE/'docs/meting-3.0/markt/marktsaldi'

class Saldi(unittest.TestCase):
    def test_eerste_overgang(self):
        changed=rows(D/'opening257.csv')
        self.assertEqual(len(changed),20)
        self.assertEqual(sum(r['tekengeld']for r in changed),137000)
        for r in changed:
            self.assertEqual(r['kas_slot']-r['tekengeld']-r['afgelost'],r['kas_ochtend'])

    def test_niveaus(self):
        for run,expected in [(68,[1088,280,2565000,538,538]),(121,[2720,628,6383000,1683,1686])]:
            measures=[x for x in rows(D/'niveaus.csv')if x['proef']==run]
            total,=[x for x in measures if x['klasse']=='alle']
            group=[x for x in measures if x['klasse']!='alle']
            for field,value in zip(('clubjaren','gewijzigd','aanstellingen','verlies_eerst','verlies_nu'),expected):
                self.assertEqual(value,total[field])
                self.assertEqual(value,sum(x[field]for x in group))
        leases=rows(D/'huurverschillen.csv')
        for x in leases:self.assertEqual(x['regulier_eerst']-x['aanstellingen'],x['regulier_nu'])
        for run,n,cost in [(68,3,4000),(121,9,17000)]:
            group=[x for x in leases if x['proef']==run]
            self.assertEqual((len(group),sum(x['aanstellingen']for x in group)),(n,cost))

    def test_huur_en_aanstelling(self):
        starts=rows(D/'huurverschillen.csv')
        for label in ('opbouw','zonder_service','zonder_huur'):
            for r in starts:self.assertEqual(r[label]-r['aanstellingen'],r[label+'_met_aanstelling'])
        for run,counts in [(68,[18,18,16]),(121,[54,54,51])]:
            fees={(x['jaar'],x['id']):x['aanstellingen']for x in starts if x['proef']==run}
            held=[x for x in rows(D.parent/'stadionjaren/huurjaren.csv')if x['proef']==run]
            self.assertEqual(counts,[sum(x[k]<fees.get((x['jaar'],x['id']),0)for x in held)
                                     for k in ('opbouw','zonder_service','zonder_huur')])
        one,=[r for r in starts if r['zonder_huur_met_aanstelling']<0<=r['zonder_huur']]
        self.assertEqual((one['club'],one['jaar'],one['zonder_huur'],one['zonder_huur_met_aanstelling']),
                         ('Cesena',5,790,-1210))

    def test_tekort_en_werkelijke_opties(self):
        findings=rows(D/'tekorten121.csv')
        for d,blocked in [(0,936),(17,208)]:
            group=[x for x in findings if x['dag']==d]
            self.assertEqual(len(group),7)
            self.assertEqual(sum(r['transferverbod']for r in group),blocked)
            for x in group:
                self.assertEqual(x['vrije_pool'],x['geen_belangstelling']+x['te_laat']+x['transferverbod'])
                self.assertLess(x['fit17'],5)

    def test_gelijke_populaties(self):
        for run,n,m in [(68,64,64),(121,161,167)]:
            all_days=[x for x in rows(D/'ochtenden.csv')if x['proef']==run]
            for day in (0,17):
                group=[x for x in all_days if x['dag']==day]
                self.assertEqual(sum(x['opening']for x in group),n)
                self.assertEqual(sum(x['klasse_vijf_na_indeling']for x in group),m)
                self.assertEqual(sum(x['doorgeschoven']for x in group),0 if run==68 else 5)
                if run==121:
                    self.assertEqual(sum(x['saldo_bij_laagste_tekort']for x in group),26 if day==0 else 29)
                    self.assertEqual(sum(x['saldo_bij_vijf_vrije']for x in group),37 if day==0 else 13)
                for x in group:
                    self.assertFalse(any(v for k,v in x.items()if k.endswith('_omslag')))
                    self.assertEqual(x['opening'],x['zonder_spelersloon'])
                    self.assertEqual(x['opening']-x['geen_vijf_op_ochtend'],x['saldo_bij_laagste'])
        summary=rows(D/'kruistelling121.csv')
        self.assertEqual([x['clubjaren']for x in summary],[15,46,3,2656])
        self.assertEqual([x['failliet']for x in summary],[14,2,2,1])
        self.assertEqual([x['geen_duel']for x in summary],[15,0,3,0])

if __name__=='__main__':unittest.main()
