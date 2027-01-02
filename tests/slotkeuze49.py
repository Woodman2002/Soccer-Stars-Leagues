"""Controleer de gemeten verkoopbesluiten, bedragen en volledige doorloop.
python3 tests/slotkeuze49.py [BEWIJSMAP]"""
import csv
import json
from pathlib import Path
import sys
import unittest

folder=Path(sys.argv.pop(1) if len(sys.argv)>1 else 'docs/meting-3.0/markt/verkoopplan')


def rows(label):
    with (folder/(label+'.csv')).open(encoding='utf-8-sig',newline='') as fp:
        return list(csv.DictReader(fp,delimiter=';'))


def total(data,key):
    return sum(int(x[key])for x in data)


class Checks(unittest.TestCase):
    def test_equal_source(self):
        before,after=rows('bronnen')
        self.assertNotEqual(before['build'],after['build'])
        self.assertEqual({k:v for k,v in before.items()if k!='build'},
                         {k:v for k,v in after.items()if k!='build'})
        groups=rows('ochtendbron')
        self.assertEqual({(x['oud'],x['nieuw'])for x in groups},{(before['build'],after['build'])})
        self.assertEqual(len({x['sleutel']for x in groups}),7)
        self.assertEqual(total(groups,'clubs'),1903)
        second=next(x for x in groups if x['reeks']=='68' and x['jaar']==after['y'])
        self.assertEqual(second['sleutel'],after['start'])
        self.assertEqual(second['bron'],after['archive'])

    def test_mornings(self):
        for label,n,old,new in [('ochtenden',1087,64,58),('ochtenden37',272,12,13),('ochtenden121',544,25,30)]:
            data=rows(label)
            whole=next(x for x in data if x['groep']==x['raming']=='alle')
            self.assertEqual(int(whole['clubs']),n)
            for main in data:
                if main['groep']!='alle':continue
                parts=[x for x in data if x['raming']==main['raming'] and x['groep']!='alle']
                for key in list(main)[2:]:
                    self.assertEqual(total(parts,key),int(main[key]))
            wait=next(x for x in data if x['groep']=='wachtkamer' and x['raming']=='alle')
            self.assertEqual((int(wait['extra_oud']),int(wait['extra_nieuw'])),(old,new))
        deficit=next(x for x in rows('ochtenden')if x['groep']=='wachtkamer' and x['raming']=='tekort')
        self.assertEqual([deficit[k]for k in ('clubs','bevat_doorlopend_oud','bevat_doorlopend_nieuw')],['53','52','53'])

    def test_sporting_check(self):
        checks=rows('aanbod')
        self.assertEqual([x['jaar']for x in checks],list('1234'))
        self.assertEqual(total(checks,'advertenties'),260)
        self.assertEqual(int(rows('ochtenden')[0]['extra_nieuw']),total(checks,'advertenties'))
        self.assertEqual(total(checks,'direct_tekort'),4)
        self.assertEqual(total(checks,'individueel_geblokkeerd'),0)
        self.assertEqual(total(checks,'gezamenlijk_geblokkeerd'),0)

    def test_replacement(self):
        details=rows('prijsopbouw')
        check,=rows('prijscontrole')
        self.assertEqual(len(details),261)
        self.assertEqual(check['na'],rows('bronnen')[1]['build'])
        self.assertEqual(total(details,'zelfde'),258)
        self.assertEqual(total(details,'verschil'),26)
        self.assertEqual(int(check['andere_prijs']),total(details,'verschil'))
        for x in details:
            if x['zelfde']=='0':
                self.assertNotEqual(bool(x['vraag_voor']),bool(x['vraag_na']))
            elif x['verschil']=='1':
                self.assertGreater(int(x['jaartekort']),0)
                self.assertLess(int(x['vraag_na']),int(x['vraag_voor']))
                self.assertLess(int(x['belang_na']),int(x['belang_voor']))
            else:
                self.assertEqual(x['vraag_voor'],x['vraag_na'])
        for name,old,new in [('Anass El Mansouri','27554000','6092000'),('Danilo Pereira','989000','221000')]:
            self.assertTrue(any(x['naam']==name and x['vraag_voor']==old and x['vraag_na']==new for x in details))

    def test_price(self):
        prices=rows('vragen')
        self.assertEqual(len({x['speler']for x in prices}),10)
        for x in prices:
            self.assertEqual(x['te_koop'],'1')
            self.assertLess(int(x['verwacht']),0)
            self.assertLess(int(x['prijs_nieuw']),int(x['prijs_oud']))
            self.assertGreater(int(x['looptijd']),1)

    def test_clubs(self):
        cases=rows('clubs')
        self.assertEqual(len(cases),544)
        for main in rows('venster'):
            group=main['groep']
            subset=[x for x in cases if x['versie']==main['versie'] and (group=='alle' or x['groep']==group)]
            self.assertEqual(int(main['clubs']),len({x['id']for x in subset}))
            self.assertEqual(int(main['rood']),sum(int(x['kas_nieuw'])<0 for x in subset))
            self.assertEqual(int(main['onvoldoende']),sum(int(x['eigen'])<5 for x in subset))
            for key in list(main)[5:]:self.assertEqual(total(subset,key),int(main[key]))
        a,b=[x for x in rows('venster')if x['groep']=='wachtkamer']
        self.assertEqual([a[k]for k in a if k!='versie'],[b[k]for k in b if k!='versie'])
        self.assertEqual(len([x for x in cases if x['id']=='c271' and x['kas_nieuw']=='-2908' and x['eigen']=='5']),2)

    def test_sale_decision(self):
        route=json.loads((folder/'route.json').read_text())
        self.assertEqual(route['build'],rows('bronnen')[1]['build'])
        self.assertEqual(route['round'],rows('bronnen')[1]['round'])
        self.assertEqual(route['source'],rows('bronnen')[1]['archive'])
        contacts=rows('bezoeken')
        self.assertEqual({x['club']for x in contacts},{r['club']for r in route['item'].values()})
        self.assertEqual(len(contacts),8)
        for x in contacts:
            visit=next(r for r in route['item'].values()if r['club']==x['club'])['visits'][0]
            self.assertEqual(int(x['laagste']),min(r['min']for r in visit['terms']))
            self.assertEqual(visit['limit'],int(x['limiet']))
            self.assertGreater(int(x['laagste']),int(x['limiet']))
            self.assertEqual(visit['talks'],[])
        p,=rows('aanleiding')
        self.assertEqual(int(p['jaarloon']),int(p['wekelijks'])*52)
        self.assertEqual((p['inschrijfbaar'],p['beschikbaar_bij_verkoop']),('5','4'))

    def test_market(self):
        for label,n in [('oud',197),('nieuw',196)]:
            data=[x for x in rows('markt')if x['versie']==label]
            self.assertEqual(len(data),n)
            self.assertEqual(sum(x['soort']=='Transfer' for x in data),192)
            self.assertEqual(sum(x['soort']=='Koopoptie' for x in data),n-192)
            self.assertEqual(sum(x['van']=='extSVN'for x in data),n-196)
            for x in rows('clubs'):
                if x['versie']!=label:continue
                self.assertEqual(sum(r['van']==x['id']for r in data),int(x['weg']))
                self.assertEqual(sum(r['naar']==x['id']for r in data),int(x['heen']))
            sold=[x for x in data if x['van']=='c271']
            self.assertEqual(total(sold,'bedrag'),9000)
            self.assertEqual({x['speler']for x in sold},{'Bruno Machado','Gustavo Costa'})

    def test_full_period(self):
        for case in ('oud','nieuw'):
            days=[x for x in rows('boavista')if x['versie']==case]
            self.assertEqual([int(x['na_dag'])for x in days],list(range(164,173)))
            self.assertEqual(total(days,'in_dienst'),9)
            self.assertEqual(total(days,'aangeboden'),0 if case=='oud' else 9)


if __name__=='__main__':unittest.main()
