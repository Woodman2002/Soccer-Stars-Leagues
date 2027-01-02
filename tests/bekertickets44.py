"""Controleer de Belgische beker en plaatsingsvolgorde op de offline telefoon."""
import re
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap

def trial(browser,archive,folder,shots,tier):
    save=folder/'belgie.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:K}=await engine();
const w=C.createWorld('c204',23901);
const group=K.division(w,'België',Number(process.argv[2]));
// Laat de vier hoogste teams elk een andere zege boeken. De nummers 1,
// 2 en 4 liggen zo op punten en doelsaldo vast, zonder de invoervolgorde
// te gebruiken als sportieve uitslag bij acht keer nul punten.
const events=[];
for(const d of new Set([0,Number(process.argv[2])])){
 const league=K.division(w,'België',d);
 for(let i=0;i<4;i++){
  const match=w.fixtures.find(f=>f.type==='league'&&f.h===league[i]&&f.a===league[7-i]);
  events.push({match,goals:4-i});
 }
}
for(const {match,goals} of events.sort((a,b)=>a.match.day-b.match.day)){
 w.day=match.day;
 C.commitMatch(w,match,[goals,0],0);
}
if(K.standings(w,'België',Number(process.argv[2]))[3].id!==group[3])throw Error('Geen vierde plek');
w.winners['België']=group[3];
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(save),str(tier)],check=True)
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(16000)
        with p.expect_file_chooser() as picker:
            tap(p,'import')
        picker.value.set_files(save)
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        def check():
            for width,height in [(320,568),(568,320),(390,844)]:
                p.set_viewport_size(dict(width=width,height=height))
                bad=p.evaluate("""() => [...document.querySelectorAll('html,.qualification,.qualification summary,.legend22')]
                  .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
                assert not bad,(width,height,bad)
        tap(p,'tab:Menu')
        tap(p,'go15:Competities:')
        stand=p.locator('.stand22').first
        for rank,expected in [(1,'Champions League'),(2,'Conference League')]:
            expect(stand.locator('tbody tr').nth(rank-1).locator('td').first).to_have_attribute('aria-label',re.compile(expected))
        if tier:
            expect(stand.locator('.pos22.el')).to_have_count(0)
            tap(p,'tier15:'+str(tier))
            expect(stand.locator('.pos22.cl,.pos22.co')).to_have_count(0)
        expect(stand.locator('tbody tr').nth(3).locator('td').first).to_have_attribute('aria-label',re.compile('Europa League'))
        help=p.locator('details.qualification').filter(has_text='Europese plaatsen voor S2')
        help.locator('summary').tap()
        expect(help).to_contain_text('Bekerwinnaar')
        expect(help).to_contain_text('22 jul 2027')
        expect(help).to_contain_text('2027/28')
        expect(help).to_contain_text('Wint nummer 4 de beker?')
        expect(help).to_contain_text('nummer 2 naar de Conference League')
        expect(help).to_contain_text('Conference League')
        check()
        print('OK België · nummer 4 uit divisie',tier+1,'wint de beker en krijgt EL. Eerste divisie 1 CL, 2 CC. Aanraakbediening 320×568, 568×320 en 390×844.')
        if shots:
            help.evaluate("e=>e.scrollIntoView({block:'center'})")
            p.screenshot(path=shots/('ticketstand44-D'+str(tier+1)+'.png'))
        assert p.reload().from_service_worker

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for tier in [0,1]:
                trial(browser,opt.archive,Path(temp),opt.shots,tier)
        finally:
            browser.close()
