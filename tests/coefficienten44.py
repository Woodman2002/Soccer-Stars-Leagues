"""Verify the offline country list, the cup rule and the three consecutive seasons on the released ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import check_call
from shutil import which
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap

def trial(browser,folder):
    backup=folder/'psv.json'
    check_call(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23901);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)])
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(20000)
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        tap(p,'go15:Competities:Coëfficiënten')
        expect(p.locator('.ranks44 li')).to_have_count(8)
        expect(p.locator('.coef44 .summary44')).to_contain_text('6e van 8')
        expect(p.locator('.coef44 .summary44')).to_contain_text('16,00 punten')
        expect(p.locator('.coef44 .summary44')).to_contain_text('2 CL · 1 EL · 1 CC')
        expect(p.locator('.ranks44 li.myCountry44')).to_contain_text('Nederland')
        expect(p.locator('.tv44 tbody tr')).to_have_count(8)
        expect(p.locator('.tv44 .myCountry44')).to_contain_text('2.157.875')
        expect(p.locator('.places44 .myCountry44')).to_contain_text('3–6')
        expect(p.locator('.points44')).to_contain_text('0,35')
        expect(p.locator('.coef44 .time44').first).to_contain_text('2026/27')
        expect(p.locator('.coef44 .time44').first).to_contain_text('2027/28')
        root=DIST/'coefficienten44'
        root.mkdir(exist_ok=True)
        for width,height in [(320,568),(360,740),(390,844),(568,320),(1366,800)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('document.fonts.ready')
            p.evaluate('window.scrollTo(0,0)')
            p.screenshot(path=root/f'PSV-{width}.png',animations='disabled')
            for d in p.locator('.coef44 details').all():
                if not d.evaluate('e=>e.open'):
                    d.locator('summary').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                    d.locator('summary').tap()
                    expect(d).to_have_attribute('open','')
            expect(p.locator('.live44')).to_contain_text('2028/29')
            expect(p.locator('.coef44')).to_contain_text('nummer 2 CC')
            bad=p.evaluate("""() => [...document.querySelectorAll('html,.coef44,.coef44 section,.coef44 li,.coef44 table,.coef44 td,.coef44 div,.coef44 summary,.coef44 small')]
             .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+1)
             .map(e=>[e.className,e.innerText.slice(0,28),e.scrollWidth,e.clientWidth])""")
            assert not bad,(width,bad)
            assert p.locator('.ranks44 .flag').evaluate_all("els=>els.every(img=>img.complete&&img.naturalWidth>0)")
            print('Offline',width,height,'8 landen, 8 vlaggen, 3 seizoenen, 4 uitklapteksten, geen overloop',flush=True)
            if width==390:
                for i,s in enumerate(p.locator('.coef44>section').all()):
                    s.screenshot(path=root/f'onderdeel-{i}.png',animations='disabled')
        tap(p,'tab:Menu')
        tap(p,'go15:Europa:')
        tap(p,'go15:Europa:Coëfficiënten')
        expect(p.locator('.ranks44 li')).to_have_count(8)
    # Isolated historical fixture. Import an archived list, separate from
    # the current order, without playing a season or changing any result.
    check_call(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:K}=await engine();
const w=C.createWorld('c0',23901);
w.year=2;
w.co[4].Nederland=18;
w.history=[{year:1,champions:{},winners:{},reports:[],scores:[],clubs:{},
 countries44:K.ranking(w).map(({country,points},i)=>[country,points,w.co[4][country],...K.slots[i]])}];
w.co[4].Nederland=1;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)])
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        tap(p,'tab:Menu')
        tap(p,'go15:Historie:')
        panel=p.locator('.yearTable44')
        panel.locator('summary').tap()
        expect(panel).to_contain_text('2026/27')
        expect(panel).to_contain_text('2027/28')
        expect(panel).to_contain_text('2028/29')
        expect(panel.locator('li').first).to_contain_text('Nederland')
        expect(panel.locator('li').first).to_contain_text('3 CL')
        expect(panel.locator('li').first).to_contain_text('30,80')
        for width in [320,360,390,800]:
            p.set_viewport_size(dict(width=width,height=740))
            assert not panel.evaluate('e=>[e,...e.querySelectorAll("li,div")].some(n=>n.scrollWidth>n.clientWidth+1)')
        print('Jaarboek en nieuwe verdeling gescheiden op 320, 360, 390 en 800 px')
        tap(p,'tab:Menu')
        tap(p,'go15:Europa:')
        tap(p,'go15:Europa:Coëfficiënten')
        expect(p.locator('.summary44')).to_contain_text('1 CL · 1 EL · 1 CC')

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('chromium-browser'))
        try:
            trial(browser,Path(temp))
        finally:
            browser.close()
