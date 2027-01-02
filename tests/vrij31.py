"""Controleer de onderbouwing van H-031 zonder spelwereld of uitgepakte ZIP."""
from collections import Counter
import csv
from hashlib import sha1
import json
import math
from pathlib import Path
import sys
import unittest

ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'docs/meting-3.0'
sys.path.insert(0,str(ROOT/'tools'))
from vrij31 import final_activity,decision,combine


def records(path):
    with path.open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter=';'))


def key(q):
    return q['S'],q['id'],q['speler']


class Vrij(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows=records(BASE/'vrij31/vrij.csv')
        cls.sample=[q for q in cls.rows if q['groep']=='uitspraak zonder duel']

    def test_herkomst(self):
        def blob(p):
            x=(ROOT/p).read_bytes()
            return sha1(b'blob '+str(len(x)).encode()+b'\0'+x).hexdigest()
        # Dezelfde overgenomen totalen in twee vormen, geen onafhankelijke nameting.
        self.assertEqual(blob('docs/archief/planning-2.43.md'),'2ad8d7fbf6abffeb9de52de4b1b2dc4c2692e6f5')
        self.assertEqual(blob('tools/referentie43.py'),'4e0ff5c3fba6dbae8582f3a74d259d4856ad3848')
        line=next(x for x in (BASE/'AE.md').read_text(encoding='utf-8').splitlines() if '42 wensen' in x)
        self.assertIn(line,(ROOT/'tools/referentie43.py').read_text(encoding='utf-8'))
        self.assertIn('één ontbrekend verzoek',line)
        self.assertEqual(16+15+8+2,41)
        self.assertEqual(41+1+18+1,61)

    def test_alle_jaargangen(self):
        self.assertEqual(len(self.rows),len(set(map(key,self.rows))))
        self.assertEqual(len({q['speler'] for q in self.rows}),1081)
        self.assertEqual(Counter(int(q['S']) for q in self.rows),
                         dict(enumerate([6,45,112,188,180,196,173,152,180,145],1)))
        self.assertEqual(Counter(q['slotduur'] for q in self.rows),{'1':1365,'2':10,'3':2})
        scopes={key(q):q['groep'] for q in records(BASE/'overgang/registraties.csv')
                if q['overgang'] in ('vrij','vrij_lopend')}
        self.assertEqual(scopes,{key(q):q['groep'] for q in self.rows if q['groep']})
        self.assertEqual(Counter(scopes.values()),
                         {'uitspraak zonder duel':32,'uitspraak met duel':6,'zonder duel, geen uitspraak':3})
        self.assertEqual(sum(q['afloop']=='insolvent' and q['slotduur']=='1' for q in self.rows),32)
        self.assertTrue(all(q['afloop']=='insolvent' for q in self.rows if q['slotduur']!='1'))
        self.assertTrue(all(q['afloop']!='insolvent' for q in self.sample))

    def test_afweging_en_afloop(self):
        for q in self.rows:
            slot=q['laatste_dag']=='172'
            self.assertEqual(slot,q['slotduur']=='1')
            overleg=q['laatste_ronde']=='172'
            self.assertEqual(overleg,slot and q['afweging'] in ('behoud','voorwaardelijk'))
            if overleg:
                self.assertEqual(q['plan'],'False')
                self.assertEqual(int(q['bereid']),sum(int(q[k]) for k in ('negotiation','signing','policy','funding')))
            if not q['planronden'] or q['planronden']=='0':
                self.assertFalse(any(q[k] for k in ('bereid','plan','laatste_ronde','funding','exit')))
        matrix=Counter((q['afloop'],q['afweging'] if q['laatste_dag']=='172' else '-') for q in self.rows)
        labels=('vertrek','voorwaardelijk','behoud','vrijgeven','-')
        for k,values in [('refusedRole',[654,29,30,1,0]),('noDeal',[16,10,327,33,0]),
                         ('notNeeded',[2,1,60,170,0]),('insolvent',[31,0,1,0,12])]:
            self.assertEqual([matrix[k,label] for label in labels],values)
        self.assertEqual(sum(int(q['wegingen'])for q in self.rows),64518)
        self.assertEqual(sum(int(q['planronden'])for q in self.rows),23726)
        self.assertEqual(sum(int(q['plannen'])>0 for q in self.rows),180)

    def test_herstel_is_geen_administratieve_sluiting(self):
        self.assertEqual(Counter(q['slotstatus'] for q in self.rows),{'open':924,'paused':17,'closed':54,'':382})
        self.assertEqual(Counter(q['slotverzoek']for q in self.rows),{'Transfer':922,'Verhuur':2,'':453})
        self.assertEqual(Counter(q['bij_afrekening']for q in self.rows),
                         {'':1238,'opgelost':114,'nieuw':19,'gewijzigd':6})
        self.assertEqual(sum(int(q['afgesloten_bij_vertrek'])for q in self.rows),846)
        self.assertEqual(sum(q['afloop']=='refusedRole' and q['bij_afrekening']=='opgelost'for q in self.rows),62)
        self.assertTrue(all(q['afgesloten_bij_vertrek']=='0'for q in self.rows if q['bij_afrekening']=='opgelost'))
        self.assertEqual(final_activity({'berichten':[['Vertrekwens afgerond','Vertrokken bij de club']]}),('','',1))
        self.assertEqual(final_activity({'berichten':[['Vertrekwens','Degradatie'],
                         ['Vertrekwens afgerond','Vertrokken bij de club']]}),('nieuw','Degradatie',1))
        self.assertIsNone(decision({}))
        with self.assertRaises((AssertionError,KeyError)):
            final_activity({'berichten':[['Onbekend','']]})
        with self.assertRaises(AssertionError):
            combine({(1,'c0','p0'):{}},[])

    def test_vergelijkbare_groep(self):
        self.assertEqual(Counter(q['afloop'] for q in self.sample),{'refusedRole':26,'noDeal':5,'notNeeded':1})
        hold=[q for q in self.sample if q['afweging']=='behoud']
        leave=[q for q in self.sample if q['afweging']=='vertrek']
        self.assertEqual((len(hold),len(leave)),(8,24))
        self.assertEqual(Counter(q['slotreden']for q in leave),
            {'Achterstallig spelersloon':13,'Te weinig minuten':8,'Gemiste afspraak · Promotie dit seizoen':3})
        self.assertTrue(all(q['slotstatus']=='open' and q['geen_verlenging']=='True' for q in leave))
        self.assertEqual(sum(q['slotstatus']=='open' for q in hold),3)
        self.assertTrue(all(q['laatste_ronde']=='172' and int(q['bereid'])>0 for q in hold))
        self.assertEqual(sum(int(q['bereid']) for q in hold),183)
        self.assertEqual(sum(int(q['funding'])>0 for q in hold),7)
        self.assertEqual(sum(int(q['plannen']) for q in self.sample),0)
        self.assertEqual(sum(int(q['planronden'])>0 for q in self.sample),15)
        siem=next(q for q in hold if q['naam']=='Siem Veenstra')
        self.assertEqual([siem[k]for k in ('afloop','policy','funding','week_euro')],['notNeeded','3','33','265'])

    def test_santoro(self):
        q,=[q for q in self.rows if key(q)==('10','c20','p1c0weu8-3')]
        self.assertEqual([q[k]for k in ('naam','afweging',
                          'slotverzoek','slotstatus','bij_afrekening','afloop')],
                         ['Domenico Santoro','behoud','','','','refusedRole'])
        result=json.loads((BASE/'vrij31/santoro.json').read_text(encoding='utf-8'))
        self.assertEqual(result['bewaard'],result['herhaling'])
        self.assertEqual(result['herhaling'],'2cbc379ada3a54063552c4e31bb05abaac5ad35d2941863c7b6cac0f8203a53e')
        first,second=result['waarnemingen']
        self.assertEqual([first['omvang'],second['omvang']],[8,5])
        self.assertEqual([round(x['loon']*1000)for x in (first,second)],[15849,10063])
        for r in (first,second):
            self.assertEqual(round(r['achterstand']*1000),119649)
            self.assertFalse(r.get('verzoek') or r.get('status') or r['hard'])
            self.assertAlmostEqual(r['payment'],math.log1p(r['achterstand']/r['loon'])*r['factor'])
        self.assertLess(first['pressure'],3)
        self.assertGreater(second['pressure'],3)
        self.assertLess(second['pressure']-second['payment']+first['payment'],3)


if __name__=='__main__':
    unittest.main()
