"""Hercontrole H-012 en H-030 op de compacte jaarstanden en het inschrijfregister."""
import csv
import json
from collections import Counter
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

root=Path(__file__).resolve().parents[1]
src=root/'docs/meting-3.0/overgang'
sys.path.insert(0,str(root/'tools'))
import krimp49 as meter
import jaargrens49 as bridge


def table(k,folder=src):
    with (folder/(k+'.csv')).open(encoding='utf-8-sig',newline='') as f:
        return [{k:int(v) if v and v.isdigit() else v for k,v in q.items()} for q in csv.DictReader(f,delimiter=';')]


def total(rows,keys):
    return [sum(r[k] for r in rows) for k in keys.split()]


def key(row):
    return row['S'],row['id']


book=table('werkgevers')
people=table('registraties')
full=table('Inschrijving',src.parent/'duur121')
states=list(map(json.loads,(src/'register121.jsonl').read_text().splitlines()))
new=json.loads((src/'venster257.json').read_text())


class Occupancy(unittest.TestCase):
    def test_AE(self):
        rows=table('jaargrensAE')
        bridge.check_history(rows)
        self.assertEqual(total(rows,'start eerder_weg erbij slot vrij voorcontract pensioen uit in opening boedel'),
                         [127,14,10,123,61,10,3,74,0,49,47])
        self.assertEqual({q['club']:q['erbij'] for q in rows if q['erbij']},
                         {'Boavista':4,'VVV-Venlo':4,'FC Dordrecht':1,'Deinze':1})
        self.assertEqual({q['club'] for q in rows if q['pensioen']},{'Boavista','Amarante','Tubize'})
        self.assertEqual({q['club'] for q in rows if q['opening']!=q['boedel']},{'Boavista'})
        # Zelfde clubs en uitspraakjaren als de koppeling met de echte AE-opening.
        old=src.parent/'voorgeschiedenis-27'
        first=table('AE-eerste',old)
        self.assertEqual(len({q['id'] for q in first}),17)
        self.assertCountEqual([(q['club'],q['S']+1) for q in rows],
                              [(q['club'],q['uitspraak']) for q in first])
        self.assertCountEqual([(q['club'],q['uitspraak']) for q in table('AE-herhaald',old)],
                              [('Tubize',10),('Deinze',10)])
        # 75 aanvankelijk aflopend, 7 verkocht, 3 verlengd, 65 vertrokken.
        # Van de tien spelers die er op dag 172 bij waren vertrokken er negen.
        start,left,added,slot,lost,opening=total(rows,'start eerder_weg erbij slot uit opening')
        rest=start-75-(left-7)
        self.assertEqual(rest,45)
        self.assertEqual((75-7)+rest+added,slot)
        self.assertEqual((75-7-3)+9,lost)
        self.assertEqual(rest+3+added-9,opening)
        self.assertEqual(total(rows,'boedel')[0]+7+7,61)
        # De totalen blijven gelijk wanneer één aanwinst bij de verkeerde
        # club wordt opgenomen. De afzonderlijke saldi moeten dit afwijzen.
        bad=[dict(q) for q in rows]
        bad[1]['erbij']-=1
        bad[4]['erbij']+=1
        self.assertEqual(total(bad,'erbij'),[added])
        with self.assertRaisesRegex(AssertionError,'Boavista'):
            bridge.check_history(bad)
        # Eén extra uit en één in bij hetzelfde eindsaldo strijdt met de bron.
        extra=[dict(q) for q in rows]
        for k in ('vrij','uit','in'):
            extra[0][k]+=1
        with self.assertRaisesRegex(AssertionError,'Virton'):
            bridge.check_history(extra)

    def test_day_zero(self):
        rows=table('vanaf-opening121')
        annual=rows[:10]
        categories=rows[10:]
        self.assertEqual([q['S'] for q in annual],list(range(1,11)))
        self.assertEqual({q['groep'] for q in categories},
                         {'uitspraak zonder duel','uitspraak met duel','zonder duel, geen uitspraak','overige'})
        for k in rows[0].keys()-{'S','groep'}:
            self.assertEqual(total(annual,k),total(categories,k),k)
        for q in rows:
            if q['S']=='alles':
                subset=[p for p in book if (p['vervolg'] or 'overige')==q['groep']]
            else:
                subset=[p for p in book if p['S']==q['S']]
            self.assertEqual([len(subset),*total(subset,'ingeschreven slot uit binnen opening')],
                             [q[k] for k in ('clubs','inschrijving','slot','uit','binnen','opening')])
            self.assertEqual(q['start']-q['tot17_uit']+q['tot17_in'],q['inschrijving'])
            self.assertEqual(q['start']-q['eerder_weg']+q['erbij'],q['slot'])
            self.assertEqual(q['aflopend'],q['afl_weg172']+q['afl_uit']+q['afl_blijft'])
            self.assertEqual(q['erbij'],q['erbij_op17']+q['erbij_na17'])
            self.assertEqual(q['erbij'],q['erbij_uit']+q['erbij_blijft'])
            self.assertEqual(q['erbij_na17']+q['terug_na17'],total(subset,'na17_in')[0])
            self.assertEqual(q['uit'],q['afl_uit']+q['erbij_uit']+q['overig_uit'])
        self.assertEqual([q['start'] for q in annual],[2397]+[q['opening'] for q in annual[:-1]])

        self.assertEqual(total(annual,'start tot17_uit tot17_in eerder_weg erbij slot'),
                         [26034,2931,3855,4619,6975,28390])
        self.assertEqual(total(annual,'aflopend afl_weg17 afl_weg172 afl_uit afl_blijft'),
                         [9774,1108,1650,3081,5043])
        self.assertEqual(total(annual,'erbij_op17 erbij_na17 terug_na17 erbij_uit erbij_blijft overig_uit'),
                         [3260,3715,384,2373,4602,408])
        group=[q for q in categories if q['groep']=='uitspraak zonder duel']
        self.assertEqual(total(group,'start eerder_weg erbij slot aflopend afl_weg172 afl_uit afl_blijft'),
                         [102,6,5,101,58,5,49,4])
        self.assertEqual(total(group,'erbij_uit overig_uit uit binnen opening'),[5,2,56,0,45])

    def test_early_changes(self):
        changes=table('aanloop121')
        self.assertEqual(len(changes),11)
        index={(*key(p),p['speler']):p for p in people if p['groep']=='uitspraak zonder duel'}
        self.assertEqual(len({(*key(p),p['speler']) for p in changes}),11)
        for q in changes:
            k=(*key(q),q['speler'])
            if q['duur17'] or q['duur172']:
                p=index[k]
                self.assertEqual((q['naam'],q['duur17'],q['duur172'],q['nieuw_jaar']),
                                 (p['naam'],p['contract'] if p['ingeschreven'] else '',
                                  p['slotduur'] if p['slot'] else '',p['openingduur'] if p['opening'] else ''))
            else:
                self.assertNotIn(k,index)
        self.assertEqual({q['naam'] for q in changes if q['duur0'] and not q['duur17']},
                         {'Elias Verstraete','Kenneth Kerk','Sidny Brito'})
        self.assertEqual({(q['naam'],q['duur17']) for q in changes if q['duur0']==1 and q['duur17']},
                         {('Kyle Bouchard',2),('Boubacar Kapuadi',3)})
        at_close=[q for q in changes if not q['duur0'] and q['duur172']]
        self.assertEqual(len(at_close),5)
        self.assertTrue(all(q['S']==4 and q['club']=='Vitesse' and q['duur172']==1 and
                            not q['nieuw_jaar'] for q in at_close))
        self.assertEqual({q['naam'] for q in at_close if not q['duur17']},{'Serge Sacko'})
        self.assertEqual([q['markt'] for q in changes if q['naam']=='Florian Brandon'],
                         ['2 c33 → c26 / 20 c26 → c16'])

    def test_changed_registry(self):
        # Gelijke totalen volstaan niet. Een ander persoonsregister of een
        # andere contracttelling bij de inschrijving moet worden opgemerkt.
        with TemporaryDirectory() as work:
            fresh=Path(work)/'register.jsonl'
            window=Path(work)/'venster.json'
            changed=states.copy()
            changed[10]=dict(changed[10], registry=states[8]['registry'])
            fresh.write_text(''.join(json.dumps(q)+'\n' for q in changed))
            with self.assertRaises(AssertionError):
                bridge.compare_reader(fresh,src/'venster257.json')
            update=json.loads((src/'venster257.json').read_text())
            update['rows'][7]['aflopend']+=1
            window.write_text(json.dumps(update))
            with self.assertRaises(AssertionError):
                bridge.compare_reader(src/'register121.jsonl',window)

    def test_sources(self):
        self.assertEqual([(r['year'],r['day']) for r in states],
                         [(y,d) for y in range(1,11) for d in (0,172)]+[(11,0)])
        self.assertEqual(len(set(q['source'] for q in states)),21)
        self.assertEqual(len(set(q['registry'] for q in states)),21)
        self.assertEqual(set(q['input'] for q in states),{'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'})
        self.assertEqual({q['build'] for q in states+new['standen']},{'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f'})
        self.assertEqual(len({q['storage'] for q in states+new['standen']}),1)
        self.assertTrue(all(q['valid'] for q in states+new['standen']))
        self.assertEqual(sum(r['totals']['club'] for r in states),57011)
        self.assertEqual(sum(r['totals']['vrij'] for r in states),4355)
        self.assertEqual(sum(states[-1]['totals'].values()),10663)
        seen=set()
        for r in states:
            for pid,y in r['retired']:
                self.assertEqual(y,r['year']-int(r['day']==0))
                self.assertNotIn(pid,seen)
                seen.add(pid)
            self.assertEqual(len(seen),r['totals'].get('gestopt',0))
        self.assertEqual(len(seen),6223)
        self.assertEqual(sum(len(meter.arrival(q)) for q in states),2220)
        # Een beëindigde jeugdopleiding valt hier al vóór de slotstand.
        with (src.parent/'duur121/minuten.jsonl').open() as f:
            view=list(map(json.loads,f))
        for q in view:
            first,last=states[2*q['year']-2:2*q['year']]
            def active(snapshot):
                return sum(v for k,v in snapshot['totals'].items() if k!='gestopt')
            self.assertEqual((q['registry'],q['closing']),(active(first),active(last)))
            self.assertEqual(q['registry']+q['firstClass']-len(q.get('left',[])),q['closing'])
        self.assertEqual([p for q in view for p in q.get('left',[])],[dict(id='p1z0pkvq-2',name='Boubacar Dieng',day=1,school='c170')])
        self.assertEqual([(q['year'],pid) for q in states if q['day']==172 for pid,_ in q['retired']],[(10,'p1z0pkvq-2')])

    def test_duplicate_and_missing(self):
        # Een vrije speler mag niet tegelijk onder contract staan.
        first=dict(day=0,clubs={'c0':{'roster':[dict(id='x',contract=2)]}},academy42=[],
                   external42=[],freeRegistration42=[dict(id='x')])
        current=dict(day=0,year=1,retired=[],totals={'club':1},registry='onjuist')
        with self.assertRaisesRegex(AssertionError,'vrij'):
            meter.census(first,current,set())
        first['freeRegistration42']=[]
        with self.assertRaisesRegex(AssertionError,'gestopt'):
            meter.census(first,current,{'x'})
        with self.assertRaises(AssertionError):
            meter.census(first,current,set())
        with self.assertRaises(AssertionError):
            meter.arrival({'pre':[['x','free','c0','Transfervrij'],['x','free','c1','Transfervrij']]})

    def test_ledger(self):
        self.assertEqual(len(book),2720)
        self.assertEqual(len(set(map(key,book))),len(book))
        reference={(q['jaar'],q['club']):q for q in full}
        self.assertEqual(set(reference),set(map(key,book)))
        for r in book:
            y,t=key(r)
            current=reference[y,t]
            self.assertEqual((r['ingeschreven'],r['fit']),(current['selectie17'],current['fit17']))
            self.assertEqual(r['ingeschreven']-r['na17_uit']+r['na17_in'],r['slot'])
            self.assertEqual(r['slot']-r['uit'],r['zelfde'])
            self.assertEqual(r['zelfde']+r['binnen'],r['opening'])
            self.assertEqual(r['binnen'],r['in_voorcontract']+r['in_terug']+r['in_herstart'])
            self.assertEqual(r['uit'],r['uit_vrij']+r['vrij_lopend']+r['uit_voorcontract']+r['uit_gestopt']+r['uit_terug'])
            self.assertEqual(r['aflopend'],r['verkocht']+r['ander_vertrek']+r['afl_weg_bij_wissel']+r['afl_blijft'])
            self.assertEqual(r['uit'],r['afl_weg_bij_wissel']+r['nieuw_weg']+r['overig_weg'])
            self.assertEqual(r['nieuw_weg']+r['nieuw_blijft'],r['na17_in'])
            if y==10:
                self.assertEqual([r[k] for k in ('tot17_uit','tot17_in','volgend','fit_volgend')],['']*4)
            else:
                nxt=reference[y+1,t]
                self.assertEqual((r['opening'],r['tot17_uit'],r['tot17_in'],r['volgend'],r['fit_volgend']),
                                 (nxt['selectie_open'],nxt['vertrokken'],nxt['instroom'],nxt['selectie17'],nxt['fit17']))
                self.assertEqual(r['volgend'],r['opening']-r['tot17_uit']+r['tot17_in'])
        for q in states[1:]:
            field='slot' if q['day']==172 else 'opening'
            self.assertEqual(sum(r[field] for r in book if r['S']==q['year']-int(not q['day'])),q['totals']['club'])
        self.assertEqual(total(book,'ingeschreven na17_uit na17_in slot uit zelfde binnen opening'),
                         [26958,2667,4099,28390,5862,22528,3696,26224])
        self.assertEqual(total(book,'aflopend verkocht ander_vertrek afl_weg_bij_wissel afl_blijft nieuw_weg nieuw_blijft'),
                         [5281,402,175,2973,1731,1198,2901])
        self.assertEqual(sum(0<r['binnen']==r['uit'] for r in book),423)
        self.assertEqual(total([r for r in book if r['S']==1],'aflopend afl_weg_bij_wissel afl_blijft afl_terug na17_in nieuw_blijft'),
                         [284,112,139,1,406,316])

    def test_preceding_registration(self):
        court,missing=meter.import_groups(src.parent/'tien121')
        targeted=[r for r in book if r['vervolg']]
        self.assertEqual({(q['S']+1,q['id']) for q in targeted},court.keys()|missing)
        self.assertEqual((len(targeted),len(people)),(21,142))
        self.assertEqual(len({(*key(p),p['speler']) for p in people}),len(people))
        for t in targeted:
            group=[p for p in people if key(p)==key(t)]
            self.assertTrue(all(p['groep']==t['vervolg'] for p in group))
            for field in ('ingeschreven','fit','slot','opening','volgend','fit_volgend'):
                self.assertEqual(t[field],sum(p[field] for p in group))
            self.assertEqual(t['aflopend'],sum(p['contract']==1 and not p['huurt_van'] for p in group))
            self.assertEqual(t['uit'],sum(p['slot'] and not p['opening'] for p in group))
            self.assertEqual(t['binnen'],sum(p['opening'] and not p['slot'] for p in group))
        subset=[r for r in targeted if r['vervolg']=='uitspraak zonder duel']
        self.assertEqual(len(subset),16)
        self.assertEqual(total(subset,'ingeschreven na17_uit na17_in slot uit binnen opening tot17_uit tot17_in volgend'),
                         [104,4,1,101,56,0,45,3,0,42])
        group=[q for q in people if q['groep']=='uitspraak zonder duel']
        self.assertEqual(Counter((q['eerder'],q['overgang']) for q in group if q['slot'] and not q['opening']),
                         {('aflopend','vrij'):31,('aflopend','gestopt'):10,('aflopend','voorcontract'):12,
                          ('nieuw bij slot','vrij'):1,('doorlopend','gestopt'):2})
        self.assertEqual({q['naam'] for q in group if q['eerder']=='aflopend' and q['opening']},
                         {'Lander Coppens','Paul Werner'})
        self.assertEqual({q['naam'] for q in group if q['eerder']=='nieuw bij slot'},{'Serge Sacko'})
        self.assertEqual({(q['naam'],q['bedrag']) for q in group if q['opening'] and not q['volgend'] and q['soort']=='Huur'},
                         {('Alessandro Martini',111000),('Riechedly Floranus',81000),('Ben White',409000)})
        # Spelers met dezelfde naam kunnen een verschillende route volgen.
        self.assertEqual({(p['speler'],p['slot'],p['overgang']) for p in group if p['naam']=='Hugo Martin'},
                         {('pirjtbo-3',1,'vrij'),('pj601yd-5',0,'')})
        transit,=[p for p in people if p['eerder']=='tijdelijk onderweg']
        self.assertEqual((transit['club'],transit['naam'],transit['getekend']),('Cádiz','Håkon Johnsen','26 in Huur c135'))

    def test_current(self):
        rows=new['rows']
        self.assertEqual(len({r['id'] for r in rows}),272)
        self.assertEqual([(q['year'],q['day']) for q in new['standen']],[(1,0),(1,17),(1,27)])
        self.assertEqual(total(rows,'opening ochtend ingeschreven fit aflopend aflopend_weg dag27'),[2399,2480,2481,2481,291,22,2504])
        self.assertEqual([[sum(q[k][d] for q in rows) for d in (0,1)] for k in ('tot17','op17','na17')],
                         [[194,275],[8,9],[143,166]])
        for row in rows:
            for start,phase,end in [('opening','tot17','ochtend'),('ochtend','op17','ingeschreven'),('ingeschreven','na17','dag27')]:
                self.assertEqual(row[start]-row[phase][0]+row[phase][1],row[end])
            self.assertEqual([sum(q.get(k)==row['id'] for q in new['changes']) for k in ('from','to')],row['op17'])
        self.assertEqual(len({q['id'] for q in new['changes']}),11)
        self.assertEqual({(q['name'],q['morning'][2],q['to']) for q in new['changes'] if q['morning'][1]=='jeugd'},
                         {('Miles Thompson','c5','c20'),('Tom Harris','c42','c39'),('Reo Hashimoto','c37','c54')})
        self.assertEqual(len([q for q in new['changes'] if q.get('from') and q.get('to')]),6)
        self.assertEqual(len([q for q in new['changes'] if q.get('from') and not q.get('to')]),2)
        self.assertEqual({q['name'] for q in new['changes'] if 'c39' in (q.get('from'),q.get('to'))},
                         {'Vanja Ristić','Tom Harris'})
        for q in new['changes']:
            if 'from' not in q:
                continue
            link,=q['links']
            self.assertEqual((link['kind'],link['from']),('Huur',q['from']))
            if 'to' in q:
                self.assertEqual(q['to'],link['to'])
            else:
                self.assertTrue(link['to'].startswith('ext'))


if __name__=='__main__':
    unittest.main()
