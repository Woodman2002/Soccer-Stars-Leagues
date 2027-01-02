"""Vergelijk de prijs in een direct gesprek met het bod op de markt."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click,export
from facilities import load
from voorcontract42 import market
from verkoopruimte49 import fit

def check(browser,root):
    with ZipFile(ZIP) as archive:
        archive.extract('world/game-worker.js',root)
    file=root/'gesprek.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_prices:P}=await engine();
const w=C.createWorld('c8',23901),t=w.teams.c8,s=w.teams.c4,p=s.roster.find(a=>a.id==='pj2o5op-8');
assert.equal(P.publicAsk42(w,s,p,t),undefined);
assert.equal(P.openingAsk49(w,t,s,p),397);
assert.notEqual(P.terms28(w,s,p,0,t).floor,397);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(file)],check=True,env={**environ,'SSL_SITE':str(root)})
    out=Path(environ['SSL_BEELD49']) if 'SSL_BEELD49' in environ else None
    if out:out.mkdir(exist_ok=True,parents=True)
    with install(browser,ZIP,touch=True) as page:
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        load(page,file,'Go Ahead')
        page.set_default_timeout(60000)
        page.set_viewport_size(dict(width=320,height=568))
        market(page)
        page.locator('#markettext').fill('Teun Bos')
        click(page,'findmarket')
        choice=page.locator('[data-act="bid:c4:pj2o5op-8"]')
        expect(choice).not_to_contain_text('397.000')
        choice.tap()
        card=page.locator('.bidCard49')
        expect(card.locator('.item15,.line12').filter(has_text='Vraagprijs').locator('b,strong').last).to_have_text('€ 397.000')
        fit(page,card,'clubvraag',out)
        page.locator('#skip17').tap()
        amount=page.locator('#amount')
        amount.fill('205000')
        def terms():
            return [page.locator('#'+k).input_value() for k in ('weekly17','sign28','deallength')]
        old=terms()
        page.locator('#useAsk49').tap()
        expect(amount).to_have_value('397.000')
        assert terms()==old
        expect(page.locator('#fixedTerms')).to_contain_text('397.000')
        amount.fill('301000')
        page.locator('.bidBack49 button').tap()
        expect(card.locator('.item15,.line12').filter(has_text='Vraagprijs').locator('b,strong').last).to_have_text('€ 397.000')
        click(page,'close')
        expect(choice).not_to_contain_text('397.000')
        click(page,'tab:Overzicht')
        after=export(page,root/'controle.gz',download_timeout=90000)
        assert not after['offers'] and after['moves']==0 and not errors,errors
        print('Go Ahead Eagles · FC Twente · € 397.000 · eigen bod bewerkbaar, geen bijwerking',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,Path(temp))
        finally:browser.close()
