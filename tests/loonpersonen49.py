"""Controleer alle werkgevers samen en de statistiek per gelijkblijvende club."""
from collections import defaultdict
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
import csv
import sys
import unittest

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from loongeneratie49 import change
bron=root/'docs/meting-3.0/markt/loonspelers'


def lees(naam):
    with (bron/(naam+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))


def waarde(row,key):
    return Decimal(row[key])


def samen(tabel,key):
    return sum(waarde(r,key)for r in tabel)


class Loonlast(unittest.TestCase):
    def test_halve_werkgever_is_geen_extra_fulltimer(self):
        # De ene club droeg alles. Nu betaalt de huurder een derde van
        # het contract. De speler heeft nog altijd hetzelfde weekloon.
        eigenaar=(Fraction(52000)*2/3,Fraction(52)*2/3)
        huurder=(Fraction(52000)/3,Fraction(52)/3)
        voor={'speler':(52000,52)}
        erna={'speler':tuple(sum(part)for part in zip(eigenaar,huurder))}
        self.assertEqual(set(change(voor,erna).values()),{0})
        # Tien extra weken komen uitsluitend terecht bij de tijdsduur.
        d=change({'speler':(42000,42)},{'speler':(62400,52)})
        self.assertEqual((8400,12000),(d['loonstijging'],d['tijd']))

    def test_persoon_en_betaler(self):
        totals=lees('alle_lonen')
        by=defaultdict(list)
        for r in lees('betalers'):
            by[r['jaar']].append(r)
            self.assertLessEqual(abs(waarde(r,'huidig')-waarde(r,'vorig')-waarde(r,'verschil')),Decimal('.000002'))
            parts=sum(waarde(r,k) for k in ('instroom','uitstroom','tijd','loonstijging','loondaling'))
            self.assertLessEqual(abs(waarde(r,'verschil')-parts),Decimal('.000003'))
            self.assertLessEqual(waarde(r,'hoger')+waarde(r,'lager'),waarde(r,'allebei'))
        self.assertGreaterEqual(len(totals),5)
        self.assertEqual(set(by),{r['jaar']for r in totals})
        for row in totals:
            q=by[row['jaar']]
            self.assertEqual(len(q),len({x['betaler']for x in q}))
            for k in ('huidig','vorig','weken_huidig','weken_vorig','spelers','allebei','loonstijging','loondaling','tijd','instroom','uitstroom'):
                self.assertLessEqual(abs(waarde(row,k)-samen(q,k)),Decimal('.000005'))
            self.assertEqual(waarde(row,'einde')-waarde(row,'begin'),waarde(row,'toename'))
            self.assertLessEqual(abs(waarde(row,'toename')-waarde(row,'verschil')-waarde(row,'afronding')),Decimal('.000001'))
            self.assertLessEqual(abs(waarde(row,'afronding')),waarde(row,'clubs'))

    def test_zelfde_werkgevers(self):
        totals=lees('alle_lonen')
        by=defaultdict(list)
        for row in lees('dezelfde_clubs'):
            by[row['jaar']].append(row)
        before=None
        for row in totals:
            rows=by[row['jaar']]
            self.assertEqual(waarde(row,'clubs'),samen(rows,'clubs'))
            self.assertEqual(waarde(row,'begin'),samen(rows,'loon_voor'))
            self.assertEqual(waarde(row,'einde'),samen(rows,'loon_na'))
            for q in rows:
                for key in ('voor','na'):
                    self.assertEqual(waarde(q,'inkomsten_'+key)-waarde(q,'overige_kosten_'+key)-waarde(q,'betaald_'+key),waarde(q,'gewoon_'+key))
            if before:
                for k in ('gewoon','loon','betaald','schuld','zonder_duel','gewone_verliezen','inkomsten','overige_kosten','rechten','duels_geld','sponsor','locatie','plaats'):
                    self.assertEqual(samen(before,k+'_na'),samen(rows,k+'_voor'))
            before=rows
        wait=[r for r in by['6']if r['opening']=='5']
        drop=[r for r in wait if int(r['vorig'])<5]
        stayed=[r for r in wait if r['vorig']=='5']
        self.assertEqual((9,7),(samen(drop,'clubs'),samen(stayed,'clubs')))
        self.assertEqual(-2161206,samen(drop,'loon_na')-samen(drop,'loon_voor'))
        self.assertEqual(-5166418,samen(drop,'gewoon_na'))
        self.assertEqual(-421457,samen(stayed,'gewoon_na'))
        self.assertEqual(2,samen([q for q in stayed if q['na_boedel']=='1'],'clubs'))
        self.assertEqual(9,samen(drop,'gewone_verliezen_na'))


if __name__=='__main__':unittest.main()
