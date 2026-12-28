"""Verkoopadvies bij achterstallig loon op een offline eigenaarstoestel."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from shutil import which
from subprocess import check_output
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,DIST,ZIP
from facilities import load,menu,tap,check

def trial(browser,folder):
    backup=folder/'advies.json'
    facts=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,world_licence:V}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
w.day=119;F.month11(w,36/52);D.payroll21(w,36/52);
t.cash=0;t.playerDue11=20;t.licenceYear9=w.year;
w.day=112;V.distress22(w);w.day=119;
const plan=G.recoveryPlan44(w,t);
console.log(JSON.stringify(plan));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)]))
    assert facts['choice']==['scouting'] and facts['proceeds']==107,facts
    with install(browser,ZIP,touch=True) as page:
        load(page,backup)
        menu(page)
        for width,height in [(320,568),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=width,height=height))
            advice=page.locator('.sites37 .hint37').filter(has_text='Achterstallig loon')
            for label in ('20.000','107.000','Scouting','Je beslist zelf'):
                expect(advice).to_contain_text(label)
            check(page)
        tap(page,'site37:view:scouting')
        tap(page,'site37:sale:scouting')
        expect(page.locator('[data-act="site37:sell:scouting"]')).to_be_visible()
        tap(page,'close')
        tap(page,'tab:Overzicht')
        before=export(page,folder/'voor.gz')['teams']['c0']
        assert before['cash']==0 and before['playerDue11']==20
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').first.tap()
        menu(page)
        tap(page,'site37:view:scouting')
        tap(page,'site37:sale:scouting')
        tap(page,'site37:sell:scouting')
        expect(page.locator('.sites37')).not_to_contain_text('Achterstallig loon')
        tap(page,'tab:Overzicht')
        after=export(page,folder/'na.gz')['teams']['c0']
        assert after['cash']==87 and not after.get('playerDue11')
        print('Advies door eigenaar geweigerd, offline herladen en zelf verkocht. € 107.000 ontvangen, € 20.000 loon voldaan en € 87.000 over.',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(temp))
        finally:browser.close()
