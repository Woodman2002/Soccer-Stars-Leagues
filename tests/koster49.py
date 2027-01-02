"""Verbind de vijf handtekeningen van Levi Koster met scouting en vaste betalingen."""
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
import gzip
import json
import unittest

PATH=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/koster.json.gz'
data=json.load(gzip.open(PATH,'rt'),parse_float=Decimal)
events=data['events']
def rows(kind):
    return [(day,a) for year,day,k,*a in events if k==kind]
moves=[r for _,a in rows('transactions') for r in a[0]]
sign=rows('sign')
key=data['player']


def weeks(n):return Fraction(n).limit_denominator(10000)


class Koster(unittest.TestCase):
    def test_reis(self):
        self.assertEqual(len(sign),5)
        self.assertEqual([r[2] for r in moves],[key]*5)
        self.assertEqual([r[4:7] for r in moves],[
          ['free','c44',0],['c44','c49',775],['c49','c47',937],['c47','c44',1120],['c44','c39',788]])
        self.assertEqual([d for d,_ in sign],[0,2,10,19,21])
        self.assertTrue(all(y==2 for y,*_ in events))
        self.assertFalse(rows('arrive-pre') or rows('pre'))
        self.assertEqual(rows('opening')[0][1][3][0][:4],[key,'Levi Koster',20,61])
        self.assertEqual(rows('available')[0][1][2][0][0],key)
        self.assertEqual(rows('deadline')[0][1][2][0][0],'c39')
        self.assertEqual(len(rows('bid')),5)
        self.assertEqual([a[0] for _,a in rows('bid') if not a[2]],['c44'])
        self.assertEqual(len([a for d,a in rows('ai') if not d]),8)
        self.assertEqual(len([a for d,a in rows('ai') if not d and a[3]]),5)
        self.assertFalse(any(d<2 and a[0]=='c49' for k in ('ai','follow','bid','price') for d,a in rows(k)))

    def test_instemming(self):
        estimates=[]
        for move,(day,s),(bid_day,b) in zip(moves,sign,rows('bid'),strict=True):
            year,d,p,name,old,buyer,price,kind,rating=move
            self.assertEqual((day,bid_day),(d,d))
            self.assertEqual((s[0],s[1],s[11],s[2][0]),(buyer,p,name,None if old=='free' else old))
            self.assertEqual((b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]),(buyer,p,s[2][0],price,s[6],s[7],s[5],s[4]))
            self.assertTrue(s[3] and b[8])
            self.assertGreaterEqual(s[6],s[13])
            self.assertEqual(s[2][8],0)
            self.assertFalse(s[8]['split'])
            self.assertEqual(s[8]['buyout'],b[9]['buyout'])
            attempts=[a for when,a in rows('ai') if when==day and a[0]==buyer and a[1]==p and a[2]==b[2] and a[3] and a[8]==price]
            self.assertEqual(len(attempts),1)
            a=attempts[0]
            self.assertTrue(a[17])
            self.assertEqual(a[10:14],[s[6],s[7],s[4],s[5]])
            estimates.append(a[5:7])
        self.assertEqual(estimates,[[61,84],[61,71],[61,70],[61,84],[62,75]])
        self.assertEqual([s[8]['buyout'] for d,s in sign],[775,964,0,788,786])
        self.assertEqual([s[8]['extra'] for d,s in sign],[0,0,97,116,0])
        self.assertEqual([s[7] for d,s in sign],[3,3,3,3,4])

    def test_vast(self):
        self.assertFalse(rows('premium'))
        ledger=[]
        for index,((day,s),(later,next_s)) in enumerate(zip(sign,sign[1:])):
            basis,price=moves[index][6],moves[index+1][6]
            self.assertEqual(next_s[2][3],s[6])
            self.assertEqual(next_s[2][1],s[8])
            share=next_s[2][2]
            if share:
                self.assertEqual(share,dict(price=basis,percent=10,club='c47',holder=s[0]))
                self.assertLess(price,basis)
            # Signing bonus once. Added conditional payments are tested separately.
            wages=(weeks(next_s[10])-weeks(s[10]))*Fraction(s[6])*1000
            net=(price-basis-s[7])*1000-wages
            ledger.append(net)
            print(s[0],day,later,'loon',float(round(wages,2)),'vast',float(round(net,2)))
        self.assertEqual([round(x*100) for x in ledger],[77064067,15420967,17492000,-33637467])
        self.assertEqual(round((ledger[0]+ledger[3])*100),43426600)


if __name__=='__main__':unittest.main()
