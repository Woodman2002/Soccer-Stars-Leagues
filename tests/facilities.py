"""Offline release and migration checks. Financial test situations are local fixtures."""
from pathlib import Path
import json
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
        split=p.locator('.project37 .siteLine b span').evaluate_all("""nodes=>nodes.filter(n=>n.getClientRects().length>1).map(n=>n.innerText)""")
        assert not split,split

def load(p,backup,club='PSV'):
    p.set_default_timeout(10000)
    p.on('pageerror',lambda e: print('ERROR',e,flush=True))
    with p.expect_file_chooser() as picker:
        click(p,'import')
    picker.value.set_files(backup)
    p.locator('.hero31 [data-act^="load:"]').click()
    expect(p.locator('.bar15')).to_contain_text(club)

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

def check_amount(project,label,amount,signed=False):
    sign=('−' if amount<0 else '+' if amount>0 else '') if signed else ''
    number=f'{round(abs(amount)*1000):,}'.replace(',','.')
    expect(project.locator('.siteLine').filter(has_text=label).locator('b')).to_have_text(sign+'€ '+number)

def rights(browser,folder,save,right):
    # Isolate a funded first comfort upgrade in a copy of the owner's
    # exported sports park. The sale and its immediate cash were tested first.
    before=save['teams']['c0']['cash']=right+50000
    backup=folder/'bouwrecht.json'
    backup.write_text(json.dumps({'format':'ssl-backup-1','w':save}))
    amount=f'{right*1000:,}'.replace(',','.')
    with install(browser,ZIP,touch=True) as p:
        load(p,backup)
        menu(p)
        tap(p,'site37:view:stand')
        project=p.locator('.project37')
        expect(project).to_contain_text('Bouwrechten sportpark')
        expect(project).to_contain_text(amount)
        check_amount(project,'Gebruik en service per jaar',save['teams']['c0']['site37']['rent42'])
        check(p)
        shot(p,'11-sportpark')
        project.locator('summary').filter(has_text='Herstellen').tap()
        tap(p,'site37:quote:stand:renew')
        expect(project).not_to_contain_text('Bouwrechten inbegrepen')
        for kind in ('section','upgrade'):
            tap(p,'site37:view:stand')
            tap(p,'site37:quote:stand:'+kind)
            expect(project.locator('.siteLine').filter(has_text='Bouwrechten inbegrepen')).to_contain_text(amount)
            expect(project).to_contain_text('Bouwtijd')
            check(p)
        shot(p,'12-eerste-verbetering')
        tap(p,'site37:build:stand:upgrade')
        expect(p.locator('.unit37.stand')).to_contain_text('Bouwrechten in depot')
        click(p,'tab:Overzicht')
        started=export(p,folder/'depot.gz')['teams']['c0']
        job=started['construction']
        assert job['right42']==right and job['cost']>right
        assert started['cash']==before-job['cost']
    with install(browser,ZIP,touch=True) as p:
        load(p,folder/'depot.gz')
        menu(p)
        tap(p,'site37:view:stand')
        tap(p,'site37:stop:stand')
        expect(p.locator('.siteLine').filter(has_text='Waarvan bouwrechten')).to_contain_text(amount)
        check(p)
        shot(p,'13-bouwrecht-annuleren')
        tap(p,'site37:cancel:stand')
        click(p,'tab:Overzicht')
        cancelled=export(p,folder/'gestopt.gz')['teams']['c0']
        # The usual start payment plus cancellation fee apply only to works.
        assert cancelled['cash']==round(before-(job['cost']-right)*.325,3)
        assert cancelled['site37']['right42']==right and not cancelled.get('construction')
        assert cancelled['site37']['rent42']==save['teams']['c0']['site37']['rent42']
        assert cancelled['facilities']['stand']==0 and cancelled['site37']['seats']==3000
        print('Bouwrechten bij renovatie, uitbreiding en comfort, reservering, herladen en annulering OK',flush=True)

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
        setup=run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_finance:F,world_facilities:G}=await engine();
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
const terms=G.saleTerms11(w,t,'stand'),venue=F.settlement(w,t).venue42;
const forecast=terms&&F.stadiumForecast(w,t,{seats:3000,stand:1,commerce:G.effective(t,'commerce'),moved:true,support42:terms.support42});
console.log(JSON.stringify({terms,venue,forecast}));
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup),'yes' if debt else 'no'],check=True,stdout=-1)
        detail=json.loads(setup.stdout)
        terms=detail['terms']
        with install(browser,ZIP,touch=True) as p:
            load(p,backup)
            if debt:
                click(p,'tab:Menu')
                click(p,'go15:Geld:')
                figures=p.locator('details').filter(has=p.locator('summary').filter(has_text='Al verrekend in de begroting')).last
                figures.locator('summary').first.tap()
                expect(figures).to_contain_text('Verhuur stadionruimtes')
                check(p)
            menu(p)
            if not debt:shot(p,'04-eigenaar',True)
            tap(p,'site37:view:stand')
            check(p)
            if debt:
                rebuild=terms['rebuild42']
                assert detail['venue']>0 and terms['rent42']>0
                check_amount(p.locator('.project37'),'Zaalhuur dit seizoen',detail['venue'])
                assert rebuild['cost']>terms['sale'] and rebuild['days']>0
                assert (rebuild['level'],rebuild['seats'])==(8,35000)
                tap(p,'site37:sale:stand')
                check(p)
                project=p.locator('.project37')
                expect(project).to_contain_text('Opbrengst hele stadion')
                expect(project).to_contain_text('sportpark op niveau 1')
                expect(project).to_contain_text('35.000 → 3.000')
                expect(project).to_contain_text('Boekverlies')
                warning=project.locator('.voice37.concern37')
                expect(warning).to_contain_text('definitief kwijt')
                expect(warning).to_contain_text('Terugbouwen kost tijd en meer geld')
                expect(warning).to_contain_text('De zaalhuur daalt')
                f=detail['forecast']
                assert f['venue42']<0
                check_amount(project,'Gebruik en service per jaar',terms['rent42'])
                check_amount(project,'Verschil zaalhuur per jaar',f['venue42'],True)
                # Annual capacity costs before and after the move at PSV.
                # Both the room rental and the fee must count exactly once.
                check_amount(project,'Netto verschil per jaar',f['income']+terms['saving']+25-2,True)
                expect(project).to_contain_text('vraag naar kaarten en fanartikelen')
                support=terms['support42']
                assert support['loss']>0 and support['missed']>0
                expect(project).to_contain_text(f"{support['loss']} punten")
                expect(project).to_contain_text(f"{support['missed']:,} vaste bezoekers".replace(',','.'))
                agreement=project.locator('.yield37.minus37')
                number=lambda n: f'{n:,}'.replace(',','.')
                assert rebuild['right']==terms['sale']
                expect(agreement).to_contain_text('Bouwrechten sportpark')
                expect(agreement).to_contain_text(number(terms['sale']*1000))
                expect(agreement).to_contain_text('eerste uitbreiding of comfortverbetering')
                expect(project).not_to_contain_text(number(rebuild['cost']*1000))
                expect(project).not_to_contain_text('bouwdagen')
                expect(project.locator('[data-act="site37:sell:stand"]')).to_contain_text(number(terms['sale']*1000))
                assert not p.locator('#remove42,[data-act^="site37:sellPart:"],[data-act^="site37:quotePart:"]').count()
                shot(p,'10-noodverkoop')
                project.locator('summary').filter(has_text='netto verschil').tap()
                check_amount(project,'Onderhoud en huur',terms['saving'],True)
                check(p)
                project.locator('details[open]').evaluate("(e)=>e.scrollIntoView({block:'center',behavior:'instant'})")
                shot(p,'14-jaarverschil')
                tap(p,'site37:sell:stand')
                expect(p.locator('.unit37.stand')).to_contain_text('Sportpark Eindhoven')
                expect(p.locator('.unit37.stand')).to_contain_text('Bouwrechten')
                tap(p,'site37:log')
                expect(p.locator('#sheet')).to_contain_text('Philips Stadion')
                check(p)
                click(p,'close')
                click(p,'tab:Overzicht')
                park=export(p,folder/'sportpark.gz')
                sold=park['teams']['c0']
                assert sold['cash']==terms['closing'] and sold['flows']['liquidation']==terms['sale']
                assert sold['facilities']['stand']==0 and sold['site37']['seats']==3000
                assert sold['site37']['moved'] and sold['site37']['stand']['book']==0
                assert sold['site37']['right42']==terms['sale']
                assert sold['site37']['rent42']==terms['rent42']
                print('Noodverkoop met waarschuwing zonder herbouwraming, verhuizing en geschiedenis OK',flush=True)
                rights(browser,folder,park,terms['sale'])
                continue
            assert terms is None
            assert not p.locator('[data-act="site37:sale:stand"],[data-act^="site37:sellPart:"]').count()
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
