"""Echte eerste speeldag, bericht aan Heracles en de uitgepakte offline ZIP."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import which
from os import environ
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,ZIP
from clubpartners49 import picture
from coach_upgrade import export


def trial(browser,folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const {world_career:C,world_market:M}=await engine(),w=C.createWorld('c13',23901);
C.advance(w,{until:0,stop:false});
assert.equal(w.day,1);
assert.deepEqual(M.partners49.view(w,'c24').actions,['accept','decline']);
writeFileSync(process.env.SSL_SITE+'/heracles.json',JSON.stringify({format:'ssl-backup-1',w}));
"""],check=True,env={**environ,'SSL_SITE':str(folder)})
    with install(browser,ZIP,touch=True) as page:
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.emulate_media(reduced_motion='reduce')
        page.set_viewport_size(dict(width=360,height=700))
        load(page,folder/'heracles.json','Heracles')
        page.set_default_timeout(20000)
        tap(page,'go15:Inbox:')
        tap(page,'topics21')
        tap(page,'mailbox:Actie nodig')
        invitation=page.locator('.letters14 .decision21').filter(has_text='De Graafschap')
        expect(invitation).to_have_count(1)
        invitation.tap()
        expect(page.locator('#sheet')).to_contain_text('12 jul')
        tap(page,'go15:Transfers:Clubrelaties')
        expect(page.locator('#sheet')).not_to_be_visible()
        tap(page,'clubpair49:c24')
        panel=page.locator('#sheet .pairCard49')
        expect(panel).to_contain_text('Voorstel ontvangen')
        picture(page,'partnerBrief')
        tap(page,'pairact49:c24:accept')
        expect(panel).to_contain_text('Samenwerking t/m seizoen 2')
        tap(page,'close')
        tap(page,'tab:Overzicht')
        data=export(page,folder/'antwoord.json')
        assert data['partners49']['pairs']['c13/c24']==dict(start=1,until=2)
        page.reload()
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator('.bar15')).to_contain_text('Heracles')
        tap(page,'go15:Inbox:')
        tap(page,'topics21')
        tap(page,'mailbox:Actie nodig')
        expect(invitation).to_have_count(0)
        tap(page,'topics21')
        tap(page,'mailbox:Transfers')
        expect(page.locator('.letters14')).to_contain_text('De Graafschap')
        assert not errors,errors
        print('Heracles ontvangt een voorstel van De Graafschap en antwoordt via de Inbox. Na herladen is het bericht wel terug te lezen en staat er geen actie meer open.')


if __name__=='__main__':
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            trial(browser,Path(temp))
        finally:
            browser.close()
