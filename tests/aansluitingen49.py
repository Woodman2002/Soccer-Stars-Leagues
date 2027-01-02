"""Controleer de voorcontracten op vier peildata aan de hand van de grensregistraties."""
from pathlib import Path
import csv,gzip,json,unittest
data=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt'
class Registraties(unittest.TestCase):
    def setUp(self):
        self.data={}
        for run in (68,121):
            with gzip.open(data/'aansluitingen'/f'{run}.jsonl.gz','rt',encoding='utf8')as f:
                self.data[run]=list(map(json.loads,f))

    def test_summers(self):
        for run,series in self.data.items():
            src=data/'grensloop'/str(run)/'telling.txt'
            meta=src.read_text().splitlines()[0].split()
            self.assertEqual(len(series),4 if run==68 else 7)
            for y,row in enumerate(series,1):
                self.assertEqual((row['seed'],row['build'],row['year']),(int(meta[1]),meta[2],y))
                people=row['rows']
                self.assertEqual(len(set(x['id'] for x in people)),len(people))
                self.assertEqual(sum(x['pending'] for x in people),row['early'])
                self.assertEqual(sum(x['onLastDay'] for x in people),row['dawn'])
                self.assertEqual(sum(x['atEnd'] for x in people),row['end'])
                for x in people:
                    self.assertEqual(x['pending'],x['day']<164)
                    self.assertEqual(x['onLastDay'],x['day']<172)
                    self.assertEqual(x['start'],173)
                    self.assertTrue(x['atEnd'])
                    self.assertTrue(86<=x['day']<=172)
                    self.assertNotEqual(x['from'],x['to'])
                    self.assertGreaterEqual(x['bonus'],0)
                    self.assertGreater(x['weekly'],0)
                    self.assertIn(x['years'],[1,2,3,4])
                    self.assertIn(x['role'],range(8))
                    self.assertEqual(x['status']==x['to'],x['reason']=='aangesloten')
                    if x['reason']=='Speler met pensioen':
                        self.assertEqual((x['status'],x['registration'],x['expired']),('gestopt',None,[y,172]))
                    else:
                        self.assertEqual((x['reason'],x['registration'],x['expired']),('aangesloten',[y+1,0],None))
        all_rows=[x for series in self.data.values()for r in series for x in r['rows']]
        self.assertEqual((len(all_rows),sum(x['pending'] for x in all_rows),sum(x['day']==172 for x in all_rows)),(2298,2142,20))
        self.assertEqual(sum(x['bonus'] for x in all_rows),187079000)
        retired=[x for x in all_rows if x['expired']]
        self.assertEqual((len(retired),sum(x['bonus'] for x in retired)),(17,761000))

    def test_seventh_replay(self):
        proof=json.loads((data/'aansluitingen/zomer7.json').read_text())
        source=self.data[121][6]
        self.assertEqual((proof['worker'],proof['build']),(json.loads((data/'aansluitingen/mvv.json').read_text())['current'],source['build']))
        self.assertEqual((proof['seed'],proof['year'],proof['checked']),(source['seed'],source['year'],2))
        people=source['rows']
        self.assertEqual(proof['agreements'],source['end'])
        self.assertEqual(proof['registered'],sum(x['registration'] is not None for x in people))
        self.assertEqual(proof['employers'],len({x['to'] for x in people}))
        self.assertEqual(proof['signed'],sum(x['bonus'] for x in people))
        self.assertEqual(proof['lost'],[dict(id=x['id'],name=x['name'],reason=x['reason'],bonus=x['bonus'],to=x['to'],
            y=x['expired'][0],d=x['expired'][1],**{'from':x['from']})for x in people if x['expired']])
        who=proof['player']
        old,now=source['trace'][2][0],source['trace'][3][0]
        self.assertEqual((who['id'],who['from'],who['to'],who['events']),(old['id'],old['status'],now['status'],old['events']+now['events']))

    def test_ilias(self):
        pid='p1t52ekv-1'
        for run,series in self.data.items():
            for record in series:
                self.assertEqual(len(record['trace']),4)
                self.assertNotIn(pid,{x['id'] for x in record['rows']})
                for [p] in record['trace']:
                    self.assertEqual((p['id'],p['name'],p['to']),(pid,'Ilias Michiels',None))
                    self.assertFalse(any(x[2]=='Voorcontract' for x in p['events']))
                    if run==68:self.assertEqual(p['status'],'c230')
        s1,_,s3,s4,s5,s6,s7=self.data[121]
        self.assertIn([1,146,'Vertrekwens','c230',0,'Te weinig minuten'],s1['trace'][2][0]['events'])
        free=s3['trace'][3][0]
        self.assertEqual((free['status'],free['exit'],free['prior']),('vrij','refusedRole','c230'))
        joined=s4['trace'][2][0]
        self.assertEqual((joined['status'],joined['weekly'],joined['contract']),('c235',677,2))
        self.assertIn([4,47,'Transfervrij','c235',0,'free'],joined['events'])
        with open(data/'kleine-clubs/121/biedingen.csv',encoding='utf-8-sig',newline='')as f:
            [bid]=[x for x in csv.DictReader(f,delimiter=';') if x['id']==pid and x['bidder']==joined['status'] and x['year']=='4']
        self.assertEqual((bid['day'],bid['winner'],float(bid['weekly']),float(bid['bonus']),int(bid['years'])),('47',joined['status'],joined['weekly'],3000,joined['contract']))
        self.assertIn([5,26,'Verlenging','c235',.618,'Rotatiespeler · 4 jr'],s5['trace'][2][0]['events'])
        self.assertIn([5,107,'Vertrekwens','c235',0,'Te weinig minuten'],s5['trace'][2][0]['events'])
        with open(data/'aansluitingen/ilias.jsonl',encoding='utf8')as f:
            states=list(map(json.loads,f))
        self.assertEqual([(x['year'],x['day'])for x in states],[(6,17),(6,19),(6,22),(6,172),(7,0)])
        for x in states:
            self.assertEqual((x['build'],x['seed']),(s5['build'],s5['seed']))
            self.assertEqual((x['player']['id'],x['player']['to']),(pid,None))
        old,free,now,renewed,promoted=(x['player'] for x in states)
        self.assertEqual((old['status'],old['weekly'],old['contract']),('c235',618,3))
        self.assertEqual((free['status'],free['prior'],free['exit']),('vrij','c235','mutual'))
        self.assertIn([6,17,'Contract ontbonden','c235',0,'Wederzijds akkoord'],free['events'])
        self.assertEqual((now['status'],now['employer'],now['weekly'],now['signing'],now['contract']),('c58','Sheffield United',732,3000,1))
        self.assertIn([6,20,'Transfervrij','c58',0,'free'],now['events'])
        self.assertEqual(old['transfers'],free['transfers'])
        self.assertEqual([r[:8]for r in now['transfers']],[[6,20,pid,'Ilias Michiels','free','c58',0,'Transfervrij'],[4,47,pid,'Ilias Michiels','free','c235',0,'Transfervrij']])

        self.assertIn([6,164,'Verlenging','c58',.618,'Rotatiespeler · 2 jr'],renewed['events'])
        self.assertEqual((renewed['status'],promoted['status'],renewed['division'],promoted['division']),('c58','c58',4,3))
        self.assertEqual((renewed['contract'],promoted['contract']),(2,1))
        self.assertTrue(renewed['adjust'] and promoted['adjust'])
        self.assertEqual(renewed['weekly'],618)
        self.assertEqual(round(renewed['weekly']*1.12),promoted['weekly'])
        self.assertEqual(s6['trace'][3][0]['weekly'],promoted['weekly'])
        [retired]=[x for x in s6['rows'] if x['reason']=='Speler met pensioen']
        self.assertEqual((retired['id'],retired['name']),('p1bhb9h7-1','Jonas Michiels'))

        for [point] in s7['trace'][:3]:
            self.assertEqual((point['status'],point['weekly'],point['contract']),('c58',549,2))
            self.assertEqual(point['events'],[[7,0,'Verlenging','c58',.549,'Reserve · 2 jr']])
        last=s7['trace'][3][0]
        self.assertEqual((last['status'],last['weekly'],last['contract']),('c58',549,1))

    def test_mvv(self):
        comparison=json.loads((data/'aansluitingen/mvv.json').read_text())
        self.assertEqual((comparison['id'],comparison['seed']),('p1t52ekv-1',23901))
        self.assertEqual(comparison['old'],json.loads((data/'aansluitingen/243.json').read_text())['build'])
        self.assertEqual(comparison['fresh']['years'],3)
        rows=comparison['results']
        self.assertEqual([(r['engine'],r['insolvent']) for r in rows],[(v,f)for v in ['2.43','3.0']for f in [False,True]])
        for r in rows:
            valid=r['engine']=='3.0' or not r['insolvent']
            self.assertEqual((r['valid'],r['registered'],r['spent']),(valid,int(valid),3000))
            self.assertEqual(r['atDay105'],'zonder club' if r['insolvent'] else 'Virton')
            self.assertEqual(r['next'],'MVV Maastricht' if valid else 'vrij')
            self.assertEqual([e[:5]for e in r['events'] if e[2]=='Voorcontract'],[[1,87,'Voorcontract','c32',.8]])
            self.assertEqual(sum(e[:4]==[2,0,'Transfervrij','c32'] for e in r['events']),int(valid))
            self.assertEqual(sum(e[2]=='Voorcontract blijft geldig' for e in r['events']),int(valid and r['insolvent']))

    def test_previous_worker(self):
        first=json.loads((data/'aansluitingen/243.json').read_text())
        self.assertEqual(first['build'],'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d')
        self.assertEqual((first['seed'],first['year']),(23901,1))
        self.assertEqual(first['ilias'],[[1,0,'Verlenging','c230',.632,'Sleutelspeler · 3 jr']])
        rows=first['rows']
        self.assertEqual(len(rows),109)
        self.assertEqual(len({r[0] for r in rows}),len(rows))
        for pid,name,day,previous,club,pay,year,start in rows:
            self.assertNotEqual(pid,'p1t52ekv-1')
            self.assertTrue(name and 86<=day<=172 and pay>0)
            self.assertNotEqual(previous,club)
            self.assertEqual((year,start),(2,0))

    def test_separate_record(self):
        for run,series in self.data.items():
            # De grensmeting van 121 omvat hier alleen de eerste twee jaren.
            years=4 if run==68 else 2
            foreign={(r['year'],x['id']):x for r in series[:years]for x in r['rows']
                     if x['from'].startswith('ext')or x['to'].startswith('ext')}
            with open(data/'grensloop'/str(run)/'over-de-grens.csv',encoding='utf-8-sig',newline='')as f:
                compare=[x for x in csv.DictReader(f,delimiter=';')if x['route']=='voorcontract']
            self.assertEqual(len(compare),len(foreign))
            for x in compare:
                item=foreign.pop((int(x['jaar']),x['speler']))
                self.assertEqual((item['day'],item['name'],item['from'],item['to'],item['bonus'],item['weekly']),
                   (int(x['dag']),x['naam'],x['vertrek'],x['aankomst'],int(x['prijs of premie euro']),int(x['weekloon of bijdrage euro'])))
                self.assertEqual(item['reason']=='aangesloten',x['moment']=='ingegaan')
                self.assertEqual(item['status'] if item['status']!='gestopt' else 'pensioen',x['volgende opening'])
            self.assertFalse(foreign)

if __name__=='__main__':unittest.main()
