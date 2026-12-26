"""Bewaar de oprichtingsmeting en doorloop het archief offline op een telefoon."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import DIST, ZIP, install, tap
from mobile import expect_fit


def fixture(archive, folder):
    path = folder / 'oprichting.json'
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901);
D.payPrivate21(w,10000,'Voorafgaand dienstverband','c1');
const msg=D.foundOwner21(w,{name:'Sport & Staal',place:'Alkmaar',stadium:'Sterrenpark',country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'});
if(!msg.startsWith('Club opgericht'))throw Error(msg);
const t=w.teams[w.owner21.active];
D.ownerFund21(w,t,'inject',100);
for(const p of w.teams.c1.roster.slice(0,3))p.life20.events.push([1,1,'Jeugdcontract',t.id]);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""", str(path)], env={**environ, 'SSL_SITE': str(folder)}, check=True)
    return path


def test(browser, archive=ZIP):
    with TemporaryDirectory(dir=DIST) as temp,install(browser,archive,touch=True) as page:
        page.set_default_timeout(10000)
        page.on('pageerror',lambda e: print(e,flush=True))
        backup=fixture(archive,Path(temp))
        with page.expect_file_chooser() as picker:
            tap(page,'import')
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').tap()
        tap(page,'tab:Menu')
        tap(page,'go15:Eigendom:')
        tap(page,'go15:Eigendom:Clubhistorie')
        expect(page.locator('#ha42')).to_contain_text('Sport & Staal')
        for width,height in [(320,640),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            for key in ['home','year','ground','return','squad','coaches']:
                page.locator('[data-ha="'+key+'"]').tap()
                if key=='home':
                    page.select_option('#haMetric','cash')
                    expect(page.locator('#haChart svg')).to_have_count(1)
                    if width==320:
                        page.locator('#ha42').screenshot(path=DIST/'clubhistorie42.png')
                if key=='return':
                    expect(page.locator('#ha42')).to_contain_text('8.100.000')
                if key=='squad':
                    page.select_option('#haGroup','then')
                    expect(page.locator('#haPlayers button.haName')).to_have_count(3)
                    page.locator('#haSearch').fill('zzzz')
                    expect(page.locator('#haPlayers')).to_contain_text('Geen spelers gevonden')
                result=expect_fit(page,'Clubhistorie · '+key)
                assert not result['clipped'],result
        page.locator('#ha42 button.haName').first.tap()
        expect(page.locator('#sheet[open]')).to_be_visible()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            test(browser)
        finally:
            browser.close()
