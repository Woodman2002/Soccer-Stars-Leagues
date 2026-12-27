"""Offline toets voor het mandaat vóór de jaarafrekening. Geen seizoen draaien."""
import json
from pathlib import Path
from subprocess import run
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,install,tap,export

def entry(page,backup):
    page.set_default_timeout(10000)
    page.on('pageerror',lambda e: print('Fout',e.stack,flush=True))
    with page.expect_file_chooser() as picker:
        tap(page,'import')
    picker.value.set_files(backup)
    page.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(page.locator('.bar15')).to_be_visible()

def main(archive=ZIP):
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        folder=Path(temp)
        start=folder/'club.json'
        run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c14;
const ask=D.shareQuote22(w,t,51).ask;
D.payPrivate21(w,ask,'Eerder salaris','c1');
D.tradeOwner21(w,t,51,ask);
assert.equal(w.owner21.active,t.id);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(start)],check=True)
        with install(browser,archive,touch=True) as page:
            entry(page,start)
            tap(page,'tab:Menu')
            tap(page,'go15:Eigendom:')
            tap(page,'go15:Eigendom:Organisatie')
            page.set_viewport_size({'width':320,'height':640})
            for answer in [False,True]:
                def confirm(dialog):
                    assert 'stadion' in dialog.message
                    dialog.accept() if answer else dialog.dismiss()
                page.once('dialog',confirm)
                tap(page,'own21:rescue44:on')
                expect(page.locator('[data-act="own21:rescue44:'+('off' if answer else 'on')+'"]')).to_be_visible()
            tap(page,'tab:Overzicht')
            first=export(page,folder/'eerste.gz')
            assert first['teams']['c14']['policy21']['recovery44']==1
            tap(page,'tab:Menu')
            tap(page,'go15:Eigendom:')
            tap(page,'go15:Eigendom:Organisatie')
            tap(page,'own21:rescue44:off')
            tap(page,'tab:Overzicht')
            second=export(page,folder/'tweede.gz')
            assert 'recovery44' not in second['teams']['c14']['policy21']
            assert first['private21']['cash']==second['private21']['cash']
            print('Toestemming geweigerd, gegeven en ingetrokken op de organisatiedesk.')
        for data in [first,second]:
            data['day']=172
            data['finished']=True
            # Alleen de gegevensstructuur voor het eindscherm. Geen enkele uitslag of kalenderstap.
            data['pyramid']={country:[[t['id'] for t in data['teams'].values() if t['country']==country and t['division']==d] for d in range(5)] for country in data['strength']}
            data['teams']['c14']['cash']=-10
            closing=folder/'slot.json'
            closing.write_text(json.dumps({'format':'ssl-backup-1','w':data}))
            with install(browser,archive,touch=True) as page:
                entry(page,closing)
                tap(page,'season')
                expect(page.locator('.closing44')).to_contain_text('privégeld')
                for size in [(320,640),(568,320)]:
                    page.set_viewport_size({'width':size[0],'height':size[1]})
                    assert not page.locator('#sheet,.closing44,.closing44 button').evaluate_all(
                        'a=>a.some(x=>x.scrollWidth>x.clientWidth+1)')
                expect(page.locator('.closing44')).to_contain_text('eerder toestemming' if data is first else 'nog geen toestemming')
                expect(page.locator('.closing44 [data-act="season:permit44:c14"]')).to_be_visible()
                expect(page.locator('.closing44 [data-act="season:decline44:c14"]')).to_be_visible()
                tap(page,'close')
                print('Eindwaarschuwing aanwezig. Toestemming voor de controle',data is first)
        browser.close()

if __name__=='__main__':
    main()
