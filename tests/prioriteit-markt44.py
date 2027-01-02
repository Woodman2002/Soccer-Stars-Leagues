"""Echte marktschermen en ondertekening uit de lokale offline Pages-export."""
from os import environ
from pathlib import Path
from coach_upgrade import export
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,DIST,ZIP


def fixture(folder,archive):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_competitions:K,world_deals:D,world_finance:F}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
w.day=17; K.registration22(w);w.registered42=w.year;
for(const p of t.roster){p.week17=.1;p.contract=2}
t.roster[0].contract=1;
w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
w.day=21;t.cash=-200;w.globe20.bills.push({year:w.year,day:22,to:'c1',from:'c0',amount:400});w.teams.c1.cash=10000;
writeFileSync(process.argv[1]+'/markt.json',JSON.stringify({format:'ssl-backup-1',w}));
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def check(browser,folder,archive):
    with install(browser,archive,touch=True) as page:
        load(page,folder/'markt.json')
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        tap(page,'showfilters')
        tap(page,'filterpane:extra')
        page.locator('[data-market="club"]').select_option('extBRA')
        page.locator('[data-market="state"]').select_option('starter')
        tap(page,'applyfilters')
        expect(page.locator('#applied8')).to_contain_text('Geschatte basis')
        expect(page.locator('.market-summary')).to_contain_text('5 kandidaten')
        print(page.locator('#applied8').inner_text(),page.locator('.market-summary').inner_text(),flush=True)
        tap(page,'clearfilters')
        page.locator('#markettext').fill('Patrick')
        page.locator('#marketfilter').select_option('budget')
        tap(page,'bid:free:pvjfsde-0')
        page.locator('#skip17').tap()
        page.locator('#talkJump').tap()
        box=page.locator('#costpreview')
        expect(box).to_contain_text('rood te staan')
        submit=page.locator('[data-act^="makebid:"]')
        tap(page,'playerTalk34:offer')
        expect(page.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
        page.locator('#reviewTerms').tap()
        expect(submit).to_be_visible()
        expect(submit).to_be_enabled()
        print(box.inner_text(),flush=True)
        for width,height in [(320,568),(360,760),(390,844),(844,390)]:
            page.set_viewport_size(dict(width=width,height=height))
            box.scroll_into_view_if_needed()
            assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        submit.tap()
        expect(page.locator('#sheet[open]')).to_have_count(0)
        target=folder/'contract.json'
        tap(page,'tab:Overzicht')
        result=export(page,target)
        club=result['teams']['c0']
        assert club['cash']==-206
        assert sum(p['id']=='pvjfsde-0' for p in club['roster'])==1
        assert not any(p['id']=='pvjfsde-0' for p in result['free'])
        assert not result['offers']
        assert page.reload().from_service_worker
        print('Eén handtekening, saldo −€ 206.000. Vier maten zonder horizontale overloop. Offline herladen.',flush=True)


if __name__=='__main__':
    archive=Path(environ.get('SSL_ZIP',ZIP))
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            folder=Path(temp)
            fixture(folder,archive)
            check(browser,folder,archive)
        finally:
            browser.close()
