"""Verhuur van een speler in de offline Pages-app."""
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,DIST,ZIP
from facilities import load,tap

def trial(browser,folder):
    backup=folder/'verhuur.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=oudeBeginstand(23901);
w.day=26;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,ZIP,touch=True) as page:
        load(page,backup)
        click(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
        tap(page,'player:5:Beheer')
        ident='p10efxfi-5'
        tap(page,'loanout:'+ident)
        tap(page,'lease44:c0:'+ident)
        page.locator('#share44').select_option('0.75')
        page.locator('#dest44').select_option('extBEL')
        expect(page.locator('#leaseTerms44')).to_contain_text('540.000')
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            bad=page.evaluate("""() => [...document.querySelectorAll('html,#sheet,#leaseTerms44,.story26')]
            .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
            assert not bad,(width,bad)
        page.locator('#submitLease44').tap()
        expect(page.locator('#sheet')).not_to_be_visible(timeout=15000)
        click(page,'tab:Overzicht')
        first=export(page,folder/'bieding.gz')
        offer=next(o for o in first['crossBids42'] if o['id']==ident)
        assert offer['authorized'] and offer['loan'] and offer['share']==.75 and offer['fee']==540
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        click(page,'nextday')
        # Op Deadline Day blijft de internationale afspraak bij de
        # avondstop nog in behandeling. Pas daarna sluiten de inschrijvingen.
        expect(page.locator('.bar15')).to_contain_text('22:00')
        evening=export(page,folder/'avond.gz')
        assert evening['day']==first['day']==26 and evening['minute346']==22*60
        assert [o for o in evening['crossBids42'] if o['id']==ident]==[offer]
        assert any(p['id']==ident for p in evening['teams']['c0']['roster'])
        assert evening['teams']['c0']['cash']==first['teams']['c0']['cash']
        click(page,'nextday')
        end=export(page,folder/'verhuurd.gz')
        assert all(p['id']!=ident for p in end['teams']['c0']['roster'])
        foreign=end['globe20']['nations']['nBEL']['depth21']
        p=next(x for x in foreign if x['id']==ident)
        assert p['loan']['owner']=='c0' and p['loan']['share']==.75
        assert len([x for x in end['foreignFlows42'] if x['id']==ident])==1
        print('OK offline voorstel, 320×568, 568×320, 390×844, herladen, verhuur, registratie en kasstroom',p['name'])

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            trial(browser,Path(temp))
        finally:browser.close()
