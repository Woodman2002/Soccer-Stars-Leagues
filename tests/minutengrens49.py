"""Controleer de onder- en bovengrens van een raming in twee echte dossiers."""
from tempfile import TemporaryDirectory
from pathlib import Path
from subprocess import run
from shutil import which
from os import environ
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import ZIP,install
from facilities import tap,load
from cijfers49 import check

def verify(browser):
    with TemporaryDirectory() as folder, ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
        run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
for(const id of ['c0','c1']){
 const w=C.createWorld(id,23901);
 writeFileSync(process.argv[1]+'/'+id+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",folder],check=True,env={**environ,'SSL_SITE':folder})
        for club,team,ix,person,words in [('c0','PSV',0,'Boaz Kuipers','>99% · 1.255 min'),('c1','Feyenoord',7,'Giorgian Cabrera','<1% · <1 min')]:
            with install(browser,ZIP,touch=True) as page:
                page.emulate_media(reduced_motion='reduce')
                load(page,Path(folder)/(club+'.json'),team)
                tap(page,'tab:Selectie')
                tap(page,'go15:Selectie:Prestaties')
                tap(page,'player:'+str(ix)+':Speeltijd')
                tapper=page.locator('button[data-player12="Karakter"]')
                page.locator('.morePlayer49').tap()
                tapper.tap()
                scope='#pd12-Karakter'
                expect(page.locator('.player12')).to_contain_text(person)
                row=page.locator(scope+' .report20 small').filter(has_text='Minutenraming')
                expect(row).to_have_text('Minutenraming '+words+' in 14 duels')
                for width in [320,390]:
                    page.set_viewport_size(dict(width=width,height=680))
                    for factor in [1,2]:
                        page.evaluate("k=>document.documentElement.style.fontSize=k*100+'%'",factor)
                        expect(row).to_be_visible()
                        check(page,scope,team)
                print(team,person,row.inner_text(),flush=True)
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:verify(browser)
        finally:browser.close()
