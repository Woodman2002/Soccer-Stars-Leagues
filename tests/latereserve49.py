"""Toets de historische vergelijking in de bewaarde korte marktvensters."""
import json
from pathlib import Path
import sys
import unittest

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/latere-termijnen')


def read(file):
    return json.loads((folder/(file+'.json')).read_text())


def series(year):
    return read(f'121-{year}-19-27')


class Comparison(unittest.TestCase):
    def test_control(self):
        for season,total,risk,changed in [(3,2502,65,10),(4,1978,116,19)]:
            x=series(season)
            self.assertEqual((x['seed'],x['year'],x['first'],x['day']),(23901,season,19,27))
            self.assertEqual([d for d,_ in x['checks']],[19,27])
            self.assertEqual(len({x['old'],x['former'],x['current']}),3)
            self.assertEqual((x['calls'],x['finite'],x['later'],len(x['affected'])),(total,total,risk,changed))
            self.assertEqual(x['positive'],sum(c['oldGrade']>0 for c in x['affected']))
            self.assertEqual(x['lower'],sum(c['oldGrade']>0>=c['newGrade']for c in x['affected']))
        for k in ('old','former','current','round'):
            self.assertEqual(series(3)[k],series(4)[k])

    def test_earlier_bill(self):
        for season in (3,4):
            for x in series(season)['affected']:
                self.assertEqual(x['ending'],season+x['years']-1)
                reserve=max(x['oldRisk'],min(x['cost'],x['later']))
                for row in x['rows'][1:]:
                    year=row['year']
                    remain=max(0,x['ending']-year+1)
                    paid=x['cost']-52*x['salary']*remain
                    self.assertGreaterEqual(paid,0)
                    self.assertGreaterEqual(row['prior'],0)
                    if row['prior']:
                        self.assertLessEqual(row['prior'],-row['opening'])
                        self.assertGreater(remain,0)
                        reserve=max(reserve,min(paid,row['prior']))
                self.assertEqual(x['newRisk'],reserve)
                self.assertGreater(x['newRisk'],x['oldRisk'])
                self.assertLess(x['newGrade'],x['oldGrade'])
                billed=sum(b['amount']for b in x['bills']if b['day']==1 and b['year']==season+1)
                new_bill=x['price']-x['now']
                same_year,next_year=x['rows'][:2]
                self.assertGreaterEqual(next_year['instalments'],billed+new_bill)
                if x['years']==1:
                    self.assertEqual(next_year['instalments'],billed+new_bill)
                    self.assertEqual(same_year['closing']-2000-billed-new_bill,next_year['opening'])
                    self.assertGreater(next_year['closing'],0)
                    self.assertGreater(x['before'][1]['opening'],0)
                    self.assertEqual(x['later'],min(billed,-next_year['opening']))
                    self.assertIn(f'dag 1 van seizoen {season+1}',x['warning'])

    def test_gent(self):
        records=series(4)
        change=[p for p in records['affected']if p['name']=='Fredrik Nilsen' and p['oldGrade']>0>=p['newGrade']]
        self.assertEqual(len(change),1)
        n=change[0]
        self.assertEqual((n['day'],n['club'],n['name'],n['price'],n['cost']),(19,'Gent','Fredrik Nilsen',2595000,3023595))
        self.assertEqual(n['bills'][0]['recipient'],'Sunderland')
        self.assertEqual(n['before'][1]['opening']-n['cost'],n['rows'][1]['opening'])

    def test_decision(self):
        pair=read('gent')
        board=series(4)
        self.assertEqual((pair['build'],pair['before']['source']),
                         (board['current'],board['old']))
        self.assertEqual(pair['snapshot'],board['checks'][0][1])
        self.assertEqual([pair[k]for k in ('year','first','stop','club')],[4,19,22,'c208'])
        left,right=pair['before'],pair['after']
        self.assertFalse(left['weight'])
        self.assertTrue(right['weight'])
        self.assertEqual(len(left['costs']),11)
        for a,b in zip(left['costs'],right['costs'],strict=True):
            for k in ('day','id','name','price','sign','wage','years','sport','gap'):
                self.assertEqual(a[k],b[k])
        for x,n in [(left,4),(right,3)]:
            high=[q for q in x['costs']if q['assessment']>0]
            self.assertEqual(len(high),n)
            self.assertEqual(max(high,key=lambda q:q['assessment'])['name'],'Ryan Hall')
            self.assertEqual((len(x['ordered']),len(x['transfers'])),(1,1))
            offer=x['ordered'][0];contract=x['transfers'][0]
            self.assertTrue(offer['retained'])
            self.assertEqual((offer['day'],offer['id'],offer['price']),(19,contract['id'],2814000))
            self.assertEqual((contract['day'],contract['name'],contract['price']),(20,'Ryan Hall',2814000))
            self.assertEqual(x['after'],3220197)
        self.assertFalse(pair['same'])
        paths={x['path']for x in pair['firstChanges']}
        self.assertEqual(paths,{'w.teams.c208.search28.p1bbw7tn-3','w.globe20.activity.bids'})
        first=next(x for x in pair['firstChanges']if x['path'].endswith('.bids'))
        self.assertEqual(first['from']-first['to'],1)


if __name__=='__main__':unittest.main()
