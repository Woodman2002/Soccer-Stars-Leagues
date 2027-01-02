"""H-M02. Een ontbrekende rij, geen gesprek, geen akkoord en geen bod zijn verschillende uitspraken."""
from collections import Counter
import csv
import gzip
from hashlib import sha256
import json
from pathlib import Path
import runpy
import sys
import tempfile
import unittest

root=Path(__file__).resolve().parents[1]
src=root/'docs/meting-3.0/markt/antwerp'
old=src.parent/'heroverweging'
sys.path.insert(0,str(root/'tools'))
import antwerp49 as meter


def table(name,folder=src):
    with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return [{k:int(v) if v and v.lstrip('-').isdigit() else v for k,v in r.items()}
                for r in csv.DictReader(f,delimiter=';')]


def pair(q):
    return q['S'],q['club']


def index(name,years):
    rows=table(name)
    keyed={pair(r):r for r in rows}
    assert len(keyed)==len(rows)==years*272
    assert Counter(row['S'] for row in rows)=={year:272 for year in range(1,years+1)}
    return keyed


clubs=index('clubs',10)
cases=table('gevallen')


class Antwerp(unittest.TestCase):
    def test_incomplete(self):
        # Dezelfde rapporteur als in cf67acc. Dit zijn vormproeven met
        # enkele gebeurtenissen, geen nagebootste historische uitslagen.
        path=root/'tools/decision-report.py'
        self.assertEqual(sha256(path.read_bytes()).hexdigest(),
                         '1ad81f1c5943e776001734970945b75c246238ce2776f355943ed9b2328a3da9')
        report=runpy.run_path(str(path))
        entries=[dict(club='volgen',event='follow'),dict(club='mislukt',event='negotiation',accepted=False),
                 dict(club='onbekend',event='negotiation'),dict(club='laat',event='negotiation',day=18,accepted=True)]
        counts={}
        with tempfile.TemporaryDirectory() as tmp:
            d=Path(tmp)
            with gzip.open(d/'season-1-opening.json.gz','wt') as f:
                json.dump({'seed':23901,'clubs':dict.fromkeys(['volgen','mislukt','onbekend','laat','stil'])},f)
            with gzip.open(d/'season-1-events.jsonl.gz','wt') as f:
                for e in entries:
                    print(json.dumps({'year':1,'day':0,'event':e['event'],**e},separators=(',',':')),file=f)
            report['aggregate']('controle',d,lambda _,r:counts.update({r[3]:r[4:7]}))
            self.assertEqual(counts,{'volgen':[1,0,0],'mislukt':[0,1,0],'onbekend':[0,1,0],'laat':[0,1,1]})
            self.assertNotIn('stil',counts)
            # Ongemelde uitkomst en een afgebroken meetreeks tellen beide
            # als onvolledige gegevens. Geen van beide is een geldige nul.
            records=meter.events(d,1)
            self.assertEqual(next(records)['event'],'follow')
            self.assertIs(next(records)['accepted'],False)
            with self.assertRaises(AssertionError):
                next(records)
            with gzip.open(d/'season-1-events.jsonl.gz','wt') as f:
                print('{"year":1,"day":0,"event":"follow"}',file=f)
            with self.assertRaises(AssertionError):
                list(meter.events(d,1))
        with self.assertRaises(ValueError):
            meter.entries([[1,0,'opening']])

    def test_early(self):
        start=index('vroeg',2)
        managed=[a for a in start.values() if a['gebruikersclub']]
        self.assertEqual([(a['S'],a['naam'],a['gesprek'],a['bod']) for a in managed],[(1,'PSV',0,0),(2,'PSV',0,0)])
        def summary(s):
            a=start[s,'c211']
            return tuple(a[k] for k in 'kas selectie volg gesprek personen positief positief_uniek bod huur vrij'.split())
        self.assertEqual(summary(1),(1060171,9,119,50,20,48,19,2,1,1))
        self.assertEqual(summary(2),(144366,13,0,0,0,0,0,0,0,0))
        self.assertEqual(Counter((a['gesprek']>0,a['positief']>0) for a in start.values() if not a['gebruikersclub']),
                         {(False,False):138,(True,False):48,(True,True):356})

    def test_roles(self):
        for name in ('opening','opening/antwerp'):
            book=json.loads((old/name/'meting.json').read_text())
            with gzip.open(old/name/'waarnemingen.json.gz') as f:
                log=json.load(f)
            events=[e for e in log['rows'] if e[1]=='c211']
            moves=log['moves']
            if name.endswith('antwerp'):
                self.assertEqual(book['trainer'],'c211')
                self.assertFalse(events)
                self.assertFalse([x for x in moves if x[5]=='c211'])
                continue
            bids=[a for a in events if a[3]=='bod']
            positive=[a for a in events if a[3]=='positief']
            personal=[a for a in events if a[3]=='gesprek' and a[10] is not None]
            self.assertEqual((len(personal),len(positive),len(set(a[2] for a in positive)),len(bids)),(51,17,13,3))
            winners=[]
            for item in bids:
                move,=[x for x in moves if x[2]==item[2]]
                self.assertGreaterEqual(move[1],item[0])
                self.assertEqual(move[7],'Transfervrij')
                winners.append((item[0],move[1],move[3],book['clubs'][move[5]]))
            self.assertEqual(winners,[(0,2,'Íñigo Vázquez','Southampton'),(2,2,'Lander Peeters','West Brom'),
                                      (3,3,'Bright Bello','Antwerp')])

    def test_coverage(self):
        self.assertEqual(Counter(a['groep'] for a in clubs.values()),{'geen gesprek':441,'geen akkoord':520,'positief':1759})
        for a in clubs.values():
            self.assertEqual(a['groep'],'positief' if a['akkoord'] else 'geen akkoord' if a['gesprek'] else 'geen gesprek')
            self.assertLessEqual(max(a['akkoord'],a['uniek']),a['gesprek'])
            self.assertEqual(a['aanwas'],a['huur']+a['koop']+a['vrij']+a['jeugd'])
            self.assertLessEqual(a['nieuw_fit'],a['fit_aanwas'])
            self.assertLessEqual(a['fit_aanwas'],min(a['fit17'],a['aanwas']))
        original=table('markt44-trechter',old)
        self.assertEqual(len({(q['seizoen'],q['club']) for q in original}),1088)
        for q in original:
            a=clubs[q['seizoen'],q['club']]
            self.assertEqual((a['gesprek'],a['akkoord'],a['koopbod']+a['vrij_bod'],a['fit17'],
                              a['aanwas']+a['voorcontract']-a['jeugd']),
                             tuple(q[k] for k in ('tot_17','ja_tot_17','koop_vrij_bod_tot_17',
                                                 'inzetbare_selectie','tot_17_aankomsten')))
        absent=[a for a in clubs.values() if not a['gesprek']]
        silent=[a for a in absent if not any(a[k] for k in
                'volg huurlijst buiten buiten_bod jeugdinteresse jeugdbod school koopbod vrij_bod'.split())]
        self.assertEqual((len(silent),sum(a['aanwas'] for a in silent),sum(a['voorcontract']>0 for a in silent)),(208,0,61))
        self.assertEqual((sum(a['aanwas']>0 for a in absent),sum(a['jeugdbod']>0 for a in absent)),(70,65))
        columns=['gesprek','akkoord','koopbod','vrij_bod']
        expected={'geen gesprek':([0,0,0,5],70,69),'geen akkoord':([69446,0,0,5],71,70),
                  'positief':([206194,68727,1115,1580],1575,1560)}
        for label,totals in expected.items():
            group=[q for q in clubs.values() if q['groep']==label]
            self.assertEqual(([sum(a[k] for a in group) for k in columns],
                              sum(a['aanwas']>0 for a in group),sum(a['nieuw_fit']>0 for a in group)),totals)
        special=[a for a in clubs.values() if a['akkoord']==25]
        self.assertEqual(len(special),21)
        self.assertEqual({a['naam']:a['huur'] for a in special if not a['koopbod']+a['vrij_bod']},
                         {'Estoril':1,'Union Berlin':3,'FC Barcelona':1,'Werder Bremen':1})

    def test_prior_offers(self):
        without=[a for a in clubs.values() if not a['akkoord'] and a['koopbod']+a['vrij_bod']]
        self.assertEqual((len(without),sum(a['koopbod'] for a in without),sum(a['vrij_bod'] for a in without)),(8,0,10))
        self.assertEqual((sum(a['vrij'] for a in without),sum(a['geactiveerd'] for a in without)),(8,10))
        self.assertEqual(sum(r['positief'] for r in cases if r['stap']=='Transfervrij'
                             and pair(r) in set(map(pair,without))),7)
        for a in without:
            rows=[q for q in cases if pair(q)==pair(a)]
            offers={(q['dag'],q['speler']) for q in rows if q['stap']=='free-proposal'}
            activated={(q['dag'],q['speler']) for q in rows if q['stap']=='afloopbod' and q['reden'].startswith('ext')}
            self.assertEqual(offers,activated)
            self.assertEqual(len(offers),a['vrij_bod'])
            self.assertEqual({d for d,_ in offers},{0})
            self.assertTrue(all((0,q['speler']) in offers for q in rows if q['stap']=='Transfervrij'))

    def test_shortfalls(self):
        short={key:a for key,a in clubs.items() if a['fit17']<5}
        supervision=table('toezicht')
        self.assertEqual(set(map(pair,supervision)),short.keys())
        paths=Counter()
        for key,a in short.items():
            rows=[r for r in supervision if pair(r)==key]
            self.assertEqual([r['moment'] for r in (rows[0],rows[-1])],['opening','registration'])
            self.assertEqual((rows[0]['fit'],rows[-1]['fit']), (a['fit_open'],a['fit17']))
            self.assertEqual((a['gesprek'],a['aanwas'],a['jeugdbod']),(0,0,0))
            changes=[(q['dag'],q['toezicht']) for i,q in enumerate(rows) if not i or q['toezicht']!=rows[i-1]['toezicht']]
            paths[tuple(changes)]+=1
        self.assertEqual(paths,{((0,6),):13,((0,4),(7,6)):3,((0,6),(7,5)):2})
        self.assertEqual(sum(r['jeugdinteresse']>0 for r in short.values()),11)
        self.assertEqual({r['naam']:r['volg'] for r in short.values() if r['volg']},{'FC Volendam':1968,'Portsmouth':2595})

    def test_antwerp(self):
        events=[q for q in cases if pair(q)==(6,'c211') and q['stap']=='negotiation']
        self.assertEqual(Counter(q['afwijzing'] for q in events),{'budget':5,'player':3})
        self.assertEqual((clubs[6,'c211']['gesprek'],clubs[6,'c211']['uniek'],clubs[6,'c211']['akkoord']),(8,5,0))
        self.assertEqual((clubs[7,'c211']['gesprek'],clubs[7,'c211']['akkoord']),(118,46))
        self.assertEqual([(r['dag'],r['stap']) for r in cases if pair(r)==(7,'c211') and r['stap'] in
                          ('free-proposal','Huur','Transfervrij')],[(5,'free-proposal'),(6,'Huur'),(7,'Transfervrij')])
        for name in ('vroeger','nieuwer'):
            rows=list(map(json.loads,(src/(name+'.jsonl')).read_text().splitlines()))
            build=meter.motor if name=='vroeger' else 'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'
            self.assertEqual({r['build'] for r in rows},{build})
            self.assertEqual({r['input'] for r in rows},{meter.motor})
            self.assertEqual({(r['id'],r['years']) for r in rows},{(q['speler'],y) for q in events for y in range(1,5)})
            self.assertEqual(Counter(r['reason'] for r in rows),{'budget':12,'player':8})
            self.assertFalse(any(q['accepted'] for q in rows))
            self.assertTrue(all('jaarafrekening' in q['problem'] for q in rows if q['reason']=='budget'))


if __name__=='__main__':
    unittest.main()
