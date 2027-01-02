"""Toets meewerken aan een stap hoger bij verlengen en kopen op de offline Pages-ZIP."""
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from facilities import load, tap
from voorcontract42 import find, market


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_prices:P}=await engine();
const sample=oudeBeginstand(23901);
for(const office of [false,true]){
 const w=structuredClone(sample),t=w.teams[office?'c2':'c0'];
 if(office){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  if(w.owner21.active!==t.id||w.club===t.id)throw Error('Geen aparte eigenaar');
 }
 // Isolate a sporting exit request without requiring a season of matches.
 t.cash=500000;
 const p=t.roster[0],m=p.mood17;
 Object.assign(m,{state:3,sport41:true,request:'Transfer',departure42:{
  club:t.id,cause:'Doorbraak',status:'open',from:w.year,day:w.day,division:t.division,
  review:w.year,reviewDay:35,eligible:m.eligible,share:1,role:m.role,trust:50,sporting:true,noRenew:true,request:'Transfer'}});
 const q=D.proposal(w,t,p,t,p.contract+1,m.role);
 const improved=D.negotiate20(w,t,p,q,{step42:true});
 if(q.willing||!improved?.willing)throw Error('Deze speler moet voorwaardelijk willen blijven');
 const seller=w.teams.c1,player=seller.roster.find(a=>a.id==='pgefsm-0');
 player.terms20={step42:true};
 t.roster[1].terms20={step42:true,stepBroken42:true};
 if(P.stepUp42(w,seller,t)===office||Number.isFinite(P.clause28(player,w,seller,t)))throw Error('Onverwacht sportief perspectief');
 writeFileSync(process.argv[1]+'/'+(office?'office':'main')+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def fits(page,tag,shots):
    failed=page.evaluate("""() => [...document.querySelectorAll('html,#sheet,.sheetbody,.amountInput42,.clauses20,#stepOffer42,#stepDetails42,#stepBid42,#signedStep42,#dialogue34')]
      .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.innerText.slice(0,42),e.scrollWidth,e.clientWidth])""")
    assert not failed,(tag,failed)
    if shots:
        page.screenshot(path=shots/f'{tag}.png',animations='disabled')


def trial(browser,archive,folder,shots):
    for office in [False,True]:
        with install(browser,archive,touch=True) as page:
            key='office' if office else 'main'
            page.set_viewport_size(dict(width=390,height=844))
            load(page,folder/(key+'.json'))
            page.set_default_timeout(20000)
            page.on('dialog',lambda dialog:dialog.accept())
            tap(page,'tab:Menu')
            if office:
                tap(page,'go15:Eigendom:')
                tap(page,'office42:Selectie:Contracten')
            else:
                tap(page,'go15:Selectie:')
                page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
            if office:tap(page,'player:0:Beheer')
            tap(page,'renew:0')
            expect(page.locator('#step42')).to_have_count(0)
            step=page.locator('[data-clause20="step42"]')
            general=page.locator('[data-clause20="buyout"]')
            ask=page.locator('[data-act="playerTalk34:offer"]')
            sign=page.locator('[data-act^="signrenew:"]')
            expect(page.locator('#agent17')).to_contain_text('mee te werken aan een stap hoger')
            expect(step).not_to_be_checked()
            expect(page.locator('#stepOffer42')).to_contain_text('Meewerken aan een stap hoger')
            expect(page.locator('#stepOffer42 input[type=number]')).to_have_count(0)
            if not office:
                # The agent may ask for the promise in a genuine counteroffer.
                tap(page,'playerTalk34:offer')
                expect(page.locator('#dialogue34')).to_contain_text('Tegenvoorstel')
                tap(page,'playerTalk34:copy')
                expect(step).to_be_checked()
            else:
                step.check()
            expect(page.locator('#stepDetails42')).to_contain_text('vertrouwen')
            page.locator('.terms28 summary').tap()
            buyout=page.locator('#releasePrice28')
            general.check()
            expect(step).to_be_checked()
            expect(buyout).to_be_visible()
            buyout.fill('2500500')
            expect(ask).to_be_disabled()
            expect(page.locator('#agent17')).to_contain_text('hele duizenden')
            buyout.fill('2525000')
            buyout.blur()
            release=page.locator('[data-clause20="release"]')
            release.check()
            step.uncheck()
            expect(general).to_be_checked()
            expect(release).to_be_checked()
            step.check()
            expect(general).to_be_checked()
            expect(release).to_be_checked()
            expect(buyout).to_have_value('2.525.000')
            if not office:
                # Keep the plain promise without any separate price clause.
                general.uncheck()
                release.uncheck()
                expect(step).to_be_checked()
                expect(buyout).to_be_hidden()
            page.locator('#stepDetails42 summary').tap()
            for width,height in [(320,568),(568,320),(390,844)]:
                page.set_viewport_size(dict(width=width,height=height))
                page.locator('#stepOffer42').evaluate('el=>el.scrollIntoView({block:"center"})')
                fits(page,key+'-afspraak-'+str(width),shots)
            page.locator('#ask17').tap()
            tap(page,'playerTalk34:offer')
            expect(page.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
            if office:expect(page.locator('#dialogue34')).to_contain_text('2.525.000')
            else:expect(page.locator('#dialogue34')).not_to_contain_text('2.525.000')
            expect(sign).to_be_enabled()
            tap(page,'close')
            if office:tap(page,'player:0:Beheer')
            tap(page,'renew:0')
            if office:
                expect(general).to_be_checked()
                expect(release).to_be_checked()
                expect(buyout).to_have_value('2.525.000')
            expect(step).to_be_checked()
            expect(sign).to_be_enabled()
            sign.tap()
            expect(page.locator('#sheet')).to_be_hidden()
            # The sheet closes before saveWorld and the roster redraw finish.
            # A tap while the UI is still locked would target the old roster.
            expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=20000)
            tap(page,'player:0:Beheer')
            expect(page.locator('#signedStep42')).to_contain_text('Meewerken aan een stap hoger')
            expect(page.locator('#signedStep42')).not_to_contain_text('€')
            expect(page.locator('#signedStep42')).to_contain_text('Doorbraak')
            expect(page.locator('#signedStep42')).to_contain_text('na een trainerswissel')
            if office:
                expect(page.locator('#sheet')).to_contain_text('Afkoop € 2.525.000')
                expect(page.locator('#sheet')).to_contain_text('Degradatieclausule')
            page.locator('#signedStep42 summary').tap()
            page.locator('#signedStep42').scroll_into_view_if_needed()
            fits(page,key+'-ondertekend',shots)
            tap(page,'close')
            tap(page,'player:1:Beheer')
            expect(page.locator('#signedStep42')).to_contain_text('al eens geschonden')
            expect(page.locator('#signedStep42')).to_contain_text('nog steeds op medewerking')
            tap(page,'close')
            if office:
                tap(page,'back15')
                tap(page,'office42:Transfers:Markt')
            else:
                market(page)
            find(page,'Jens Postma','c1','pgefsm-0')
            expect(step).to_have_count(0)
            expect(page.locator('#useStep42')).to_have_count(0)
            expect(page.locator('#stepBid42')).not_to_contain_text('€')
            if office:
                expect(page.locator('#stepBid42')).to_contain_text('geldt niet voor deze overstap')
            else:
                expect(page.locator('#stepBid42')).to_contain_text('geen automatisch akkoord')
            page.locator('.terms28 summary').tap()
            amount=page.locator('#amount')
            general.check()
            ask=page.locator('#releasePrice28')
            drop=page.locator('#dropPrice42')
            page.locator('[data-clause20="release"]').check()
            # A larger amount changes only the suggested exit prices.
            # An entered amount and an agreed package must remain fixed.
            amount.fill('100000')
            initial=[f.get_attribute('placeholder') for f in (ask,drop)]
            amount.fill('1234000')
            high=[f.get_attribute('placeholder') for f in (ask,drop)]
            assert all(a and b and a!=b for a,b in zip(initial,high)),(key,initial,high)
            page.locator('#sign28').fill('1000')
            ask.fill('500000')
            drop.fill('300000')
            risk=page.locator('#clauseRisk45')
            expect(risk).to_contain_text('735.000')
            expect(risk).to_contain_text('935.000')
            expect(risk).to_contain_text('Bij degradatie')
            amount.fill('2234000')
            expect(ask).to_have_value('500.000')
            expect(drop).to_have_value('300.000')
            expect(risk).to_contain_text('1.735.000')
            page.set_viewport_size(dict(width=320,height=700))
            risk.scroll_into_view_if_needed()
            fits(page,key+'-beding',shots)
            page.set_viewport_size(dict(width=390,height=844))
            amount.fill('100000')
            expect(risk).to_be_hidden()
            amount.fill('1234000')
            ask.fill('')
            drop.fill('')
            new=[f.get_attribute('placeholder') for f in (ask,drop)]
            print('Afkoop',key,initial,new)
            if not office:
                split=page.locator('[data-clause20="split"]')
                split.check()
                assert new==[f.get_attribute('placeholder') for f in (ask,drop)]
                page.locator('#amount').fill('1234000')
                expect(page.locator('#costpreview')).not_to_contain_text('afkoopsom wordt ineens')
                expect(split).to_be_checked()
            page.locator('#stepBid42').scroll_into_view_if_needed()
            fits(page,key+'-koper',shots)
            tap(page,'close')
            if office:tap(page,'back15')
            tap(page,'tab:Overzicht')
            state=export(page,folder/(key+'.gz'))
            t=state['teams']['c2'if office else'c0']
            x=t['roster'][0]['terms20']
            assert x['step42'] is True
            assert bool(x.get('release'))==office and x.get('buyout',0)==(2525 if office else 0)
            assert state['club']=='c0'
            print('OK',key,'weigering, belofte, gesprek hervatten, tekenen, spelersdossier, biedstatus en opslag.')

    with install(browser,archive,touch=True) as page:
        load(page,folder/'main.gz')
        tap(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
        tap(page,'player:0:Beheer')
        expect(page.locator('#signedStep42')).to_contain_text('Meewerken aan een stap hoger')
        expect(page.locator('[data-act="renew:0"]')).to_have_count(0)
        tap(page,'close')
        tap(page,'tab:Overzicht')
        page.locator('[data-act="nextday"]:visible').first.tap()
        expect(page.locator('body')).not_to_have_attribute('aria-busy','true',timeout=30000)
        if page.locator('#sheet[open]').count():
            tap(page,'close')
        tap(page,'tab:Menu')
        tap(page,'go15:Selectie:')
        page.locator('.rail15 [data-act="go15:Selectie:Contracten"]').tap()
        tap(page,'player:0:Beheer')
        expect(page.locator('#signedStep42')).to_contain_text('Meewerken aan een stap hoger')
        tap(page,'renew:0')
        expect(page.locator('#step42')).to_have_count(0)
        expect(page.locator('[data-clause20="step42"]')).to_be_checked()
        print('OK getekende afspraak blijft na offline laden zichtbaar en kan opnieuw worden aangeboden.')


if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder=Path(temp).resolve()
        fixtures(opt.archive,folder)
        chromium=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
        try:trial(chromium,opt.archive,folder,opt.shots)
        finally:chromium.close()
