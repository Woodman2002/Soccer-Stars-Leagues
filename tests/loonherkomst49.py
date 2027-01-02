"""Controleer de grenzen van 26-18 zonder historische spelbestanden."""
from itertools import permutations, product, combinations
from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from loonherkomst49 import MIN_DALING, bovengrens, schuivend


class Herkomst(unittest.TestCase):
    def test_afgeronde_miljoenen(self):
        self.assertEqual(MIN_DALING,44_980_000)

    def test_daling_geen_saldo(self):
        data = [(25,5),(45,60),(50,45),(12,12)]
        self.assertEqual(bovengrens(data),25)
        for size in range(len(data)+1):
            for subset in combinations(data,size):
                self.assertLessEqual(sum(a-b for a,b in subset),bovengrens(data))

    def test_alle_volgordes_op_dezelfde_dag(self):
        # Ongeordende aanlevering, een dag zonder afspraken en een jaarwisseling.
        days = {(2,3):[4,-1], (1,172):[-11,-6], (2,1):[], (2,0):[5,-8,3]}
        rows = [days[d] for d in sorted(days)]
        for n in range(1,9):
            count, fixed, _, free = schuivend(days,n)
            def windows(seq):
                return [sum(seq[i:i+n]) for i in range(len(seq)-n+1)]
            series = windows(sum(rows,[]))
            self.assertEqual(count,len(series))
            self.assertEqual(fixed,max(series,default=None))
            all_orders = product(*(permutations(day) for day in rows))
            values = (v for order in all_orders for v in windows(sum(order,())))
            self.assertEqual(free,max(values,default=None))

    def test_ook_bij_alleen_stijgingen(self):
        self.assertEqual(schuivend({1:[-4,-3,-1]},2),(2,-4,1,-4))
        with self.assertRaises(ValueError):
            schuivend({},0)


if __name__ == '__main__':
    unittest.main()
