"""Vergelijk een eigen vorm offline, pas het advies pas toe na bevestiging."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,tap

def check(p):
    for w,h in [(320,568),(568,320),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        bad=p.evaluate("""() => [...document.querySelectorAll('html,#coach22,#sheet[open],#drill44,#review44,#try44,.foot22')]
          .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
        assert not bad,(w,h,bad)

def trial(browser,archive,folder,shots,legacy):
    backup=folder/'oefening.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {core_formations:F,world_career:C}=await engine();
const old=process.argv[2]==='old';
const w=old?oudeBeginstand(23903):C.createWorld('c0',23903),t=w.teams.c0;
t.formation=old?F.forms.Ruit:Array.from({length:5},(_,i)=>[.08,.1+.2*i]);
t.shapeName22=old?'Ruit':'Eigen opstelling';w.formationBook.Oefenvorm=F.forms.Pressie;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),"old" if legacy else "new"],check=True)
    before=json.loads(backup.read_text())['w']
    with install(browser,archive,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(30000)
        workers=[]
        p.on('worker',lambda item:workers.append(item.url))
        def positions():
            return p.locator('#formation [data-slot]').evaluate_all('a=>a.map(e=>[e.style.left,e.style.top])')
        def enter():
            tap(p,'tab:Menu')
            tap(p,'go15:Tactiek:')
            p.locator('#drill44 summary').tap()
        enter()
        start=positions()
        assert len(start)==5
        review=p.locator('#review44')
        adopt=p.locator('#try44')
        msg=p.locator('#verdict44')
        undo=p.locator('#editTools17 [data-edit17=undo]')
        expect(adopt).to_be_hidden()
        check(p)
        review.tap()
        p.locator('#editTools17 [data-edit17=mirror]').tap()
        assert positions()!=start
        expect(review).to_be_enabled(timeout=90000)
        expect(adopt).to_be_hidden()
        expect(msg).to_contain_text('Je opstelling is veranderd')
        undo.tap()
        assert positions()==start
        print('OK gewijzigd tijdens de oefening, eerder advies vervalt')
        review.tap()
        expect(review).to_be_enabled(timeout=90000)
        # Test both sides of the actual 2.48 validation, just as in the
        # Node test. This old Ruit no longer improves in the holdout drill.
        if legacy:
            expect(msg).to_have_text('Geen variant deed het duidelijk beter. Je opstelling blijft staan.')
            expect(adopt).to_be_hidden()
            assert positions()==start
            tap(p,'tab:Overzicht')
            after=export(p,folder/'ongewijzigd.gz')
            assert after['teams']['c0']['formation']==before['teams']['c0']['formation']
            for field in ('year','day','fixtures','formationBook'):
                assert after[field]==before[field],field
            for field in ('roster','cash'):
                assert after['teams']['c0'][field]==before['teams']['c0'][field],field
            assert sum('game-worker.js' in url for url in workers)>=2
            print('OK oude Ruit behouden na de controleoefeningen')
            return
        expect(msg).to_contain_text('Een variant hielp')
        expect(adopt).to_be_visible()
        assert positions()==start
        check(p)
        if shots:
            p.locator('#drill44').evaluate("e=>e.scrollIntoView({block:'center'})")
            p.screenshot(path=shots/'vormtest44.png')
        adopt.tap()
        advised=positions()
        assert advised!=start
        undo.tap()
        assert positions()==start
        tap(p,'tab:Overzicht')
        after=export(p,folder/'advies.gz')
        assert after['teams']['c0']['formation']==before['teams']['c0']['formation']
        print('OK bekijken en ongedaan maken, basis behouden')
        enter()
        review.tap()
        expect(adopt).to_be_visible(timeout=90000)
        adopt.tap()
        assert positions()==advised
        p.locator('#apply22').tap()
        tap(p,'tab:Overzicht')
        after=export(p,folder/'basis.gz')
        assert after['teams']['c0']['formation']!=before['teams']['c0']['formation']
        assert after['formationBook']==before['formationBook']
        for field in ('year','day','fixtures'):
            assert after[field]==before[field],field
        for field in ('roster','cash'):
            assert after['teams']['c0'][field]==before['teams']['c0'][field],field
        count=sum('game-worker.js' in url for url in workers)
        assert count>=3,workers
        print('OK offline, telefoon, standaard gewijzigd, geen speler, dag, wedstrijd of kas gewijzigd',count,'achtergrondtaken')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for legacy in (True,False):
                trial(browser,opt.archive,Path(temp),opt.shots,legacy)
        finally:
            browser.close()
