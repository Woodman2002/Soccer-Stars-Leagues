"""Toets o.a. twee zware blessures, een ononderbroken inval en rekenfouten."""
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from huurbezetting333 import chance,inspect


class Bank(unittest.TestCase):
    def setUp(self):
        self.items=[dict(name='A',minutes=31,start=True),dict(name='B',minutes=28,start=False)]
        self.g=dict(injuries=[dict(id=i,name=p['name'],severity=3,s=0) for i,p in enumerate(self.items)],
                    changes=[dict(side=0,out=['A'],into=['B'])])

    def test_change(self):
        a,b=self.items
        self.assertEqual(chance(a,self.items,self.g,0,90),31)
        self.assertEqual(chance(b,self.items,self.g,0,90),59)
        self.g['injuries'][1]['severity']=1
        self.assertEqual(chance(b,self.items,self.g,0,90),90)
        self.assertEqual(chance(b,self.items,self.g,1,120),120)
        self.assertEqual(chance(dict(name='C'),self.items,self.g,1,90),0)

    def test_measure(self):
        rows=[(10,31,31,1,5,0,1),(14,0,0,0,None,0,0),(16,90,29,0,6,0,0)]
        case=dict(start=2,afloop=16,inzetbaar=121,doel=50,minuten=60,gemist='1')
        result=inspect(case,rows)
        self.assertEqual(result[:5],[1,2,1,1,0])
        self.assertEqual(result[11:],[.5,1,0,1,0,0,61])
        for k,v in [('inzetbaar',120),('minuten',58),('gemist','0'),('afloop',15)]:
            with self.assertRaises(AssertionError):
                inspect(dict(case,**{k:v}),rows)

    def test_no_chance(self):
        case=dict(start=1,afloop='',inzetbaar=0,doel=80,minuten=0,gemist='')
        self.assertIsNone(inspect(case,[])[12])
        self.assertIsNone(inspect(dict(case,doel=0,inzetbaar=90),[(3,90,0,0,5,0,0)])[12])


if __name__=='__main__':unittest.main()
