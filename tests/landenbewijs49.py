"""Herbereken de opgeslagen kruistellingen zonder de volledige meerjarenproef."""
from collections import Counter
import json
from pathlib import Path
import sys
import unittest
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'tools'))
from geldverloop49 import rows
D=BASE/'docs/meting-3.0/landen'
class Landen(unittest.TestCase):
    def test_population(self):
        for run,years in [(68,4),(121,3),(23903,2)]:
            p=D/str(run)
            bonds=rows(p/'Bonden-per-seizoen.csv')
            self.assertEqual(len(bonds),87*years)
            self.assertEqual(len({(r['Seizoen'],r['Code']) for r in bonds}),len(bonds))
            minutes=list(map(json.loads,(p/'minuten.jsonl').read_text().splitlines()))
            self.assertEqual(years,len(minutes))
            for s in minutes:
                part=[r for r in bonds if r['Seizoen']==s['year']]
                self.assertEqual(len(part),87)
                self.assertEqual(sum(r['Interlands'] for r in part),2*s['intl']['games'])
                self.assertEqual(sum(r['Spelersdeelnames'] for r in part),s['intl']['used'])
                self.assertEqual(sum(r['Duels met verstek'] for r in part),0)
                self.assertAlmostEqual(sum(r['Spelersminuten (afgerond)'] for r in part),s['intl']['minutes'],delta=sum(bool(r['Interlands'])for r in part)/2)
                self.assertEqual(s['league']['games'],1792)
                self.assertEqual(s['league']['starts'],17920)
                self.assertEqual(s['registry']+s['firstClass'],s['closing'])

    def test_replacements(self):
        for run,miss,able,late in [(68,43,12,31),(121,25,10,14),(23903,20,7,12)]:
            p=D/str(run)
            bonds=rows(p/'Bonden-per-seizoen.csv')
            self.assertEqual(sum(r['Uitgevallen']for r in bonds),miss)
            self.assertEqual(sum(r['Nieuw opgeroepen']for r in bonds),able+late)
            self.assertEqual(sum(r['Daarvan opgeroepen na laatste duel']for r in bonds),late)
            logs=(p/'terugreis.txt').read_text().splitlines()
            for year,line in enumerate(logs[1:],1):
                group=[r for r in bonds if r['Seizoen']==year]
                old=sum(r['Daarvan opgeroepen na laatste duel']for r in group)
                early=sum(r['Nieuw opgeroepen']for r in group)-old
                self.assertIn(f'Vóór een duel {early} → {early} en na het laatste duel {old} → 0',line)

    def test_divisions(self):
        for run,years in [(68,4),(121,3)]:
            data=rows(D/str(run)/'Aftrap.csv')
            self.assertEqual(Counter(x['jaar']for x in data),{y:32 for y in range(1,years+1)})
            for r in data:
                self.assertEqual(r['gespeeld']*10,r['basisplaatsen'])
                self.assertEqual(0,r['verstek'])
                self.assertEqual(r['gepland'],56)
                self.assertGreaterEqual(r['losse_kaarten'],0)
                self.assertGreaterEqual(r['seizoenkaarten'],0)
if __name__=='__main__':unittest.main()
