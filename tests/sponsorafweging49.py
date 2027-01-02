"""Controleer de vooraf vastgelegde sponsorvergelijking over 2.176 clubjaren."""
from pathlib import Path
import csv,unittest
from collections import defaultdict

ROOT=Path(__file__).resolve().parents[1]/'docs/meting-3.0/markt/sponsors'

def rows(key):
    with (ROOT/(key+'.csv')).open(encoding='utf-8-sig',newline='')as f:
        return list(csv.DictReader(f,delimiter=';'))

class Sponsor(unittest.TestCase):
    def test_calendar(self):
        src=rows('bronnen')
        self.assertEqual(len(src),8)
        self.assertEqual({(s['reeks'],s['jaar'])for s in src},{(x,str(y))for x in ('68','121')for y in range(1,5)})
        self.assertEqual(len({s['ochtend17']for s in src}),8)
        self.assertEqual(len({s['ochtend19']for s in src}),8)
        self.assertEqual([s['afwezig']for s in src if s['afwezig']],['Boavista'])
        self.assertEqual(len({s['proef']for s in src}),1)
    def test_totals(self):
        a=rows('vergelijking')
        total=lambda k:sum(int(r[k])for r in a)
        self.assertEqual(total('clubs'),2175)
        self.assertEqual([total(k)for k in ('andere_voorwaarden','meer_zeker','minder_zeker')],[48,37,11])
        self.assertEqual([total(k)for k in ('gevraagd_oud','gevraagd_nieuw','zonder_winst_oud','zonder_winst_nieuw')],[5349,4863,469,0])
        self.assertEqual([total(k)for k in ('geen_contract_oud','geen_contract_nieuw','ingetrokken_oud','ingetrokken_nieuw')],[7,0,46,22])
        self.assertEqual([total(k+'_nieuw')-total(k+'_oud')for k in ('garantie','raming','bij_zelfde_bezoek')],[2171600,-112434,-57381])
    def test_crossfoot(self):
        movements=rows('verschillen')
        groups=defaultdict(list)
        for r in movements:
            groups[r['reeks'],r['jaar']].append(r)
            for s in ('oud','nieuw'):
                minimum=int(r['garantie_'+s])
                self.assertGreaterEqual(int(r['raming_'+s]),minimum)
                self.assertGreaterEqual(int(r['bij_zelfde_bezoek_'+s]),minimum)
        self.assertEqual(len({(r['reeks'],r['jaar'],r['id'])for r in movements}),48)
        for total in rows('vergelijking'):
            group=groups[total['reeks'],total['jaar']]
            self.assertEqual(len(group),int(total['andere_voorwaarden']))
            for base in ('garantie','raming','bij_zelfde_bezoek'):
                delta=lambda r:int(r[base+'_nieuw'])-int(r[base+'_oud'])
                self.assertEqual(sum(map(delta,group)),delta(total))
    def test_specific(self):
        sample=rows('verschillen')
        virton=next(r for r in sample if r['club']=='Virton'and r['jaar']=='4'and r['reeks']=='121')
        self.assertEqual([int(virton[k])for k in 'kas achterstand zonder_winst_oud gevraagd_nieuw garantie_nieuw'.split()],[-26137,48276,3,0,4000])
        for r in sample:
            if r['club']=='Famalicão' and r['jaar']=='1':
                self.assertEqual([int(r[k])for k in 'garantie_oud garantie_nieuw bij_zelfde_bezoek_oud bij_zelfde_bezoek_nieuw'.split()],
                    [233280,398000,493835,398000])
        self.assertEqual(sum(r['club']=='Famalicão' and r['jaar']=='1' for r in sample),2)

if __name__=='__main__':unittest.main()
