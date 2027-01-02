"""Sluit de ondertekeningen en inschrijvingen aan zonder spelopslag in te lezen."""
import gzip
import json
import unittest
from collections import Counter
from pathlib import Path

docs = Path(__file__).resolve().parents[1] / 'docs'
source = docs / 'meting-3.0/markt/aansluitingen'
ilias = 'p1t52ekv-1'


def read(name):
    return json.loads((source / name).read_text(encoding='utf-8'))


def contracts(run):
    with gzip.open(source / f'{run}.jsonl.gz', 'rt', encoding='utf-8') as f:
        return list(map(json.loads, f))


class Voorcontract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.prior = read('slot243.json')
        cls.active = read('slot121.json')
        cls.years = contracts(121)
        for record in cls.active['summers']:
            people = [dict(zip(cls.active['fields'], q, strict=True)) for q in record['rows']]
            cls.years.append({**record, 'rows': people})

    def test_afbakening(self):
        archive = json.loads((docs / 'archief/44/nulmeting.json').read_text(encoding='utf-8'))
        [old] = [r for r in archive if r['code'] == 'M07']
        self.assertIn('1.750 afgesproken voorcontracten tegenover 1.710 aansluitingen', old['eis'])
        self.assertIn('35 van de 40', old['eis'])
        self.assertIn('Vijf niet door genoemd pensioen gedekt', old['grond'])
        self.assertEqual(self.prior['build'], read('243.json')['build'])
        self.assertEqual(self.prior['seed'], 23901)
        self.assertEqual([len(read('243.json')['rows']), len(self.prior['rows'])], [109, 115])
        self.assertEqual(self.active['count'], 10032)
        self.assertEqual(self.active['active'], '25ef5df5b8c35042eb8d07722aeb8c00ef84b6832f04a171c5cfb69a8e4dae7a')

    def test_tweede_zomer_243(self):
        old = self.prior
        rows = [dict(zip(old['fields'], r, strict=True)) for r in old['rows']]
        self.assertEqual(len({r['id'] for r in rows}), 115)
        self.assertEqual(sum(r['ochtend126'] for r in rows), 87)
        self.assertEqual(sum(r['ingeschreven'] for r in rows), 113)
        self.assertEqual(sum(r['premie'] for r in rows), 8444000)
        missing = {x['id']: x for x in old['cases']}
        self.assertEqual({x['name'] for x in missing.values()}, {'Marco Weber', 'Felix Kaiser'})
        for r in rows:
            self.assertEqual(r['ochtend126'], r['dag'] < 126)
            self.assertNotEqual(r['van'], r['naar'])
            self.assertGreater(r['week'], 0)
            self.assertGreaterEqual(r['premie'], 0)
            if r['ingeschreven']:
                self.assertNotIn(r['id'], missing)
                continue
            x = missing.pop(r['id'])
            self.assertEqual([x[k] for k in ('name','day','club','to','weekly','bonus','years','role','stop')],
                             [r[k] for k in ('naam','dag','van','naar','week','premie','jaren','rol')] + [2])
        self.assertFalse(missing)
        p, pay = old['pending'], old['payment']
        self.assertEqual((p['day'], p['due'], p['name'], p['to']), (125, 127, 'Marco Weber', 'c116'))
        self.assertEqual((pay['player'], pay['fee']), (p['id'], 18000))
        self.assertEqual(pay['fee'], p['sign'] * 1000)
        self.assertEqual(pay['before'], [2628671, 87000])
        self.assertEqual(pay['after'], [pay['before'][0] - pay['fee'], pay['before'][1] + pay['fee']])
        self.assertIn([p['id'], p['name'], 127, p['from'], p['to'], round(p['weekly'] * 1000),
                       pay['fee'], p['years'], p['role'], False, False], old['rows'])

    def test_drie_zomers_opnieuw_verwerkt(self):
        self.assertEqual([r['year'] for r in self.active['replay']], [5, 8, 9])
        for check in self.active['replay']:
            y = check['year']
            record = self.years[y-1]
            rows = record['rows']
            self.assertEqual(check['worker'], self.active['active'])
            self.assertEqual((check['seed'],check['build'],check['checked']), (23901,record['build'],2))
            self.assertEqual(check['agreements'], len(rows))
            self.assertEqual(check['registered'], sum(bool(x['registration']) for x in rows))
            self.assertEqual(check['employers'], len({x['to'] for x in rows}))
            self.assertEqual(check['signed'], sum(x['bonus'] for x in rows))
            self.assertCountEqual(check['lost'], [{**{k:x[k] for k in ('id','name','from','to','bonus','reason')},
                                              'y':y, 'd':172} for x in rows if x['expired']])
            start, end = [q[0] for q in record['trace'][-2:]]
            self.assertEqual((check['player']['from'],check['player']['to']), (start['status'],end['status']))
            self.assertEqual(check['player']['events'], [e for e in self.active['ilias']['events']
                                                        if e[0] == y or e[:2] == [y+1, 0]])

    def test_datum_en_rechten(self):
        self.assertEqual(len(self.years), 9)
        for y, record in enumerate(self.years, 1):
            rows = record['rows']
            self.assertEqual((record['year'], record['seed'], record['build']), (y,23901,self.active['build']))
            self.assertEqual(Counter(x['reason'] for x in rows), self.active['summary'][str(y)])
            self.assertEqual(len(rows), len({x['id'] for x in rows}))
            self.assertEqual(record['early'], sum(x['pending'] for x in rows))
            self.assertEqual(record['dawn'], sum(x['onLastDay'] for x in rows))
            self.assertEqual(record['end'], len(rows))
            for x in rows:
                self.assertTrue(x['atEnd'] and 86 <= x['day'] <= 172)
                self.assertEqual((x['pending'], x['onLastDay'], x['start']), (x['day'] < 164,x['day'] < 172,173))
                self.assertNotEqual(x['from'], x['to'])
                self.assertIn(x['role'], range(8))
                self.assertIn(x['years'], range(1,5))
                self.assertTrue(x['weekly'] > 0 and x['bonus'] >= 0)
                state = (x['status'], x['registration'], x['expired'])
                if x['reason'] == 'Speler met pensioen':
                    self.assertEqual(state, ('gestopt',None,[y,172]))
                else:
                    self.assertEqual(x['reason'], 'aangesloten')
                    self.assertEqual(state, (x['to'],[y+1,0],None))
        def totals(records):
            rows = [x for r in records for x in r['rows']]
            lost = [x for x in rows if x['expired']]
            return len(rows), len(lost), sum(x['bonus'] for x in rows), sum(x['bonus'] for x in lost)
        self.assertEqual(totals(self.years), (1998,19,161470000,717000))
        self.assertEqual(totals(self.years[7:]), (440,6,35622000,214000))
        self.assertEqual(totals(contracts(68)+self.years), (2738,23,222701000,975000))

    def test_vijf_vrijgaven_121(self):
        cases = self.active['released']
        self.assertEqual(len({r['id'] for r in cases}), 5)
        self.assertEqual(sum(r['bonus'] for r in cases), 179000)
        for r in cases:
            y = r['year']
            [a] = [x for x in self.years[y-1]['rows'] if x['id'] == r['id']]
            self.assertEqual((a['bonus'],a['name'],a['registration']), (r['bonus'],r['name'],[y+1,0]))
            to = a['to']
            signed, keep, lost, joined, done, tx = r['events']
            self.assertEqual(signed[:5], [y,a['day'],'Voorcontract',to,a['weekly']/1000])
            self.assertEqual(keep, [y,172,'Voorcontract blijft geldig',to,0,'Faillissement oude werkgever'])
            self.assertEqual(lost[:4], [y,172,'Faillissement',a['from']])
            self.assertEqual(joined[:5], [y+1,0,'Contract',to,a['weekly']/1000])
            self.assertEqual(done[:5], [y+1,0,'Voorcontract uitgevoerd',to,0])
            self.assertEqual(tx, [y+1,0,'Transfervrij',to,0,'free'])

    def test_michiels(self):
        old, p = self.prior['ilias'], self.active['ilias']
        self.assertEqual((old['id'],p['id'],p['current']), (ilias,ilias,'vrij'))
        self.assertEqual(old['events'], read('243.json')['ilias'] + [[2,164,'Verlenging','c230',.757,'Sterspeler · 3 jr']])
        self.assertFalse(any(q[2] == 'Voorcontract' for q in p['events']))
        self.assertFalse(any(x['id'] == ilias for record in self.years for x in record['rows']))
        self.assertIn([8,140,'Verlenging','c58',.497,'Reserve · 2 jr'], p['events'])
        self.assertEqual(p['events'][-1], [9,172,'Contract afgelopen','c58',0,'','noDeal'])
        after = self.years[8]['trace'][3][0]
        self.assertEqual((after['id'],after['status'],after['prior'],after['exit'],after['to']),
                         (ilias,'vrij','c58','noDeal',None))


if __name__ == '__main__':
    unittest.main()
