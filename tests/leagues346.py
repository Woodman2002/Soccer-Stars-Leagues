"""Competitie, Europa, landen, statistieken, historie en vergelijkingen in de offline ZIP."""
from argparse import ArgumentParser
import json
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from lezen import CHECK,LARGE

def fixture(path):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine(),w=C.createWorld('c19',23903);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(path)],check=True)
    return json.loads(path.read_text())['w']

def trial(p,folder,shots):
    path=folder/'volendam.json'
    w=fixture(path)
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    l=p.locator
    load(p,path,w['teams'][w['club']]['name'])
    tap(p,'tab:Menu')
    expect(l('#toast')).not_to_be_visible(timeout=7500)
    p.evaluate('async()=>await document.fonts.ready')
    bad=[]
    def measure(label):
        for width,height in [(320,568),(412,915),(844,390)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('scrollTo(0,0)')
            for scale in [1,2]:
                if scale==2:
                    p.evaluate(LARGE)
                p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
                result=p.evaluate(CHECK)
                if result['over']>1 or result['hidden']:
                    issue=(label,width,scale,result['over'],result['hidden'])
                    print('Controleer',issue,flush=True)
                    bad.append(issue)
                if shots and width in (320,412) and scale==1:
                    p.screenshot(path=shots/f'{label}-{width}.png',animations='disabled')
                if scale==2:p.evaluate('normal()')
        p.set_viewport_size(dict(width=390,height=844))
    hubtabs={
        'Competities':['','Beker','Wachtkamer','Coëfficiënten','Cijfers','Play-offs','Kampioenen'],
        'Europa':['','Deelnemers','Prestaties','Coëfficiënten','Winnaars'],
        'Interlands':['','Selecties','Oproepen','Ranglijst','Landen','Winnaars'],
        'Statistieken':['','Competitie','Interlands','Spelers'],
        'Historie':['','Prijzen','Beoordeling'],
    }
    for i,(hub,pages) in enumerate(hubtabs.items()):
        if i:tap(p,'tab:Menu')
        for page in pages:
            tap(p,'go15:'+hub+':'+page)
            target='.coef44 .summary44' if page=='Coëfficiënten' else '.sqRoom' if page=='Spelers' else '.contest346>h2'
            expect(l(target).first).to_be_visible()
            measure(f'{hub}-{page or "start"}')
        print(hub,len(pages),'schermen',flush=True)
    # From the empty archive to this season and the real calendar.
    tap(p,'go15:Historie:Seizoenen')
    tap(p,'go15:Statistieken:')
    expect(l('.contest346 .fixtureRow49 .inlineClub345')).to_have_count(2)
    tap(p,'go15:Kalender:')
    tap(p,'back15')
    expect(l('.contest346 .fixtureRow49 .inlineClub345')).to_have_count(2)
    tap(p,'tab:Menu')
    tap(p,'go15:Competities:')
    tap(p,'go15:Competities:Coëfficiënten')
    tap(p,'contribution346:NED')
    expect(l('[data-contribution346="NED"]')).to_be_visible()
    tap(p,'division346:ENG')
    expect(l('.contest346>h2')).to_contain_text('Engeland')
    tap(p,'back15')
    expect(l('[data-contribution346="NED"]')).to_be_visible()
    tap(p,'go15:Competities:Competitie')
    own=l('.stand22 tr.my22')
    expect(own).to_contain_text(w['teams'][w['club']]['name'])
    assert own.evaluate('e=>getComputedStyle(e).backgroundColor!==getComputedStyle(e.querySelector("button")).color')
    expect(own.locator('.scoreLink346')).to_have_text(['0','0–0','0'])
    expect(own.locator('.zones49')).to_have_count(0)
    own.locator('.scoreLink346').first.tap()
    expect(l('#sheet[open] .dossier345')).to_contain_text(w['teams'][w['club']]['name'])
    tap(p,'close')
    tap(p,'country:Engeland')
    tap(p,'tier15:1')
    expect(l('.contest346>h2')).to_contain_text('Engeland')
    tap(p,'roundtab:Programma')
    measure('programma')
    for button in l('.fixtureRow49').first.locator('.inlineClub345').all():
        name=button.inner_text()
        button.tap()
        expect(l('#sheet[open] .dossier345')).to_contain_text(name)
        tap(p,'close')
    tap(p,'roundtab:Uitslagen')
    expect(l('.contest346')).to_contain_text('Nog geen duels')
    tap(p,'tab:Menu')
    tap(p,'go15:Interlands:')
    tap(p,'tour15:1')
    tap(p,'group15:1')
    control=l('.contest346 button[data-act^="focus15:n"].item15').first
    team=control.get_attribute('data-act').split(':')[1]
    control.tap()
    coach=w['globe20']['nations'][team]['coach']
    l('.contest346 .item15[data-act^="bio32:"]').first.tap()
    expect(l('#sheet[open] .coach346')).to_contain_text(coach['name'])
    tap(p,'close')
    tap(p,'back15')
    for action in ('tour15:1','group15:1'):
        expect(l('[data-act="'+action+'"]')).to_have_attribute('aria-pressed','true')
    tap(p,'go15:Interlands:Landen')
    tap(p,'region15:UEFA')
    tap(p,'rank15:1')
    l('.contest346 [data-act^="focus15:n"]').first.tap()
    tap(p,'back15')
    for action in ('region15:UEFA','rank15:1'):
        expect(l('[data-act="'+action+'"]')).to_have_attribute('aria-pressed','true')
    tap(p,'tab:Selectie')
    tap(p,'go15:Selectie:Vergelijken')
    for cohort in ['young','mid','senior','all']:
        l('#plCohort').select_option(cohort)
        l('#plRival').select_option('c0')
        expected=[]
        for club in (w['club'],'c0'):
            expected.append(str(sum(cohort=='all' or cohort==('young' if x['age']<23 else 'mid' if x['age']<30 else 'senior')
                                    for x in w['teams'][club]['roster'])))
        expect(l('#plClubs tbody tr').first.locator('td')).to_have_text(expected)
        measure('leeftijd-'+cohort)
    for root,selector in [('#plClubs','.dossier345'),('#plDuel','.identity344')]:
        for button in l(root+' .pair49').first.locator('thead .compareLink346').all():
            name=button.inner_text()
            button.tap()
            expect(l('#sheet[open] '+selector)).to_contain_text(name)
            tap(p,'close')
            expect(l('#plRival')).to_have_value('c0')
        l(root+' .compareScore346').first.tap()
        expect(l('#sheet[open] '+selector)).to_be_visible()
        tap(p,'close')
    print('Land, groep, klassement, beide clubs, spelers en leeftijdsgroepen gecontroleerd.',flush=True)
    assert not bad,bad

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.archive,touch=True) as page:
                trial(page,Path(temp),opt.shots)
        finally:
            browser.close()
