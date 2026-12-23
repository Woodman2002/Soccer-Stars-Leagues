"""Offline toets voor een aangeboden afkoop door een eigenaar op een telefoon."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from os import environ
from playwright.sync_api import sync_playwright, expect
from facilities import DIST, ZIP, install, tap
from mobile import expect_fit


def fixture(archive, folder):
    path = folder / 'eigenaar.json'
    target = 'world/game-worker.js'
    with ZipFile(archive) as source:
        source.extract(target, folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_jobs:J,hall32:H}=await engine();
const w=C.createWorld('c23',123),t=w.teams.c0;
t.owner20='Consortium';
const price=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
D.tradeOwner21(w,t,51,price);
if(w.owner21.active!==t.id)throw Error('Geen eigendom');
// A separate staff record exercises the profile after a caretaker returns.
const u=w.teams.c68,old={boss20:u.boss20,manager:u.manager,style:u.style};
w.day=25;
J.cover(w,u);
H.sync(w);
u.boss20.record22=[{year:w.year,name:u.name,club:u.id,w:1,d:1,l:0,gf:3,ga:2,base:180,opposition:151,style:u.style,rep:60,form:'2-2'}];
w.day=40;
H.leave(w,u.boss20,'Einde interim');
J.standDown(w,u);
Object.assign(u,old);
H.sync(w);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""", str(path)], env={**environ, 'SSL_SITE': str(folder)}, check=True)
    return path


def staff(page):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Eigendom:')
    tap(page, 'go15:Eigendom:Staf')
    expect(page.locator('.cmHead22')).to_be_visible()


def approach(page, name, key, club):
    page.locator('.cmSearch22 summary').tap()
    page.select_option('#cm_state', 'contract')
    page.fill('#cm_name', name)
    tap(page, 'coach22:filter')
    tap(page, 'own21:invite:' + key)
    expect(page.locator('#ownSalary21')).to_be_visible()
    expect(page.locator('#app')).to_contain_text('Afkoopsom aan ' + club)
    assert not expect_fit(page, 'Trainer in dienst')['clipped']
    tap(page, 'own21:hire')


def test(browser, archive=ZIP):
    with TemporaryDirectory(dir=DIST) as temp, install(browser, archive, touch=True) as page:
        page.set_viewport_size(dict(width=360, height=740))
        backup = fixture(archive, Path(temp))
        with page.expect_file_chooser() as picker:
            tap(page, 'import')
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').tap()
        staff(page)
        approach(page, 'Thijs de Haan', 'M123c1', 'Feyenoord')
        expect(page.locator('.ownNote21')).to_contain_text('Ik blijf liever bij Feyenoord')
        expect(page.locator('[data-act="own21:hire"]')).to_have_count(0)
        tap(page, 'own21:invite')
        expect(page.locator('.cmHead22')).to_contain_text('Joey Vos')
        page.set_viewport_size(dict(width=320, height=640))
        approach(page, 'Ties van den Broek', 'M123c4', 'FC Twente')
        expect(page.locator('.ownNote21')).to_contain_text('Aangesteld')
        expect(page.locator('.cmHead22')).to_contain_text('Ties van den Broek')
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        staff(page)
        expect(page.locator('.cmHead22')).to_contain_text('Ties van den Broek')
        tap(page, 'tab:Menu')
        tap(page, 'go15:Wereld:')
        tap(page, 'go15:Wereld:Trainers')
        group = page.locator('summary').filter(has_text='Assistenten ·')
        group.tap()
        card = page.locator('[data-act="bio32:Ic68-1-25:Profiel"]')
        expect(card).to_have_count(1)
        expect(card).to_contain_text('Assistent bij')
        card.tap()
        expect(page.locator('#sheet .hero32')).to_contain_text('Assistent bij')
        page.locator('#sheet [data-bio32="Loopbaan"]').tap()
        expect(page.locator('#sheet')).to_contain_text('Eerder overzicht en xG')
        assert not expect_fit(page, 'Assistent')['clipped']
        print('Assistent na interim terug in de staf, met eigen dossier.')
        print('Eigenaar, weigering, afkoop en hervatten offline op 360 en 320 px geslaagd.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            test(browser)
        finally:
            browser.close()
