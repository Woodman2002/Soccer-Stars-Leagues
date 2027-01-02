"""Controleer verkoopmogelijkheden als trainer, bevoegdheid en gevolgen in de offline export."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from shutil import which
from subprocess import check_output
from os import environ
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,menu,tap,check

def trial(browser,folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    info=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_facilities:G,world_market:M}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
const save=file=>writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}));
save('groen');
t.cash=-6.644;
save('rood');
const sales=Object.fromEntries(Object.keys(G.buildings).map(k=>[k,G.saleTerms11(w,t,k)?.sale||0]));
const known=()=>Math.round(M.scoutingBase49(t).total);
const before=known();
t.cash=100000;
const project=G.buildingProposal(w,t,'scouting','upgrade');
if(!G.buildFacility(w,t,'scouting','upgrade'))throw Error(project.reason||'Geen opdracht');
w.day+=project.days;
G.completeBuildings(w);
const after=known();
console.log(JSON.stringify({sales,before,after}));
""",str(folder)],env={**environ,'SSL_SITE':str(folder)}))
    print(info,flush=True)
    with install(browser,ZIP,touch=True) as page:
        load(page,folder/'rood.json')
        menu(page)
        panel=page.locator('.rescue49')
        expect(panel).to_contain_text('Bestuur beslist')
        panel.locator('summary').tap()
        expect(panel.locator('button')).to_have_count(sum(v>0 for v in info['sales'].values()))
        check(page)
        for k,fee in info['sales'].items():
            button=panel.locator('[data-act="site37:view:'+k+'"]')
            if not fee:
                expect(button).to_have_count(0)
                tap(page,'site37:view:'+k)
                expect(page.locator('#sheet')).to_contain_text('geen verkoopwaarde')
            else:
                value=f'{round(fee*1000):,}'.replace(',','.')
                expect(button).to_contain_text(value)
                button.tap()
                expect(page.locator('#sheet')).to_contain_text('Het bestuur beslist')
                tap(page,'site37:inspect:'+k)
                expect(page.locator('#sheet')).to_contain_text(value)
                expect(page.locator('#sheet')).to_contain_text('Alleen het bestuur')
                expect(page.locator('[data-act^="site37:sell:"]')).to_have_count(0)
                check(page)
            tap(page,'close')
        tap(page,'tab:Overzicht')
        after=export(page,folder/'na.gz')['teams']['c0']
        before=json.loads((folder/'rood.json').read_text())['w']['teams']['c0']
        for k in ('cash','facilities','academy','site37'):
            assert after[k]==before[k],k
    with install(browser,ZIP,touch=True) as page:
        load(page,folder/'groen.json')
        menu(page)
        expect(page.locator('.rescue49')).to_have_count(0)
        tap(page,'site37:view:scouting')
        tap(page,'site37:quote:scouting:upgrade')
        expect(page.locator('.benefit49')).to_contain_text(f"{info['before']}% → {info['after']}%")
        check(page)
        tap(page,'close')
        tap(page,'site37:view:academy')
        tap(page,'go15:Scout:Jeugd')
        expect(page.locator('#sheet')).not_to_be_visible()
        expect(page.locator('#app')).to_contain_text('Eigen jeugd')
    print('Trainer controleert alle zes voorzieningen zonder verkoop, bouwvoorbeeld vergeleken met oplevering en directe toegang tot eigen jeugd.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp))
        finally:browser.close()
