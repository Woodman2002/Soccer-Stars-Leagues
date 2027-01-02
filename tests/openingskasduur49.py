"""Controleer de gepubliceerde openingsproef zonder de rekenmodule."""
from pathlib import Path
import csv
import unittest

folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/openingsduur'
def read(name,keep=()):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return [{k:(v if k in keep else int(v))for k,v in row.items()}for row in csv.DictReader(f,delimiter=';')]

summary=read('paren')
numbers=read('omslagen',('id','club'))
starts=[x for x in numbers if x['seed']==23901]

class Controle(unittest.TestCase):
    def test_bronnen(self):
        with (folder/'standen.csv').open(encoding='utf-8-sig')as f:
            data=list(csv.DictReader(f,delimiter=';'))
        self.assertEqual(len(data),20)
        self.assertEqual({int(r['seed'])for r in data},{r['seed']for r in summary})
        self.assertEqual(len({r['oud']for r in data}|{r['nieuw']for r in data}),2)
        self.assertEqual(len({r[key]for key in ('wereld_oud','wereld_nieuw')for r in data}),40)
        self.assertEqual(sum(r['clubs']for r in summary),5440)
        self.assertEqual(sum(r['contracten']for r in summary),47990)
        self.assertEqual(sum(r['onbepaald']for r in summary),15974)
        self.assertEqual(sum(r['anders']for r in summary),8984)

    def test_teken_en_omvang(self):
        self.assertEqual(len(numbers),len({(r['seed'],r['id'])for r in numbers}))
        for t in summary:
            rows=[r for r in numbers if r['seed']==t['seed']]
            self.assertEqual(t['kas_na']-t['kas_voor'],t['duur']+t['reserve'])
            self.assertEqual(t['gewijzigd'],t['lager']+t['hoger'])
            self.assertEqual(t['ander_trainerloon'],t['lager_jaarcontract']+t['hoger_jaarcontract'])
            self.assertEqual(t['ander_weekbedrag_zonder_contract'],0)
            self.assertEqual(sum(r['eerder']<0<=r['nieuw']for r in rows),t['hersteld'])
            self.assertEqual(sum(r['nieuw']<0<=r['eerder']for r in rows),t['negatief'])
            self.assertEqual(t['rood_na']-t['rood_voor'],t['negatief']-t['hersteld'])
            if t['seed']!=23901:
                self.assertEqual(len(rows),t['hersteld']+t['negatief'])
        for r in numbers:
            self.assertEqual(r['nieuw']-r['eerder'],r['loonverschil']+r['reserveverschil'])
            self.assertEqual(r['loonlijst'],52*r['spelers'])
        self.assertEqual(sum(r['kas_na']-r['kas_voor']for r in summary),-61102363)
        self.assertEqual(sum(r['ander_jaarcontract']for r in summary),1164)

    def test_opening_23901(self):
        accounts={r['id']:r for r in read('start23901',('id','club'))}
        self.assertEqual(len(accounts),272)
        self.assertEqual(set(accounts),{r['id']for r in starts})
        for r in starts:
            b=accounts[r['id']]
            self.assertEqual((r['club'],r['nieuw'],r['loonlijst']),(b['club'],b['opening'],b['nieuwe_lonen']))
            self.assertEqual(b['opening'],b['reserve']+b['oude_omzet']-b['oude_lasten']-b['oude_lonen'])
        summary_row=next(r for r in summary if r['seed']==23901)
        for key,balance in [('voor','eerder'),('na','nieuw')]:
            self.assertEqual(sum(r[balance]for r in starts),summary_row['kas_'+key])
            uncovered=0
            for r in starts:
                after=r[balance]-r['licentie']
                wages=r['spelers']+r['trainer_'+key]
                self.assertLessEqual(r['gedekt_'+key],wages)
                uncovered+=after<0 or after-wages+r['gedekt_'+key]<0
            self.assertEqual(uncovered,summary_row['factuur_'+key])

if __name__=='__main__':unittest.main()
