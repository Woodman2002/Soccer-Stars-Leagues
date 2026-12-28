"""Two transfer scenarios on a phone, served offline from the Pages ZIP."""
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,DIST,ZIP


def create_fixtures(folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_market:M,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
const save=file=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const follow={'p14sptp6-0':{extBRA:4}};
const old=oudeBeginstand(23901);old.follow28=follow;
writeFileSync(process.argv[1]+'/interesse.json',JSON.stringify({format:'ssl-backup-1',w:old}));
t.roster.splice(2);
for(const p of w.free){
 const q=D.proposal(w,t,p,null,3);
 if(q?.willing)M.offer(w,'free',p.id,0,3,0,q.role,q.weekly);
 if(w.offers.length===3)break;
}
if(w.offers.length!==3)throw Error('Geen drie voorstellen');
save('planning');
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def check(browser,folder,kind):
    with install(browser,ZIP,touch=True) as page:
        load(page, folder/(kind+'.json'))
        tap(page,'tab:Menu')
        if kind=='interesse':
            tap(page,'go15:Transfers:')
            tap(page,'dealview:free')
            page.locator('#markettext').fill('Jordan Legrand')
            page.locator('#markettext').press('Enter')
            tap(page,'bid:free:p14sptp6-0')
            box=page.locator('#agent17')
            expect(box).to_contain_text('Club buiten de speelbare competities')
        else:
            tap(page,'go15:Selectie:')
            page.locator('.rail15 [data-act="go15:Selectie:Planning"]').tap()
            page.locator('.entry43 summary').first.tap()
            box=page.locator('.entryCash43').filter(has_text='3 open biedingen')
            box.locator('summary').tap()
            expect(box).to_contain_text('Bij ondertekening inclusief tekengeld · dag')
            expect(box).to_contain_text('Op de eerste betaaldag')
            expect(box).to_contain_text('Ruimte na de eerste betaling')
            expect(box).to_contain_text('Geen akkoord of reservering')
        print(kind, box.inner_text(),flush=True)
        for width,height in [(320,568),(360,760),(390,844),(844,390)]:
            page.set_viewport_size(dict(width=width,height=height))
            box.scroll_into_view_if_needed()
            assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.reload().from_service_worker


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            folder=Path(temp)
            create_fixtures(folder)
            for kind in ['interesse','planning']:
                check(browser,folder,kind)
        finally:
            browser.close()
