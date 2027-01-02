"""Herbereken de gevoeligheid van de historische paren op de losse tabellen."""
from pathlib import Path
from statistics import median
import csv
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from vergelijkclubs49 import alternatives,choose,OUTCOMES

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/clubparen')


def get(version,table):
    with (folder/version/(table+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))


def number(k):return None if k==''else float(k)


class Audit(unittest.TestCase):
    def test_blind(self):
        target=dict(jaar=1,id='c0',klasse=2,land='L',kas_open=35,lonen_jaar=44,kwaliteit=65,selectie=8)
        alternative=dict(target,id='c1',inschrijving=1,boedel=0,volgend=2,europa=0)
        later=dict(alternative,boedel=1,volgend=4,klasse=4)
        self.assertTrue(alternatives('degradatie',target,alternative,later))
        self.assertTrue(alternatives('Europa erbij',target,alternative,later))
        self.assertFalse(alternatives('Europa erbij',target,alternative,dict(later,europa=1)))
        self.assertFalse(alternatives('promotie',target,dict(alternative,volgend=1),later))
        foreign=dict(alternative,id='c2',land='M')
        self.assertEqual(choose(target,[foreign,alternative])[0]['id'],'c1')
        self.assertEqual(choose(target,[foreign])[1],'andere landen')
        self.assertEqual(choose(target,[]),(None,'geen',[]))

    def test_cohorts(self):
        for version,count,n in [('68-S4',353,4),('121-S3',240,3)]:
            data=get(version,'paren')
            self.assertEqual(len(data),count)
            self.assertEqual(max(int(x['jaar'])for x in data),n-1)
            self.assertEqual(len({(x['jaar'],x['gebeurtenis'],x['id'])for x in data}),count)
            for x in data:
                self.assertEqual(x['oorspronkelijk'],x['inclusief_latere_uitval'])
                self.assertNotEqual(x['id'],x['vergelijking'])
                self.assertEqual(bool(x['vergelijking']),int(x['keuze'])>0)
                for k in ['eigen_mutatie','eerst','paar','ervoor']:
                    if not x[k+'_direct_eu']:continue
                    self.assertEqual(int(x[k+'_direct_eu']),int(x[k+'_premie_eu'])+int(x[k+'_europa_thuis']))
                if x['gebeurtenis']=='Europa erbij'and x['vergelijking']:
                    self.assertEqual((x['ander_europa'],x['ander_europa_na']),('0','0'))
                    self.assertEqual(x['paar_direct_eu'],x['eigen_mutatie_direct_eu'])
            self.assertTrue(any(x['herkomst']=='geen'for x in data))

    def test_medians(self):
        for version,count in [('68-S4',30),('121-S3',16)]:
            cases=get(version,'paren')
            for g in get(version,'gevoeligheid'):
                if g['groep']!='alle':continue
                entire=[x for x in cases if x['gebeurtenis']==g['gebeurtenis']]
                matched=[x for x in entire if x['vergelijking']]
                earlier=[x for x in matched if x['vooraf']=='1']
                stable=[x for x in matched if x['oorspronkelijk']]
                self.assertEqual(int(g['gevallen']),len(entire))
                self.assertEqual(int(g['met_paar']),len(matched))
                self.assertEqual(int(g['met_verleden']),len(earlier))
                self.assertEqual(int(g['dezelfde_doelgroep']),len(stable))
                if g['gebeurtenis']=='Europa erbij':
                    self.assertEqual(int(g['ander_na_klasse']),count)
                    self.assertNotEqual(g['eerst_baten'],g['zelfde_baten'])
                for field in OUTCOMES:
                    for label,sample,k in [('paar',matched,'paar'),('veld',matched,'veld'),
                      ('eerst',stable,'eerst'),('zelfde',stable,'paar'),
                      ('voor',earlier,'ervoor'),('na',earlier,'paar')]:
                        values=[float(x[k+'_'+field])for x in sample]
                        self.assertEqual(number(g[label+'_'+field]),median(values)if values else None)


if __name__=='__main__':unittest.main()
