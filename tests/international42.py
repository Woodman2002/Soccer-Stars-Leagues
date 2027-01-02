"""Echte marktroute op een offline telefoon. De kas is een geïsoleerde proefwaarde."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from time import perf_counter
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,click,export,DIST,ZIP
from facilities import load,tap

def page(p,key):
    expect(p.locator('.foreignBid49 [data-bid-page]:visible')).to_have_count(1)
    expect(p.locator('.foreignBid49 [data-bid-page="'+key+'"]')).to_be_visible()
    if key!='review':expect(p.locator('#submitBorder42')).to_be_hidden()
    expect(p.locator('.foreignBid49 [data-bid-step="talk"]')).to_have_count(0)

def step(p,key):
    p.locator('.foreignBid49 .bidSteps49 [data-bid-step="'+key+'"]').tap()
    page(p,key)

def back(p):
    p.locator('.foreignBid49 .bidBack49 button').tap()
    page(p,'profile')

def open_step(p,action):
    tap(p,action)
    page(p,'club')
    p.locator('.foreignBid49 [data-bid-page="club"] .bidGo49').tap()
    page(p,'contract')
    p.locator('.foreignBid49 [data-bid-page="contract"] .bidGo49').tap()
    page(p,'review')

def trial(browser,folder,archive,shots):
    backup=folder/'scout.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=oudeBeginstand(23901);
w.teams.c0.cash=500000;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,archive,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(25000)
        click(p,'tab:Menu')
        start=perf_counter()
        click(p,'go15:Transfers:')
        expect(p.locator('#markettext')).to_be_visible(timeout=20000)
        print('Open markt',round(perf_counter()-start,2),'s')
        tap(p,'dealview:international')
        p.locator('#markettext').fill('Rafael Nascimento')
        tap(p,'findmarket')
        ident='p5bjffl-0'
        target='bid:extBRA:'+ident
        expect(p.locator('[data-act="'+target+'"]')).to_contain_text('Rafael Nascimento')
        tap(p,target)
        page(p,'profile')
        expect(p.locator('#sheet')).to_contain_text('Brazilië')
        expect(p.locator('#outerCost')).to_be_hidden()
        expect(p.locator('#outerPay')).to_be_hidden()
        p.locator('.foreignBid49 [data-bid-step="quality"]').tap()
        page(p,'quality')
        expect(p.locator('#sheet .abilities16')).to_be_visible()
        back(p)
        open_step(p,target)
        expect(p.locator('#outerYears')).to_have_value('3')
        expect(p.locator('#outerRole')).to_have_value('0')
        expect(p.locator('#outerPay')).to_have_value('3.350')
        amount=p.locator('#outerCost')
        expect(amount).to_have_value('2.022.000')
        expect(p.locator('#outerSign')).to_have_value('8.000')
        existing=p.locator('#sheet details.cover42').filter(has_text='Bestaande lasten')
        expect(existing.locator('summary')).to_contain_text('Exclusief dit bod')
        expect(existing.locator('summary')).to_contain_text('Volgende betaaldag')
        existing.locator('summary').tap()
        expect(existing.locator('.breakdown42')).to_be_visible()
        for item in ['Spelers','Trainer','Loonachterstand','Licentie']:
            expect(existing.locator('.breakdown42')).to_contain_text(item)
        old=existing.inner_text()
        expect(p.locator('#steps42')).to_have_text('Bied per € 1.000 voor de transfersom en het tekengeld. Het weekloon gaat per hele euro.')
        summary=p.locator('#outerProposal .breakdown42')
        for line in ['De club vraagt voor de transfer','De speler vraagt per week','Je betaalt direct','2.030.000','Over in de clubkas','497.970.000','174.200']:
            expect(summary).to_contain_text(line)
        step(p,'club')
        p.locator('.offerDraft49 summary').tap()
        expect(p.locator('.higherDraft49')).to_contain_text('458.000 meer')
        p.locator('#staffDraft49').tap()
        for key,text in [('Cost','2.480.000'),('Pay','3.900'),('Sign','5.000'),('Years','3')]:
            expect(p.locator('#outer'+key)).to_have_value(text)
        for total in ['2.485.000','202.800','497.515.000']:
            expect(summary).to_contain_text(total)
        p.locator('#restoreQuote49').tap()
        for key,text in [('Cost','2.022.000'),('Pay','3.350'),('Sign','8.000')]:
            expect(p.locator('#outer'+key)).to_have_value(text)
        p.locator('.offerDraft49 summary').tap()
        for bad in ['0,01','-1.000,00','1e6','42.6.77000','4.200,00','','20,000','5000.00']:
            amount.fill(bad)
            expect(p.locator('#submitBorder42')).to_have_count(0)
            expect(amount).to_have_attribute('aria-invalid','true')
            expect(p.locator('#outerClubError')).to_be_visible()
        amount.fill('€ 1.800.000,00')
        expect(summary).to_contain_text('222.000 minder')
        expect(summary).to_contain_text('498.192.000')
        amount.fill('2022000')
        amount.blur()
        expect(amount).to_have_value('2.022.000')
        step(p,'contract')
        p.locator('#outerPay').fill('0')
        p.locator('#outerPay').blur()
        expect(p.locator('#outerPay')).to_have_attribute('aria-invalid','true')
        assert not p.locator('#outerPay').evaluate('e=>e.checkValidity()')
        expect(p.locator('#outerTermsError')).to_be_visible()
        expect(p.locator('#submitBorder42')).to_have_count(0)
        p.locator('#outerPay').fill('35000,00')
        expect(summary).to_contain_text('1.820.000')
        step(p,'review')
        assert existing.inner_text()==old
        step(p,'contract')
        # The earlier price remains a valid manual input. Recalculate both
        # annual amounts, then send the new personal quote on the next visit.
        p.locator('#outerPay').fill('3.342,00')
        expect(summary).to_contain_text('173.784')
        p.locator('#outerPay').fill('3.353,00')
        expect(summary).to_contain_text('174.356')
        p.locator('#outerPay').blur()
        back(p)
        open_step(p,target)
        expect(p.locator('#outerPay')).to_have_value('3.353')
        for width,height in [(320,568),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=width,height=height))
            for key in ['club','contract','review']:
                step(p,key)
                bad=p.evaluate("""() => [...document.querySelectorAll('html,#sheet,.border42,.bidSteps49 button,.identity42,.terms29,.deal-quick,.offer16,#outerProposal,.border42 .abilities16,.bidLine42,.breakdown42,.role42,.euros42')]
                .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                assert not bad,(key,width,bad)
            if shots:
                p.locator('#sheet').evaluate('e=>e.scrollTop=0')
                p.screenshot(path=shots/f'brazil-{width}.png')
                existing.evaluate('e=>e.scrollIntoView({block:"center"})')
                p.screenshot(path=shots/f'lasten-{width}.png')
                for key,css,name in [('contract','.terms29','invoer'),('review','#outerProposal .breakdown42','kosten')]:
                    step(p,key)
                    p.locator('.foreignBid49 [data-bid-page="'+key+'"] '+css).evaluate('e=>e.scrollIntoView({block:"center"})')
                    p.screenshot(path=shots/f'{name}-{width}.png')
        back(p)
        expect(p.locator('#sheet [data-act="rent42:extBRA:'+ident+'"]')).to_have_count(0)
        expect(p.locator('#sheet')).to_contain_text('onvoldoende contractduur')
        tap(p,target)
        page(p,'club')
        step(p,'contract')
        expect(p.locator('#outerPay')).to_have_value('3.353')
        # A manual salary between normal steps must be honoured exactly.
        p.locator('#outerPay').fill('3353')
        step(p,'club')
        p.locator('#outerCost').fill('1600000')
        step(p,'review')
        p.locator('#submitBorder42').tap()
        expect(p.locator('#answer42')).to_contain_text('Tegenbod')
        step(p,'club')
        p.locator('#outerCost').fill('2022000')
        step(p,'review')
        expect(p.locator('#outerPay')).to_have_value('3.353')
        p.locator('#submitBorder42').tap()
        expect(p.locator('#sheet')).not_to_be_visible(timeout=15000)
        expect(p.get_by_text('Internationale voorstellen').first).to_be_visible()
        click(p,'tab:Overzicht')
        first=export(p,folder/'bieding.gz')
        offer=next(o for o in first['crossBids42'] if o['id']==ident)
        assert offer['due']==2 and offer['role']==0 and offer['weekly']==3.353
        assert first['teams']['c0']['cash']==500000
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').tap()
        expect(p.locator('.bar15')).to_contain_text('PSV')
        for i in range(2):
            click(p,'nextday')
        # The due date is the final opportunity to react. Settlement
        # follows only when the calendar moves beyond this day.
        due=export(p,folder/'beslisdag.gz')
        assert due['day']==offer['due'] and offer in due['crossBids42']
        click(p,'nextday')
        end=export(p,folder/'gekocht.gz')
        teams=end['teams']
        home=teams['c0']
        abroad=end['globe20']['nations']['nBRA']['depth21']
        assert all(x['id']!=ident for x in abroad)
        assert sum(x['id']==ident for t in teams.values() for x in t['roster'])==1
        bought=next(x for x in home['roster'] if x['id']==ident)
        assert bought['week17']==3.353 and bought['contract']==3
        assert len([x for x in end['foreignFlows42'] if x['id']==ident])==1
        print('OK landfilter, rol, huurweigering, tegenbod, opslaan, herladen, transfer en registratie',home['cash'])

def rental(browser,folder,archive):
    with install(browser,archive,touch=True) as p:
        load(p,folder/'scout.json')
        p.set_default_timeout(25000)
        tap(p,'tab:Menu')
        tap(p,'go15:Transfers:')
        tap(p,'dealview:loan')
        p.locator('#markettext').fill('Aitor Álvarez')
        tap(p,'findmarket')
        ident='p1sq2dt1-2'
        target='rent42:extESP:'+ident
        tap(p,target)
        page(p,'profile')
        tap(p,target)
        page(p,'club')
        expect(p.locator('#outerCost')).to_have_value('45.000')
        step(p,'contract')
        expect(p.locator('#outerYears,#outerPay,#outerSign')).to_have_count(0)
        p.locator('#outerShare').select_option('0.5')
        expect(p.locator('#outerAsk')).to_contain_text('110.000')
        step(p,'club')
        expect(p.locator('#outerClubAsk')).to_contain_text('110.000')
        expect(p.locator('#outerCost')).to_have_value('45.000')
        p.locator('#outerCost').fill('110000')
        step(p,'review')
        expect(p.locator('#outerProposal')).to_contain_text('50%')
        expect(p.locator('#outerProposal')).to_contain_text('geen koopoptie')
        p.locator('#submitBorder42').tap()
        expect(p.locator('#sheet')).not_to_be_visible(timeout=15000)
        tap(p,'tab:Overzicht')
        saved=export(p,folder/'huurbod.gz')
        offer=next(o for o in saved['crossBids42'] if o['id']==ident)
        assert offer['loan'] and offer['fee']==110 and offer['share']==.5
        assert saved['teams']['c0']['cash']==500000
        print('OK huurbod, loonaandeel, gewijzigde vraagprijs en controle zonder voortijdige betaling')

def expiry(browser,folder,archive):
    # Isolate a negotiation outside the summer window. This does not play
    # a season. Activation and renewal are covered in international42.test.
    backup=folder/'contract-end.json'
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C}=await engine();
const w=C.createWorld('c0',23901);
w.day=110;w.teams.c0.cash=500000;
writeFileSync(process.argv[1],JSON.stringify({format:'ssl-backup-1',w}));
""",str(backup)],check=True)
    with install(browser,archive,touch=True) as p:
        load(p,backup)
        p.set_default_timeout(25000)
        click(p,'tab:Menu')
        click(p,'go15:Transfers:')
        tap(p,'dealview:international')
        p.locator('#markettext').fill('Rafael Nascimento')
        tap(p,'findmarket')
        ident='p5bjffl-0'
        target='bid:extBRA:'+ident
        tap(p,target)
        page(p,'profile')
        open_step(p,'expiry42:extBRA:'+ident)
        expect(p.locator('#sheet')).to_contain_text('kan verlengen of vertrekken')
        expect(p.locator('#outerCost')).to_have_count(0)
        expect(p.locator('#outerProposal .breakdown42')).to_contain_text('Saldo bij gelijkblijvende kas')
        p.locator('#submitBorder42').tap()
        expect(p.locator('#sheet')).not_to_be_visible(timeout=15000)
        expect(p.get_by_text('Bij contracteinde · onder voorbehoud').first).to_be_visible()
        click(p,'tab:Overzicht')
        first=export(p,folder/'voorstel.gz')
        offer=next(o for o in first['expiring42'] if o['id']==ident)
        assert offer['fee']==0 and offer['expiry'] and offer['to']=='c0'
        assert first['teams']['c0']['cash']==500000
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').tap()
        click(p,'tab:Menu')
        click(p,'go15:Transfers:')
        tap(p,'dropExpiry42:'+ident+':c0')
        click(p,'tab:Overzicht')
        last=export(p,folder/'ingetrokken.gz')
        assert offer not in last.get('expiring42',[]) and last['teams']['c0']['cash']==500000
        assert any(x['id']==ident for x in last['globe20']['nations']['nBRA']['depth21'])
        print('OK aflopend contract, offline openen, intrekken, werkgever en kassen')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:
            expiry(browser,Path(temp),opt.archive)
            trial(browser,Path(temp),opt.archive,opt.shots)
            rental(browser,Path(temp),opt.archive)
        finally:browser.close()
