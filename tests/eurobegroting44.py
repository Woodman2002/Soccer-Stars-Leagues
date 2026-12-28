"""Controleer de toelichting op Europees startgeld in de geïnstalleerde versie."""
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def trial(browser,folder,ticket,expected):
    backup=folder/'benfica.json'
    check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c238',23901),k=+process.argv[2];
if(k>=-1)w.nextEntries41=[0,1,2].map(n=>n===k?['c238']:[]);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),str(ticket)])
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(20000)
        with page.expect_file_chooser() as picker:tap(page,'import')
        picker.value.set_files(backup)
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(page.locator('.bar15')).to_contain_text('Benfica')
        tap(page,'tab:Menu')
        tap(page,'go15:Geld:')
        page.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True).tap()
        for name in ['Meerjarenbegroting','Verwachtingen en keuzeruimte']:
            page.locator('summary').filter(has_text=name).first.tap()
        block=page.locator('details').filter(has=page.locator('summary').filter(has_text='Verwachtingen en keuzeruimte')).last
        expect(block).to_contain_text(expected)
        if ticket>=0:expect(block).not_to_contain_text('Geen Europees ticket')
        if ticket>=-1:expect(block).not_to_contain_text('De plaatsen zijn nog niet verdeeld')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            assert block.evaluate('e=>[e,...e.querySelectorAll("div,b,summary")].every(x=>!x.clientWidth||x.scrollWidth<=x.clientWidth+1)')
        tap(page,'tab:Overzicht')
        state=export(page,folder/'na.gz')
        assert state.get('nextEntries41')==([[dom for dom in ['c238'] if i==ticket] for i in range(3)] if ticket>=-1 else None)
        assert page.reload().from_service_worker
        print('Benfica',ticket,expected,'320, 568, 390 px, ongewijzigde toewijzing',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for k,expected in [(-2,'De plaatsen zijn nog niet verdeeld'),(-1,'Geen Europees ticket'),(2,'817.000')]:
                trial(browser,Path(temp),k,expected)
        finally:browser.close()
