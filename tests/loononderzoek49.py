"""Herberekeningen zonder een nieuwe carrière te simuleren.

python3 tests/loononderzoek49.py UIT [basis48|proef35] controleert echte
regels en desgewenst ook de eerder gerapporteerde individuele verlengingen.
"""
import csv
from collections import Counter,defaultdict
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
import sys
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from loongeneratie49 import payment_range,change,rounded
from contractuitleg49 import money,matchpay,clauses

args=sys.argv[1:]
base=Path(args[0]) if args else None
original=args[1]if len(args)>1 else None


def records(path):
    with path.open(encoding='utf-8-sig')as f:
        return list(csv.DictReader(f,delimiter=';'))


class TestCalculation(unittest.TestCase):
    def test_loon_en_duur(self):
        old={'A':(1000,10),'B':(1500,10),'C':(800,8)}
        new={'A':(1200,12),'B':(400,5),'D':(900,10)}
        c=change(old,new)
        self.assertEqual(c,dict(loondaling=-350,loonstijging=0,tijd=-550,instroom=900,uitstroom=-800))

    def test_huur_en_loonstijging(self):
        c=change({'A':(200,2)},{'A':(180,Fraction(3,2))})
        self.assertEqual(c['loonstijging'],30)
        self.assertEqual(c['tijd'],-50)
        self.assertEqual(sum(c.values()),-20)

    def test_een_gezamenlijke_factuur(self):
        self.assertEqual(payment_range(400,1000,910,60,60),(250,400))
        self.assertEqual(payment_range(900,1000,910,60,60),(750,850))
        self.assertEqual(payment_range(400,1000,1060,60,60),(400,400))
        self.assertEqual(payment_range(400,1000,0,60,0),(0,0))
        self.assertEqual(payment_range(1000,1000,900,60,0),(840,900))

    def test_premies_twee_huurduels(self):
        games=[['club',80,19.999,1,80,0,0,'club'],['huur',80,20,1,80,2,55,'club'],
               ['huur',81,2,1,80,1,12,'club'],['club',82,40,1,80,2,90,'club']]
        new={'appearance':31,'goal28':12}
        old={'appearance':40,'goal28':1}
        row=matchpay(games,'club',80,82,new,old)
        self.assertEqual(row['premieduels'],3)
        self.assertEqual(row['waarvan_uitgeleend'],2)
        self.assertEqual(row['betaalde_wedstrijdpremie'],67000)
        self.assertEqual(row['berekende_wedstrijdpremie'],67000)
        self.assertEqual(row['oude_voorwaarden_bij_dezelfde_inzet'],43000)
        self.assertIsNone(matchpay([games[0][:5]],'club',80,82,new,old)['betaalde_wedstrijdpremie'])

    def test_oude_en_nieuwe_bron(self):
        signed=dict(appearance=3,goal28=1,title28=0,europe28=0,promotion=0,adjust=False,extend=False)
        old={**signed,'appearance':1}
        job={'terms':old}
        self.assertEqual(clauses({},None),(None,None,'onbekend'))
        self.assertEqual(clauses({},job),(old,None,'tussenstand'))
        self.assertEqual(clauses({'terms49':signed,'previousTerms49':old},job),(signed,old,'ondertekening'))
        with self.assertRaises(AssertionError):
            clauses({'terms49':{},'previousTerms49':old},job)

    def test_afronding(self):
        self.assertEqual(rounded(Fraction(3,2)),2)
        self.assertEqual(rounded(Fraction(14,10)),1)
        self.assertEqual(money(3.127),3127)
        self.assertEqual(payment_range(Fraction(1,2),1,1,0,0),(0,1))
        self.assertEqual(payment_range(Fraction(1,2),0,0,0,0),(0,0))



PUBLISHED=ROOT/'docs/meting-3.0/markt/loon'


class TestPublished(unittest.TestCase):
    def test_onderliggende_verlengingen(self):
        rows=records(PUBLISHED/'loonoverzicht.csv')
        split=records(PUBLISHED/'loonverschil.csv')
        self.assertEqual(len(rows),6)
        for t in rows:
            cases=[r for r in split if r['reeks']==t['reeks']and r['jaar']==t['jaar']and r['maatstaf']=='totaal']
            self.assertEqual({r['loon']for r in cases},{'gelijk','lager','hoger'})
            for k,name in [('aantal','akkoorden'),('voor','alle_voor'),('na','alle_na'),('verschil','verschil'),
                           ('premie_onbekend','variabel_onbekend')]:
                self.assertEqual(sum(int(r[k])for r in cases),int(t[name]))
            self.assertEqual(int(t['werkrelaties'])+int(t['herhaald']),int(t['akkoorden']))
            self.assertEqual(int(t['na'])-int(t['voor']),int(t['verschil']))
        refusals=records(PUBLISHED/'afgewezen.csv')
        self.assertEqual(len(refusals),44)
        for x in refusals:
            self.assertLess(int(x['nieuw_jaar']),int(x['oud_jaar']))
            self.assertGreater(int(x['verschil_geweigerd_jaarloon']),0)
            self.assertTrue(x['afgewezen_reden'])
        self.assertEqual(Counter(x['jaar']for x in refusals),Counter({
            x['jaar']:int(x['hoger_onvoldoende_dekking'])for x in split
            if x['loon']=='lager'and x['reeks']=='controle68'and x['maatstaf']=='totaal'}))

    def test_tegenproeven(self):
        rows=records(PUBLISHED/'loonkeuzes.csv')
        keys=set()
        for x in rows:
            key=x['reeks'],x['jaar'],x['dag'],x['vergelijking']
            self.assertNotIn(key,keys)
            keys.add(key)
            both=int(x['beide'])
            self.assertEqual(both,sum(int(x[k])for k in ('lager','hoger','gelijk')))
            self.assertLessEqual(both,int(x['beschikbaar']))
            self.assertLessEqual(int(x['beschikbaar']),int(x['ondertekend']))
            self.assertLessEqual(int(x['waarvan_lager_bij_acceptatie']),both)
        self.assertEqual(len(keys),56)

    def test_boekjaren(self):
        self.check_years(PUBLISHED,4)

    def test_tweede_meetreeks(self):
        self.check_years(PUBLISHED/'controle121',2)

    def check_years(self,path,years):
        billed=records(path/'looncontrole.csv')
        self.assertEqual(len(billed),272*years)
        yrs=records(path/'loonloop.csv')
        cohorts=records(path/'loongeneraties.csv')
        self.assertEqual({int(x['jaar'])for x in yrs if x['meetwijze']=='alle'},set(range(1,years+1)))
        for t in (x for x in yrs if x['meetwijze']=='alle'):
            rows=[r for r in billed if r['jaar']==t['jaar']]
            self.assertEqual(len({x['id']for x in rows}),272)
            for x in rows:
                self.assertEqual(x['geboekt'],x['berekend'])
                self.assertEqual(int(x['geboekt'])+int(x['beginschuld']),
                                 int(x['betaald'])+int(x['eindschuld'])+int(x['boedel']))
            for field in ('geboekt','betaald','beginschuld','eindschuld','boedel','spelers','oud_min','oud_max'):
                self.assertEqual(sum(int(x[field])for x in rows),int(t[field]))
            for by in {x['meetwijze']for x in cohorts}:
                groups=[x for x in cohorts if x['jaar']==t['jaar']and x['meetwijze']==by]
                self.assertLessEqual(sum(int(x['betaald_min'])for x in groups)+int(t['oud_min']),int(t['betaald']))
                self.assertGreaterEqual(sum(int(x['betaald_max'])for x in groups)+int(t['oud_max']),int(t['betaald']))

@unittest.skipUnless(base,'Geef de uitgewerkte meting mee')
class TestActual(unittest.TestCase):
    def test_vast_en_looptijd(self):
        group=defaultdict(list)
        for x in records(base/'verlengingen.csv'):
            self.assertEqual(int(x['nieuw_jaar'])-int(x['oud_jaar']),int(x['verschil']))
            self.assertEqual(int(x['nieuwe_seizoenen']),
                int(x['nieuw_jaar'])*(int(x['looptijd_nieuw'])-int(x['looptijd_oud'])))
            before=int(x['voorheen'])+int(x['tekengeld'])+int(x['nieuwe_seizoenen'])+int(x['op_resterende_duur'])
            self.assertLessEqual(abs(before-int(x['contractwaarde'])),1)
            self.assertTrue(x['rol_oud']and x['rol_nieuw'])
            group[x['jaar'],x['speler'],x['club']].append(x)
            if x['berekende_wedstrijdpremie']:
                self.assertEqual(x['betaalde_wedstrijdpremie'],x['berekende_wedstrijdpremie'],x)
            if x['inzetpremie']:
                self.assertEqual(int(x['verdiend_bij_de_club']),int(x['inzetpremie'])*int(x['inzet_minimaal_twintig']))
        for seq in group.values():
            self.assertEqual(sum(int(x['eerste'])for x in seq),1)
            self.assertEqual(sum(int(x['laatste'])for x in seq),1)
            self.assertEqual(int(seq[-1]['nieuw_jaar'])-int(seq[0]['oud_jaar']),sum(int(x['verschil'])for x in seq))

    def test_beginschalen(self):
        rows=records(base/'beginlonen.csv')
        for x in rows:
            if x['kenmerk']!='totaal':
                continue
            for key in ('leeftijd','niveau','klasse','vaste rol','generatie','duur'):
                xs=[r for r in rows if r['opening']==x['opening'] and r['kenmerk']==key]
                for field in ('spelers','feitelijk','nieuwe_inschatting','behoud_rol'):
                    self.assertEqual(sum(int(r[field])for r in xs),int(x[field]))

    def test_betaalde_bedragen(self):
        if not (base/'looncontrole.csv').exists():
            self.skipTest('Geen volledige betalingsreeks in deze doorsnede')
        by=defaultdict(list)
        for x in records(base/'loonopbouw.csv'):
            by[x['jaar'],x['id']].append(x)
        paid={}
        for x in records(base/'looncontrole.csv'):
            cost=int(x['geboekt'])
            payment=int(x['betaald'])
            self.assertEqual(cost,int(x['berekend']))
            self.assertEqual(payment,cost+int(x['beginschuld'])-int(x['eindschuld'])-int(x['boedel']))
            parts=by[x['jaar'],x['id']]
            self.assertLessEqual(abs(sum(float(q['contractueel'])for q in parts)-cost),.50001)
            self.assertLessEqual(sum(int(q['betaald_min'])for q in parts)+int(x['oud_min']),payment)
            self.assertGreaterEqual(sum(int(q['betaald_max'])for q in parts)+int(x['oud_max']),payment)
            k=x['id']
            if k in paid:
                change=sum(float(x[col])for col in ('loonstijging','loondaling','tijd','instroom','uitstroom','betaling_mutatie','afronding'))
                self.assertAlmostEqual(payment-paid[k],change,places=4)
            paid[k]=payment

    @unittest.skipUnless(original,'Geen vergelijking met een eerder verslag')
    def test_eerder_verslag(self):
        doc=ROOT/'docs/meting-3.0/markt'/(original+'-verlengingen.csv')
        old=records(doc)
        def number(x):
            return int(Decimal(x.replace(',','.')))
        originals=Counter((x['speler'],x['club'],x['dag'],number(x['oud_weekloon'])*52,number(x['nieuw_weekloon'])*52,
                          number(x['tekenpremie']),x['oud_contract'],x['nieuw_contract'],x['rol']) for x in old if x['club'].startswith('c'))
        made=Counter((x['speler'],x['club'],x['dag'],int(x['oud_jaar']),int(x['nieuw_jaar']),
                      int(x['tekengeld']),x['looptijd_oud'],x['looptijd_nieuw'],x['rol_nieuw']) for x in records(base/'verlengingen.csv'))
        self.assertEqual((len(originals-made),len(made-originals)),(0,0))


if __name__=='__main__':
    unittest.main(argv=[sys.argv[0]])
