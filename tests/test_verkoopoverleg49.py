"""Kleine tegenproeven op de telling van een stille verkooplijst."""
import csv
from pathlib import Path
from unittest import TestCase
from tools.verkoopoverleg49 import analyse, decision


class SaleReviewTests(TestCase):
    def setUp(self):
        def event(day, kind, **data):
            return dict(year=1, club='a', player='p', day=day, event=kind, **data)
        self.terms=dict(years=2, weekly=1.5, role=3, signing=0)
        self.cases=[event(0,'renewal',accepted=False,review={'funding':2,'exit':1}),
                    event(5,'retention',listed=True,retain=True),
                    event(26,'renewal',listed=True,accepted=True,**self.terms),
                    event(26,'signed',prior='a',**self.terms)]
        self.event=event

    def test_only_same_employer_on_either_side_of_first_observation(self):
        for kind, field in [('pre-offer','prior'),('transfer-proposal','prior'),('international-offer','from')]:
            rows=self.cases.copy()
            rows.insert(1,self.event(1,kind,**{field:'a'}))
            rows.insert(3,self.event(12,kind,**{field:'a'}))
            rows.insert(4,self.event(12,kind,**{field:'b'}))
            rows.append(self.event(27,kind,**{field:'a'}))
            record,=analyse(rows)
            self.assertEqual((record['biedingen'],record['gezien'],record['gelijk']),(2,5,1))
            self.assertEqual(record['eerdere_toets'],'funding+exit')

    def test_no_extra_day_for_multiple_checks_or_early_rival(self):
        self.cases[0]['rivals']=[['other',0,1]]
        self.cases.insert(-1,dict(self.cases[-2]))
        record,=analyse(self.cases)
        self.assertEqual((record['rivalen'],record['gesprekken'],record['toetsdagen']),(1,2,2))
        self.assertEqual(decision(dict(self.cases[0],review={'refused':1})),'refused')

    def test_signing_requires_employer_date_and_all_terms(self):
        for key in ['day','years','weekly','role','signing']:
            rows=self.cases[:-1]+[dict(self.cases[-1])]
            rows[-1][key]+=1
            self.assertEqual(next(analyse(rows))['gelijk'],0,key)
        self.cases[-1]['prior']='other'
        self.assertEqual(next(analyse(self.cases))['gelijk'],0)

    def test_reconcile_years_and_players(self):
        folder=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/verkoopoverleg'
        def read(name):
            with (folder/name).open(encoding='utf-8-sig') as source:
                return list(csv.DictReader(source,delimiter=';'))
        cases=read('handtekeningen.csv')
        self.assertEqual(len({(r['seizoen'],r['club'],r['speler']) for r in cases}),396)
        self.assertEqual(len({r['speler'] for r in cases}),369)
        self.assertTrue(all(int(r['later'])>0 and r['gelijk']=='1' and r['rivalen']==r['biedingen']=='0'
                            and r['ondertekend']==r['laatste_dag'] for r in cases))
        years=read('overleg.csv')
        self.assertEqual([int(r['seizoen']) for r in years],list(range(1,10)))
        for y in years:
            s=[r for r in cases if r['seizoen']==y['seizoen']]
            self.assertEqual(len(s),int(y['zelfde_voorwaarden']))
            self.assertEqual(sum(r['eerdere_toets'] not in ('','mogelijk') for r in s),int(y['eerder_mislukt']))
            self.assertEqual(sum(int(r['toetsdagen'])>1 for r in s),int(y['meerdere_toetsdagen']))
