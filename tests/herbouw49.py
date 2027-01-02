"""Controleer X-16 aan de hand van de opgenomen spelgegevens."""
import csv
import json
from pathlib import Path
import unittest

root=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/herbouw'


def rows(name):
    with (root/(name+'.csv')).open(encoding='utf-8-sig')as f:
        return list(csv.DictReader(f,delimiter=';'))


class Herbouw(unittest.TestCase):
    def test_selectie(self):
        proof=json.loads((root/'controle.json').read_text())
        self.assertEqual(len(proof['controls']),12)
        self.assertEqual(*proof['tweede_seizoen'])
        self.assertEqual(proof['tweede_seizoen'][0]['team'],17)
        old,new=([x for x in rows('speler')if x['plan']==kind and x['moment']=='opening'] for kind in ('behoud','herbouw'))
        self.assertEqual(len(old),10)
        offered=[x['id']for x in proof['choice']['listed']]
        self.assertEqual(offered,[x['id']for x in sorted(old,key=lambda x:-int(x['wekelijks']))[:2]])
        self.assertEqual({x['id']for x in new if x['te_koop']=='1'},{*offered})
        for x,y in zip(old,new,strict=True):
            for key in x.keys()-{'plan','te_koop'}:
                self.assertEqual(x[key],y[key],key)

    def test_premie_en_salaris(self):
        clubs=rows('clubs')
        read=lambda stage,p:{x['plan']:int(x[p])for x in clubs if x['moment']==stage}
        def delta(stage,p):
            d=read(stage,p)
            return d['herbouw']-d['behoud']
        fee=sum(int(x['tekengeld'])for x in rows('gesprekken')if x['jaar']=='2'and x['stap']=='signed')
        self.assertEqual(fee,415000)
        self.assertEqual(delta('einde','kas'),fee-delta('einde','uitbetaald'))
        self.assertEqual(delta('einde','loon_op_jaarbasis'),(128179-110380)*52)
        self.assertEqual(delta('toelating','kas'),1300032)
        self.assertEqual(delta('voorwedstrijd','kas'),-39586166)
        self.assertEqual(delta('voorwedstrijd','loon_op_jaarbasis'),-1304943)

    def test_afkoop(self):
        moves=[x for x in rows('gesprekken')if x['speler']=='Raphael Nwabali']
        paid=[int(x['transfersom'])for x in moves if x['stap']=='transfer-proposal']
        self.assertEqual(paid,[27278000,62483000])
        self.assertEqual(paid,[int(x['afkoop_nieuw'])for x in moves if x['stap']=='signed'][:-1])
        self.assertEqual(paid,[int(x['afkoop_oud'])for x in moves if x['stap']=='signed'][1:])

    def test_interesse(self):
        offers=[x for x in rows('markt')if x['jaar']=='2']
        self.assertEqual(sum(int(x['voorstel'])for x in offers),0)
        self.assertEqual(sum(int(x['prijs_opgevraagd'])for x in offers),67)
        targets=[x for x in rows('vraagprijs')if x['club']=='Bayern München']
        self.assertEqual(len(targets),24)
        self.assertTrue(all(x['kopers_met_budget']=='0'for x in targets))
        self.assertTrue(any(x['live_belangstelling']!='0'for x in targets))

    def test_eerste_wedstrijd(self):
        games=[x for x in rows('wedstrijd')if x['jaar']=='3']
        self.assertEqual([x['duel']for x in games],['f685','f685'])
        self.assertEqual([int(x['bank'])for x in games],[4,3])
        for game in games:
            q=[x for x in rows('minuten')if x['jaar']=='3'and x['plan']==game['plan']]
            self.assertEqual(len(q),5+int(game['bank']))
            self.assertAlmostEqual(sum(int(x['niveau'])for x in q if x['basis']=='1')/5,float(game['basis']))
            self.assertEqual(sum(float(x['minuten'])for x in q),450)
            self.assertEqual(sum(float(x['minuten'])for x in q if x['speler']in ('Gio Martinez','Leon Hartmann')),180)


if __name__=='__main__':
    unittest.main()
