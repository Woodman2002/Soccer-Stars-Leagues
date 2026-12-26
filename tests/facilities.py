"""Offline release and migration checks. Financial test situations are local fixtures."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from subprocess import run
from sys import argv
from playwright.sync_api import sync_playwright,expect
from browser import VERSION
from coach_upgrade import install,click,export,seed_next_draw,DIST,ZIP

def shot(p,name,overview=False):
    target=p.locator('.sites37') if overview else p
    target.screenshot(path=DIST/('beelden-'+VERSION)/(name+'.png'),animations='disabled')

def check(p):
    for width,height in [(320,568),(568,320),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        bad=p.evaluate("""() => [...document.querySelectorAll('html,.grid37,.sites37 button,.project37,.project37 button,#sheet[open],.unit37,.biz9-form')]
         .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
        assert not bad,bad[:4]

def load(p,backup):
    p.set_default_timeout(10000)
    p.on('pageerror',lambda e: print('ERROR',e,flush=True))
    with p.expect_file_chooser() as picker:
        click(p,'import')
    picker.value.set_files(backup)
    p.locator('.hero31 [data-act^="load:"]').click()
    expect(p.locator('.bar15')).to_contain_text('PSV')

def menu(p):
    click(p,'tab:Menu')
    click(p,'go15:Bestuur:')
    click(p,'go15:Bestuur:Accommodatie')
    expect(p.locator('.unit37')).to_have_count(6)
    check(p)

def tap(p,key):
    root=p.locator('#sheet') if p.locator('#sheet[open]').count() else p
    root.locator('[data-act="'+key+'"]:visible').first.tap()
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true')

def test(browser,folder):
    with install(browser,Path(argv[1])) as p:
        expect(p.locator('.bottomnote')).to_contain_text('2.36')
        click(p,'setup:career')
        p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').click()
        p.locator('#sheet [data-act^="pickdivision:"]').first.click()
        click(p,'pickteam:c0')
        seed_next_draw(p,23722)
        click(p,'newcareer')
        click(p,'ct34:sign:c0')
        click(p,'nextday')
        a=export(p,folder/'old.gz')
    with install(browser,ZIP,touch=True) as p:
        load(p,folder/'old.gz')
        b=export(p,folder/'current.gz')
        for k,t in a['teams'].items():
            for field in ('cash','prestige','facilities','academy','commerce9'):
                assert b['teams'][k].get(field)==t.get(field),(k,field)
        menu(p)
        expect(p.locator('.stand.open37,.unit37.stand')).to_contain_text('Philips Stadion')
        shot(p,'01-trainer',True)
        tap(p,'site37:view:training')
        check(p)
        tap(p,'site37:quote:training:upgrade')
        shot(p,'02-bestuursverzoek')
        assert not p.locator('[data-act^="site37:build:"]').count()
        tap(p,'site37:ask:training:upgrade:squad')
        check(p)
        shot(p,'03-reactie')
        print('Overleg',p.locator('#sheet').inner_text()[:145],flush=True)
        click(p,'close')
        tap(p,'support35:medical')
        tap(p,'choose35:medical:1')
        expect(p.locator('.medical .staff37')).to_contain_text('Intensief')
    for debt in [False,True]:
        backup=folder/'owner.json'
        run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_finance:F}=await engine();
let w=C.createWorld('c0',23714),t=w.teams.c0;
// Restore the funded construction case from V. The new opening cash
// cannot cover even the stand, so it correctly has no confirm button.
if(process.argv[2]==='no'){
 t.cash=t.opening=8883.799;
 t.start9=F.balance9(w,t).equity;
}
D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
if(w.owner21.active!==t.id)throw Error('ownership');
t.site37.training.state=61;if(process.argv[2]==='yes')t.cash=-500;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),'yes' if debt else 'no'],check=True)
        with install(browser,ZIP,touch=True) as p:
            load(p,backup)
            menu(p)
            if not debt:shot(p,'04-eigenaar',True)
            tap(p,'site37:view:stand')
            check(p)
            if debt:
                tap(p,'site37:sale:stand')
                check(p)
                shot(p,'10-noodverkoop')
                tap(p,'site37:sell:stand')
                expect(p.locator('.unit37.stand')).to_contain_text('Sportpark Eindhoven')
                tap(p,'site37:log')
                expect(p.locator('#sheet')).to_contain_text('Philips Stadion')
                check(p)
                print('Verhuizing en geschiedenis OK')
                continue
            shot(p,'05-stadion')
            for kind in ('upgrade','section','tier'):
                tap(p,'site37:quote:stand:'+kind)
                check(p)
                expect(p.locator('.yield37')).to_contain_text('Geschat netto')
                expect(p.locator('.project37')).to_contain_text('35.000 · gelijk' if kind=='upgrade' else '8 / 10 · gelijk')
                if kind=='tier':shot(p,'06-uitbreiding')
                p.locator('.project37 summary').filter(has_text='berekend').tap()
                expect(p.locator('details[open]')).to_contain_text('15% minder vraag')
                check(p)
                if kind!='tier':tap(p,'site37:view:stand')
            tap(p,'site37:build:stand:tier')
            tap(p,'site37:policy')
            shot(p,'07-onderhoud')
            tap(p,'site37:choose:1')
            tap(p,'site37:set:1')
            for k in ('training','academy','medical','commerce','scouting'):
                tap(p,'site37:view:'+k)
                check(p)
                if k=='training':
                    for task in ('repair','part','renew'):
                        p.locator('.project37 summary').filter(has_text='Herstellen').tap()
                        tap(p,'site37:quote:training:'+task)
                        check(p)
                        if task=='renew':shot(p,'08-renovatie')
                        if task!='renew':tap(p,'site37:view:training')
                    tap(p,'site37:build:training:renew')
                else: click(p,'close')
            expect(p.locator('.grid37 progress')).to_have_count(2)
            click(p,'tab:Overzicht')
            c=export(p,folder/'two.gz')
            assert c['teams']['c0']['parallel37']['type']=='renew'
        with install(browser,ZIP,touch=True) as p:
            load(p,folder/'two.gz')
            menu(p)
            expect(p.locator('.grid37 progress')).to_have_count(2)
            shot(p,'09-projecten',True)
            tap(p,'site37:view:training')
            tap(p,'site37:stop:training')
            tap(p,'site37:cancel:training')
            expect(p.locator('.grid37 progress')).to_have_count(1)
            click(p,'tab:Menu')
            click(p,'go15:Geld:')
            p.locator('summary').filter(has_text='Prijzen en sponsorcontract').first.tap()
            p.locator('#biz9premium').select_option('15')
            p.locator('#biz9ticket').fill('13')
            check(p)
            tap(p,'business9')
            click(p,'tab:Overzicht')
            click(p,'nextday')
            d=export(p,folder/'after.gz')
            assert d['teams']['c0']['pricing9']['ticket']==13
            assert d['teams']['c0']['site37']['mode']==1
            assert d['teams']['c0']['construction']==c['teams']['c0']['construction']
            print('Eigenaar, bouwdepot, twee projecten, export, hervatten, stoppen, prijzen en onderhoud OK',flush=True)

    # Trainer with a busy ground and modest comfort. Isolate the ticket market.
    backup=folder/'supporters.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F}=await engine();
const w=C.createWorld('c0',23718),t=w.teams.c0;
// Retain the original funding of the construction test.
t.cash=t.opening=10233.931;
t.facilities.stand=4;t.fans9=75000;
w.day=18;F.saleDay9(w);
const games=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id);
for(const f of games.slice(0,4))F.gameSales9(w,f,t,w.teams[f.a]);
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        menu(p)
        tap(p,'site37:view:stand')
        check(p)
        expect(p.locator('.voice37')).to_contain_text('Supporters vragen')
        shot(p,'19-supporters')
        tap(p,'site37:quote:stand:upgrade')
        check(p)
        shot(p,'20-overleg')
        tap(p,'site37:ask:stand:upgrade:fans')
        check(p)
        expect(p.locator('#sheet')).to_contain_text('Supporters vragen om meer comfort')
        shot(p,'21-antwoord')
        print('Supporterswens en bestuursgesprek OK',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:test(browser,Path(temp))
        finally:browser.close()
