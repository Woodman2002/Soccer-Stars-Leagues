"""S-014 en S-083. Eén kredietzaak, van waarschuwing tot geboekte betaling."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import ZIP,install,load,tap,export

def trial(browser, archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e","""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const w=C.createWorld('c4',23901),t=w.teams.c4;
w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
w.day=21;t.cash=-200;w.globe20.bills=[{year:w.year,day:22,to:'c35',from:t.id,amount:1000}];
for(const club of Object.values(w.teams))F.accrue10(w,club);
D.day20(w);D.careerDay21(w);V.distress22(w);
w.prepared=w.day;
if(t.watch11?.action!=='warning')throw Error('Geen waarschuwing gepubliceerd.');
writeFileSync(process.argv[1]+'/begin.json',JSON.stringify({format:'ssl-backup-1',w}));
""",folder],env={**environ,"SSL_SITE":str(folder)},check=True)
    with install(browser,archive,touch=True) as page:
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        load(page,folder/'begin.json','FC Twente')
        for opening in [True,False]:
            tap(page,'tab:Menu')
            tap(page,'go15:Wereld:')
            tap(page,'go15:Wereld:Toezicht')
            expect(page.locator('.book11')).to_contain_text('Financieel toezicht')
            tap(page,'filter20:Uitgaven')
            warning=page.locator('.record11').filter(has_text='FC Twente').filter(has_text='Officiële waarschuwing').first
            expect(warning).to_contain_text('dag 21')
            if opening:
                expect(warning).to_contain_text('Nog van kracht')
            else:
                expect(warning).to_contain_text('Toezicht beëindigd op')
                expect(warning).to_contain_text('dag 22')
                expect(warning).not_to_contain_text('Nog van kracht')
            for width in [320,390,568]:
                page.set_viewport_size(dict(width=width,height=740))
                bad=page.evaluate("""() => [...document.querySelectorAll('html,.record11,.book11,.record11 button,.record11 small')]
                     .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                assert not bad,bad
            warning.locator('[data-act="toezicht11:club:c4"]').tap()
            sheet=page.locator('#sheet[open]')
            expect(sheet).to_contain_text('FC Twente')
            tap(page,'close')
            tap(page,'tab:Menu')
            tap(page,'go15:Geld:')
            tap(page,'go15:Geld:Toezicht')
            lead=page.locator('.besluit46 h2:visible')
            if opening:
                expect(lead).to_have_text('Officiële waarschuwing')
                expect(page.locator('.payments49:visible')).to_contain_text('1.000.000')
            else:
                expect(lead).not_to_have_text('Officiële waarschuwing')
            print('Financiën',lead.inner_text(),'· register',warning_state(opening),flush=True)
            tap(page,'tab:Overzicht')
            if opening:
                page.set_default_timeout(120000)
                page.locator('[data-act=nextday]:visible').first.tap()
                expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)
        w=export(page,folder/'eind.gz')
        club=w['teams']['c4']
        actions=[(r['day'],r['action']) for r in w['decisions11'] if r['id']=='c4']
        assert actions==[(21,'warning'),(22,'clear')],actions
        assert w['day']==22 and not club.get('watch11') and club['cash']>0,club['cash']
        assert not any(b['from']=='c4' for b in w['globe20']['bills'])
        assert not errors,errors
        print('FC Twente, kas na ontvangst',club['cash'],'·',actions)

def warning_state(opening):
    return 'actief' if opening else 'opgeheven'

if __name__=='__main__':
    with TemporaryDirectory() as work, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(environ.get('PROEFZIP',ZIP)),Path(work))
        finally:browser.close()
