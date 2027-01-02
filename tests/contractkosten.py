"""Contractverlenging S-038 en berekeningen 13-09, 13-14 en 13-15 in de offline ZIP."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from beslisagenda import layout
from voorstel import role


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_deals:D}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;
const save=(key)=>writeFileSync(process.argv[1]+'/'+key+'.json',JSON.stringify({format:'ssl-backup-1',w}));
w.day=86;t.cash=500000;
const p=t.roster[1],offer=D.proposal(w,t,p,t,2,p.mood17.role);
if(p.contract!==1||!offer.willing)throw Error('Kies een nieuw aflopend contract.');
save('actief');
t.cash=-123456.789;
save('tekort');
// A documented residence, with the same terms, player and country.
t.cash=500000;
p.origin42={code:'NED',family49:'NED'};
save('familie');
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def check(browser,archive,folder):
    fixtures(archive,folder)
    with install(browser,archive,touch=True) as page:
        page.set_viewport_size(dict(width=320,height=660))
        page.on('dialog',lambda dialog:dialog.accept())
        page.emulate_media(reduced_motion='reduce')
        load(page,folder/'familie.json')
        role(page,'Selectie','Contracten')
        tap(page,'renew:1')
        expect(page.locator('#agent17')).to_contain_text('Zijn familie woont in Nederland')
        expect(page.locator('#agent17')).to_be_visible()
        layout(page,None,'contract-familie','#agent17,#fixedTerms')
        print('13-16',page.locator('#agent17').inner_text(),flush=True)
    for debt in [False,True]:
        with install(browser,archive,touch=True) as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('dialog',lambda dialog:dialog.accept())
            page.set_default_timeout(30000)
            page.emulate_media(reduced_motion='reduce')
            key='tekort' if debt else 'actief'
            data=folder/(key+'.json')
            player=json.loads(data.read_text())['w']['teams']['c0']['roster'][1]
            load(page,data)
            role(page,'Selectie','Contracten')
            card=page.locator('.sqCard').filter(has_text=player['name'])
            expect(card).to_contain_text('Loopt af')
            old=card.inner_text()
            tap(page,'renew:1')
            expect(page.locator('#agent17')).not_to_contain_text('Zijn familie woont')
            details=page.locator('#contractPlan42 .contractTotal')
            week=page.locator('#weekly17')
            sign=page.locator('#sign28')
            week.fill('15123')
            sign.fill('7000')
            page.locator('.terms28 summary').tap()
            page.locator('[data-clause20="goal28"]').check()
            page.locator('[data-bonus34="goal28"]').fill('1000')
            page.locator('[data-clause20="buyout"]').check()
            page.locator('#releasePrice28').fill('1000')
            risk=page.locator('#clauseRisk45')
            expect(risk).to_contain_text('6.000')
            expect(risk).to_contain_text('zonder afkoopafspraak')
            details.locator('summary').tap()
            text=details.inner_text()
            print(key,text,flush=True)
            for value in [15123,786396,393198,1179594,1186594,1000,7000]:
                expect(details).to_contain_text('€ '+f'{value:,}'.replace(',','.'))
            expect(page.locator('#fixedTerms')).to_contain_text('−€ 123.456.789' if debt else '€ 500.000.000')
            layout(page,None,'contract-'+key,'#fixedTerms,.contractTotal,#clauseRisk45')
            if debt:
                expect(page.locator('[data-act^="signrenew:"]')).to_be_disabled()
                assert not errors,errors
                continue
            page.locator('[data-clause20="goal28"]').uncheck()
            page.locator('[data-clause20="buyout"]').uncheck()
            sign.fill('')
            page.locator('#ask17').tap()
            end=page.locator('#endDate49 b').inner_text().removeprefix('t/m ')
            assert end not in old
            accepted=int(week.input_value().replace('.',''))
            tap(page,'playerTalk34:offer')
            expect(page.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
            page.locator('[data-act^="signrenew:"]').tap()
            expect(page.locator('#sheet')).to_be_hidden()
            expect(card).to_contain_text(end,timeout=30000)
            expect(card).not_to_contain_text('Loopt af')
            print('S-038',player['name'],end,accepted,flush=True)
            tap(page,'tab:Overzicht')
            saved=export(page,folder/'na.json.gz')
            now=next(p for p in saved['teams']['c0']['roster'] if p['id']==player['id'])
            assert now['contract']==2 and now['week17']==accepted/1000
            assert not errors,errors


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--zip',type=Path,default=ZIP)
    opt=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:check(browser,opt.zip,Path(temp))
        finally:browser.close()
