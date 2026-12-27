"""Eén interland voorbereiden, zonder opgeroepenen te vervangen of de kalender te laten lopen."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,DIST,ZIP
from facilities import tap

def check(p):
    for w,h in [(320,568),(568,320),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        bad=p.evaluate("""() => [...document.querySelectorAll('html,#sheet[open],#coach22,.editPreview31,.sheetRoster22,.foot22')]
          .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth])""")
        assert not bad,(w,h,bad)

def trial(browser,archive,folder,job,shots):
    backup=folder/'kamp.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_international:I,world_international_duty:D,hall32}=await engine();
const w=C.createWorld(process.argv[2]==='club'?'c0':null,23901);
w.coach='nNED';hall32.sync(w);w.day=40;
const players=I.eligibleNationals(w,w.coach).slice(0,9);
I.chooseNationals(w,w.coach,players.map(p=>p.id));D.prepareDuty(w);
for(const p of players.slice(0,5))p.fit=1;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),job],check=True)
    before=json.loads(backup.read_text())['w']
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(25000)
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(backup)
        p.locator('.hero31 [data-act^="load:"]').tap()
        tap(p,'prep')
        expect(p.locator('#sheet')).to_contain_text('opgeroepen groep')
        check(p)
        tap(p,'tactics:prep')
        check(p)
        expect(p.locator('#apply22')).to_have_count(0)
        expect(p.locator('#once17')).to_be_visible()
        p.locator('#order44').tap()
        expect(p.locator('#starter22')).to_contain_text('100%')
        p.locator('#subs22 summary').tap()
        p.locator('#reserves22 [data-assignment]').first.tap()
        p.locator('.layouts31 summary').tap()
        p.locator('#choices22 [data-layout="Breed"]').tap()
        if p.locator('#yes22').is_visible():
            p.locator('#yes22').tap()
        expect(p.locator('#current31')).to_contain_text('Breed')
        check(p)
        if shots:
            p.locator('#sheet').evaluate('e=>e.scrollTop=0')
            p.screenshot(path=shots/('bondscoach-'+job+'.png'))
        names=p.locator('#starter22 button span').evaluate_all("a=>a.map(e=>e.firstChild.textContent)")
        p.locator('#once17').tap()
        expect(p.locator('#sheet')).to_contain_text('Alleen dit duel · Breed')
        for name in names:
            expect(p.locator('.sheetRoster22')).to_contain_text(name)
        tap(p,'close')
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').tap()
        tap(p,'prep')
        expect(p.locator('#sheet')).to_contain_text('Alleen dit duel · Breed')
        tap(p,'close')
        state=export(p,folder/'na.gz')
        f=next(f for f in state['fixtures'] if f.get('start17'))
        ids=f['start17']['ids']
        assert f['type']=='intl' and f['day']==state['day']==40
        assert state['nationalCamp']==before['nationalCamp']
        assert set(ids)<=set(state['nationalCamp']['squads']['nNED'])
        assert ids!=state['nationalCamp']['squads']['nNED'][:5]
        for club in before['teams']:
            assert [x['id'] for x in state['teams'][club]['roster']]==[x['id'] for x in before['teams'][club]['roster']]
        print('OK offline, telefoon, advies, bank, formatie Breed, export en herladen',job,ids)

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for job in ['club','alleen']:
                trial(browser,opt.archive,Path(temp),job,opt.shots)
        finally:
            browser.close()
