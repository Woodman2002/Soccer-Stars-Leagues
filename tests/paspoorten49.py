import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from opvolgers44 import Study

class Arrival(unittest.TestCase):
    def setUp(self):
        s=self.s=Study.__new__(Study)
        s.end=5
        s.reg={5:{'p':('c271',35,26),'q':('c271',32,23)}}
        s.names={'p':'Rui Rodrigues','q':'Patrick Semedo'}
        s.nat,s.text={},[]
        self.p=['p','ESP','c271',26,'Rui Rodrigues']
        self.q=['q','POR','c271',23,'Patrick Semedo']

    def test_from_register(self):
        self.s.complete_passports({'p','q'},[self.q,self.p])
        self.assertEqual(self.s.nat,{'p':'ESP','q':'POR'})

    def test_ambiguous_or_missing(self):
        for a in ([],[self.p],[self.p,self.p,self.q]):
            with self.assertRaises(ValueError):self.s.complete_passports({'p','q'},a)
            self.assertEqual(self.s.nat,{})

    def test_different_person(self):
        for i,v in enumerate(['q',None,'c0',27,'Naamgenoot']):
            item=self.p.copy()
            item[i]=v
            with self.assertRaises(ValueError):self.s.complete_passports({'p'},[item])
            self.assertEqual(self.s.nat,{})

if __name__=='__main__':unittest.main()
