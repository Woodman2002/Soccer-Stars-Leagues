"""Uitvoeren met python3 -B tests/uitslagen333.py. Privéarchieven zijn optioneel."""
from copy import deepcopy
import os
from pathlib import Path
from shutil import which
import sys
import unittest
from unittest.mock import patch

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import uitslagen333 as report

ARCHIVE=ROOT.parent/'scratch'
OLD121=Path(os.environ.get('SSL_REG121',ARCHIVE/'controle121/dist/sim-23901-20'))
OLD257=Path(os.environ.get('SSL_REG257',ARCHIVE/'controle257/dist/sim-23901-20'))
EMPTY=Path(os.environ.get('SSL_REG_LEEG',ARCHIVE/'controle327/hoofd'))
CURRENT=Path(os.environ.get('SSL_REG_ACTUEEL',ARCHIVE/'controle327/selectie'))


def example():
    # Alleen voor grensgevallen. Geen van deze velden komt in een echt verslag.
    name='Røvers <img src=x onerror=alert(1)>'
    players=[dict(available=True,name='Op het veld') for _ in range(4)]
    home=dict(id='a',name=name,roster=[*players,dict(available=False,name='Aïsha',injury=10,suspension=11,duty=True)])
    away=dict(id='b',name='Bezoekers',roster=[*players,dict(available=False,name='Ben',injury=9)])
    answer=dict(available=[4,4],absent=[True,True],double=True,score=[0,0],winner=None,
                reason='Dubbel verstek. </script><script>window.oops=1</script>')
    game=dict(id='f0',day=9,h='a',a='b',sc=[0,0],type='league',code='Land/0',stage=1,forfeit=answer,
              stats=False,absence=[home,away])
    history=dict(year=1,results=[['a','b',0,0,9,'league','Land/0',1,None,0,deepcopy(answer)]])
    header=dict(seed=23901,build='test')
    clubs={t['id']:dict(name=t['name'],country='Land') for t in (home,away)}
    files={'season-1-opening.json.gz':dict(header,year=1,day=0,clubs=clubs),
           'season-2-opening.json.gz':dict(header,year=2,day=0,clubs=clubs),
           'season-1.json':dict(header,year=1,finished=True,matches=dict(missing=0,games=1,forfeits=1,withStats=0,awardedGoals=0)),
           'duels-1.json.gz':dict(year=1,build='test',results=[game])}
    return header,history,files


def fragment(header,history,files):
    with patch.object(report,'_closed',return_value=(header,[history])), \
            patch.object(report,'_read',side_effect=lambda p: files[p.name]):
        return report.section(Path('in-geheugen'))


class Decisions(unittest.TestCase):
    def test_double_overlap_expired_and_escaping(self):
        html=fragment(*example())
        self.assertIn('Dubbel verstek',html)
        self.assertEqual(html.count('scope="row"'),1)
        self.assertIn('Aïsha (blessure, schorsing, interlandplicht)',html)
        self.assertIn('Ben (onbekend)',html)
        self.assertEqual(html.count('<script>'),1)
        self.assertNotIn('<img',html)
        self.assertIn('&lt;img',html)

    def test_missing_roster_and_invalid_day(self):
        _,_,files=example()
        game=files['duels-1.json.gz']['results'][0]
        clubs=files['season-1-opening.json.gz']['clubs']
        del game['absence'][0]['roster']
        self.assertIn('Geen afzonderlijke spelerslijst',report._entry(1,game,clubs)['notes'][0])
        game['day']='<input>'
        with self.assertRaises(ValueError):
            report._entry(1,game,clubs)

    def test_international(self):
        _,_,files=example()
        game=files['duels-1.json.gz']['results'][0]
        game.update(type='intl',code='WK')
        for side in game['absence']:
            side['roster'].pop()
        row=report._entry(1,game,{})
        self.assertTrue(row['international'])
        self.assertEqual(row['causes'],['Interlandselectie'])
        self.assertIn('Eerdere uitval',row['notes'][0])

    def test_reject_contradictory_evidence(self):
        for case in ('gate','stats','year','decision','team','score','duplicate'):
            with self.subTest(case=case):
                hdr,h,files=example()
                game=files['duels-1.json.gz']['results'][0]
                if case=='gate':game['gate']=1
                if case=='stats':game['stats']=True
                if case=='year':files['season-2-opening.json.gz']['year']=3
                if case=='decision':h['results'][0][10]['reason']='Ander besluit'
                if case=='team':game['absence'][0]['roster'][0]['available']=False
                if case=='score':game['sc']=[3,0]
                if case=='duplicate':files['duels-1.json.gz']['results'].append(game)
                with self.assertRaises(ValueError):fragment(hdr,h,files)

    @unittest.skipUnless((CURRENT/'jaren.json').is_file(), 'Hoofdmeting ontbreekt')
    def test_current(self):
        state=report._read(CURRENT/'jaren.json')
        expected=sum(1 for h in state['years'] for r in h['results'] if len(r)>10 and r[10])
        self.assertEqual(report.section(CURRENT).count('scope="row"'),expected)


class Offline(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from playwright.sync_api import sync_playwright
        cls.manager=sync_playwright().start()
        cls.browser=cls.manager.chromium.launch(executable_path=which('google-chrome') or which('chromium'))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.manager.stop()

    def open(self,html,js=True):
        page=self.browser.new_page(offline=True,java_script_enabled=js,viewport={'width':320,'height':700})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url))
        self.addCleanup(self.assertEqual,errors,[])
        self.addCleanup(page.close)
        page.set_content("""<!doctype html><html lang="nl"><meta charset="utf-8">
            <style>.scroll{overflow-x:auto} select,input,button{font:inherit;max-width:100%}
            th,td{padding:8px} button{white-space:normal}</style><body>"""+html+'</body></html>')
        return page

    def test_manual_example(self):
        p=self.open(fragment(*example()))
        self.assertFalse(p.evaluate("Boolean(window.oops)"))
        self.assertEqual(p.locator('img').count(),0)
        for cause in ('Blessure','Schorsing','Interlandplicht','Onbekend'):
            p.select_option('#reg333-oorzaak',cause)
            self.assertEqual(p.locator('#reg333-tabel tr[data-jaar]:visible').count(),1)
        for width,scale in [(320,1),(320,2),(390,2),(768,1),(1280,1)]:
            p.set_viewport_size(dict(width=width,height=740))
            self.assertTrue(p.evaluate("""s=>{document.body.style.fontSize=s+'em';
                return document.documentElement.scrollWidth<=innerWidth}""",scale),(width,scale))

    @unittest.skipUnless((OLD121/'duels-10.json.gz').is_file(),'Archief 121 ontbreekt')
    def test_clubs_and_years(self):
        html=report.section(OLD121)
        self.assertIn('3 van de 22.989 uitslagen',html)
        p=self.open(html)
        visible=p.locator('#reg333-tabel tr[data-jaar]:visible')
        self.assertEqual(visible.count(),3)
        p.select_option('#reg333-jaar','5')
        self.assertEqual(visible.count(),2)
        p.select_option('#reg333-land','Nederland')
        p.fill('#reg333-club','  Willem II  ')
        self.assertEqual(visible.count(),2)
        p.fill('#reg333-club','FC DEN BOSCH')
        self.assertEqual(visible.count(),1)
        visible.locator('summary').click()
        self.assertIn('Noussair Ben Romdhane (blessure)',visible.inner_text())
        self.assertNotIn('Willian Gomes',visible.inner_text())
        p.select_option('#reg333-land','België')
        self.assertTrue(p.locator('#reg333-leeg').is_visible())
        p.click('#reg333-wis')
        self.assertEqual(visible.count(),3)
        self.assertEqual(p.inner_text('#reg333-stand'),'Zichtbaar · 3 van 3')
        nojs=self.open(html,False)
        self.assertFalse(nojs.locator('#reg333-filters').is_visible())
        self.assertEqual(nojs.locator('tr[data-jaar]:visible').count(),3)
        nojs.locator('summary').first.click()
        self.assertIn('Willian Gomes',nojs.locator('details').first.inner_text())

    @unittest.skipUnless((OLD257/'duels-10.json.gz').is_file(),'Archief 257 ontbreekt')
    def test_accents(self):
        html=report.section(OLD257)
        self.assertIn('2 van de 22.889 uitslagen',html)
        p=self.open(html)
        p.select_option('#reg333-oorzaak','Blessure')
        p.fill('#reg333-club','famalicao')
        row=p.locator('tr[data-jaar]:visible')
        self.assertEqual(row.count(),1)
        self.assertIn('Famalicão',row.inner_text())
        self.assertIn('0–3',row.inner_text())
        row.locator('summary').click()
        self.assertIn('Ryan de Graaf',row.inner_text())

    @unittest.skipUnless((EMPTY/'jaren.json').is_file(),'Archief zonder verstek ontbreekt')
    def test_empty(self):
        html=report.section(EMPTY)
        p=self.open(html)
        self.assertEqual(p.locator('tr[data-jaar]').count(),0)
        self.assertTrue(p.locator('#reg333-leeg').is_visible())
        p.select_option('#reg333-jaar','1')
        p.fill('#reg333-club','Willem')
        p.click('#reg333-wis')
        self.assertEqual(p.inner_text('#reg333-stand'),'Zichtbaar · 0 van 0')
        self.assertIn('Geen reglementaire uitslagen',p.inner_text('#reg333-leeg'))


if __name__=='__main__':
    unittest.main(verbosity=2)
