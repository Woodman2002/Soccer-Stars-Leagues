"""Offline touch test for the last expansion, with controlled stadium sizes."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,check,click,export,install,load,menu,shot,tap


def fixture(path,count,owner):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_finance:F}=await engine();
const w=C.createWorld('c0',23718),t=w.teams.c0;
// Retain the original funding of the construction test.
t.cash=t.opening=10233.931;
if(process.argv[3]==='owner'){
 D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
 D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
 if(w.owner21.active!==t.id)throw Error('ownership');
}
t.site37.seats=Number(process.argv[2]);
t.cash=120000;t.fans9=330000;
w.day=18;F.saleDay9(w);
for(const f of w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).slice(0,5))F.gameSales9(w,f,t,w.teams[f.a]);
w.day=91;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(path),str(count),'owner' if owner else 'coach'],check=True)


def test(browser,folder):
    for seats,owner in [(120000,True),(149500,True),(136000,False),(150000,True)]:
        path=folder/'test.json'
        fixture(path,seats,owner)
        with install(browser,ZIP,touch=True) as p:
            load(p,path)
            menu(p)
            tap(p,'site37:view:stand')
            check(p)
            sheet=p.locator('#sheet')
            small=sheet.locator('[data-act="site37:quote:stand:section"]')
            large=sheet.locator('[data-act="site37:quote:stand:tier"]')
            expect(small).to_have_count(int(seats<150000))
            expect(large).to_have_count(int(seats==120000))
            if seats==150000:
                expect(sheet).to_contain_text('maximale capaciteit van 150.000')
                expect(sheet.locator('[data-act="site37:quote:stand:upgrade"]')).to_be_visible()
                shot(p,'25-maximum')
                continue
            if seats==120000:
                expect(small).to_contain_text('+12.500 plaatsen')
                expect(large).to_contain_text('+30.000 plaatsen')
                shot(p,'22-twee-keuzes')
            kind='tier' if seats==120000 else 'section'
            tap(p,'site37:quote:stand:'+kind)
            check(p)
            expect(sheet).to_contain_text('Laatste uitbreiding')
            expect(sheet).to_contain_text('→ 150.000')
            if not owner:
                expect(sheet.locator('[data-act^="site37:build:"]')).to_have_count(0)
                tap(p,'site37:ask:stand:section:return')
                check(p)
                expect(sheet).to_contain_text('14.000 extra plaatsen')
                shot(p,'24-bestuur')
            elif seats==149500:
                expect(sheet).to_contain_text('102 dagen')
                expect(sheet).to_contain_text('322.000')
                shot(p,'23-laatste-vak')
                tap(p,'site37:build:stand:section')
                click(p,'tab:Overzicht')
                saved=export(p,folder/'building.gz')
                team=saved['teams']['c0']
                job=team['construction']
                assert team['site37']['seats']==149500 and job['add']==500
                assert job['cost']==322 and job['finish']-job['start']==102
        print(seats,'OK',flush=True)
    with install(browser,ZIP,touch=True) as p:
        load(p,folder/'building.gz')
        menu(p)
        expect(p.locator('.grid37 progress')).to_have_count(1)
        tap(p,'site37:view:stand')
        check(p)
        expect(p.locator('#sheet [data-act^="site37:quote:stand:"]')).to_have_count(0)
        click(p,'close')
        click(p,'tab:Overzicht')
        reopened=export(p,folder/'reopened.gz')['teams']['c0']
        assert reopened['construction']==job and reopened['cash']==team['cash']
        print('Hervat zonder tweede betaling',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:test(browser,Path(temp))
        finally:browser.close()
