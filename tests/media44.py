"""Offline toets van mediarechten en gemeentelijke veldhuur uit de distributie-ZIP."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from json import loads
from playwright.sync_api import sync_playwright, expect
from facilities import DIST, ZIP, install, tap, export


def prepare(folder):
    with ZipFile(ZIP) as archive:
        archive.extract('world/game-worker.js', folder)
    run(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_coach_finance:I,world_finance:F}=await engine();
const sample=oudeBeginstand(23901,'c220');
const save=(name,w)=>writeFileSync(process.argv[1]+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
function buy(w,t,pct){
 const bid=D.shareQuote22(w,t,pct).ask;
 // Only the coach's previous earnings are controlled. Money enters
 // the shareholder account through an actual purchase at the asking price.
 assert.ok(D.payPrivate21(w,bid,'Eerder salaris','c1'));
 D.tradeOwner21(w,t,pct,bid);
 assert.equal(w.owner21.portfolio[t.id]?.pct,pct);
 assert.equal(w.owner21.investors34[t.id],bid);
 assert.equal(w.private21.cash,0);
 return bid;
}
const decisions=[];
for(const signed of [false,true])for(const owner of [true,false]){
 const w=structuredClone(sample),t=w.teams[w.club],source=w.teams.c4;
 if(owner)buy(w,t,100);
 const amount=buy(w,source,10);
 assert.equal(F.human9(w,t),owner);
 assert.ok(I.allot42(w,source,amount));
 assert.equal(w.owner21.investors34[source.id],0);
 assert.equal(I.funds44(w)[source.country],amount);
 if(signed){
  F.sponsorAction42(w,t,'search',null,0,!owner);
  F.sponsorAction42(w,t,'sign',0,0,!owner);
  assert.equal(F.guaranteedSponsor11(w,t),62);
 }
 w.day=1;F.saleDay9(w);w.day=2;
 const cash=t.cash;
 F.mediaDay44(w);F.mediaDay44(w);
 const reserved=Object.values(w.teams).reduce((n,c)=>n+(c.media44?.advance||0),0);
 assert.equal(F.round9(reserved+w.owner21.market42),amount);
 assert.equal(t.cash,cash);
 assert.equal(t.media44?.status,'held');
 assert.equal(t.media44.country,source.country);
 assert.notEqual(source.country,t.country);
 assert.ok(t.site37.field44.hours>0);
 if(!signed&&owner)save('vroeg',w);
 // Each live offer just before day three's autonomous board review.
 w.day=3;
 assert.ok(F.credit9(w,t)>=Math.ceil(t.media44.advance));
 if(signed){
  // A separate invoice due today. Keep the actual day-two reservation
  // unchanged. The first payment costs less than the offer, the later peak more.
  w.globe20.bills.push({year:w.year,day:w.day,to:t.id,from:'c0',amount:36});
  save(owner?'banktoets':'termijn',w);
  if(owner){
   const q=F.loanQuote44(w,t,8);
   assert.equal(q.closing,.615);assert.equal(q.dayOne,-1.385);
   assert.deepEqual(q.refusal,{year:1,day:3,cash:-1.921});
   const next=structuredClone(w);
   next.globe20.bills.push({year:2,day:1,to:t.id,from:'c0',amount:3});
   assert.deepEqual(F.loanQuote44(next,next.teams[t.id],13).refusal,{year:2,day:1,cash:-.656});
   save('bankopening',next);
  }
 }else{
  save(owner?'eigenaar':'trainer',w);
 }
 const advice=F.mediaJudgment44(w,t);
 decisions.push({offer:t.media44,advice});
 if(!signed){
  assert.equal(F.guaranteedSponsor11(w,t),0);
  assert.equal(F.credit9(w,t),39);
  F.sponsorAction42(w,t,'search',null,0,!owner);
  assert.ok(t.sponsor42.open);
  assert.deepEqual(F.mediaJudgment44(w,t),advice);
 }
}
// Appointment changes authority. Neither the quote nor the board's
// advice should depend on who is looking at the same financial facts.
assert.deepEqual(decisions[2],decisions[3]);
assert.equal(decisions[2].advice.imminent,12.757);
assert.equal(decisions[2].advice.riskChoice,'lenen');
assert.equal(decisions[2].advice.peak44,21.262);
assert.equal(decisions[2].advice.funding.amount,22);
assert.equal(decisions[2].advice.bank.amount,15);
assert.deepEqual(decisions[0],decisions[1]);
assert.equal(decisions[0].advice.sign,false);
const empty=C.createWorld('c4',23901);
assert.equal(empty.teams.c4.site37.field44.hours,0);
save('nul',empty);
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}, check=True)


def open_money(page):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Geld:')
    expect(page.locator('.vault31')).to_be_visible()


def check_field(page, field, day):
    topics=page.get_by_role('button',name='Jaarplan, sponsors en publiek',exact=True)
    if topics.count() and topics.get_attribute('aria-pressed')=='false':
        topics.tap()
        expect(topics).to_have_attribute('aria-pressed','true')
    details=page.locator('details').filter(has=page.locator('#veldhuur44')).last
    if details.get_attribute('open') is None:
        details.locator('summary').first.tap()
    panel=page.locator('#veldhuur44')
    expect(panel).to_be_visible()
    expect(panel).to_contain_text('Gemeente')
    expect(panel).to_contain_text(f'{field["capacity"]} / {field["demand"]}')
    # Day 3 ends the first of 52 accounting weeks. Count delivered hours only.
    assert 0<=day<=3
    used=day*field["hours"]//(3*52)
    expect(panel).to_contain_text(f'{field["hours"]} / {used}')
    if field['hours']:
        expect(panel.locator('.moneyrow').filter(has_text='Waarvan verdiend').locator('b')).to_have_text(
            f'€ {used*(field["rate"]-field["cost"])}')
        for label, amount in [('Veldhuur',field['rate']),('Toezicht en gebruik',field['cost']),
                              ('Netto voor dit seizoen',field['rate']-field['cost'])]:
            expect(panel.locator('.moneyrow').filter(has_text=label).locator('b')).to_contain_text(
                f'{field["hours"]*amount:,}'.replace(',','.'))
    else:
        expect(panel).to_contain_text('Geen overeenkomst')
    for width,height in [(320,640),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        clipped=page.locator('html,#veldhuur44,#media44,#veldhuur44 *,#media44 *').evaluate_all("""
            els => els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
              .map(e=>[e.tagName,e.className,e.innerText.slice(0,55),e.scrollWidth,e.clientWidth])""")
        assert not clipped,(width,clipped[:5])


def choose(page, action, confirm, offer):
    dialogs=[]
    def answer(dialog):
        dialogs.append((dialog.type,dialog.message))
        dialog.accept() if confirm else dialog.dismiss()
    button=page.locator(f'[data-act^="media44:{action}:"]')
    page.once('dialog',answer)
    button.tap()
    assert len(dialogs)==1 and dialogs[0][0]=='confirm',dialogs
    question=dialogs[0][1]
    assert offer['country'] in question and ('afwijzen' if action=='no' else f'{offer["pct"]}%') in question,question
    if action=='yes':
        for key in ('advance','base'):
            assert f'{round(offer[key]*1000):,}'.replace(',','.') in question,question


def check_state(page, folder, initial, status, loan=0):
    tap(page,'tab:Overzicht')
    w=export(page,folder/'controle.gz')
    original=initial['teams'][initial['club']]
    t=w['teams'][initial['club']]
    offer=original['media44']
    amount=round(offer['advance']*1000)
    assert t['media44']['status']==status
    assert w['day']==initial['day'] and w['year']==1
    assert w['private21']['cash']==initial['private21']['cash']
    assert w['owner21']['portfolio']==initial['owner21']['portfolio']
    assert w['owner21']['investors34']==initial['owner21']['investors34']
    for key in ['pct','advance','country','base','lower','higher']:
        assert t['media44'][key]==offer[key]
    received=amount if status=='signed' else 0
    assert round((t['cash']-original['cash'])*1000)==received+loan*1000
    assert t.get('debt20',0)==loan and t['flows'].get('principal20',0)==loan
    assert round(t['flows'].get('investor',0)*1000)==received
    for z in [w,initial]:
        assert z['owner21']['origins44'].get(offer['country'],0)==z['owner21']['market42']
    returned=amount if status=='refused' else 0
    assert round((w['owner21']['market42']-initial['owner21']['market42'])*1000)==returned
    assert w['globe20']['bills']==initial['globe20']['bills']
    return t


def loan_schedule(principal, day):
    # Principal in whole thousands, interest in euros. Only the first
    # year's interest runs from the date of the decision (S1 has 172 days).
    schedule=[]
    while principal:
        due=min(principal,(principal*24+50)//100+1)
        interest=(principal*55*(172-day)+86)//172
        principal-=due
        schedule.append((due*1000,interest,principal*1000))
        day=0
    return schedule


def euros(amount):
    return f'€ {amount:,}'.replace(',','.')


def amount_row(panel,label,amount):
    expect(panel.locator('.moneyrow').filter(has_text=label).locator('b')).to_have_text(euros(amount))


def comparison(card,offer,day):
    if card.locator('#compare44').get_attribute('open') is None:
        card.locator('#compare44 summary').tap()
    expect(card.locator('#compare44 .moneyrow').first).to_be_visible()
    principal=(round(offer['advance']*1000)+999)//1000
    schedule=loan_schedule(principal,day)
    due,interest,_=schedule[0]
    amount_row(card,'Lening voor hetzelfde bedrag',principal*1000)
    amount_row(card,'Rente hele looptijd',sum(r[1] for r in schedule))
    amount_row(card,'Eerste aflossing en rente',due+interest)
    return principal,schedule


def bank_round(page,folder,initial,offer):
    card=page.locator('#media44')
    for attempt in ['cancel','stale','confirm']:
        confirm=attempt=='confirm'
        principal,schedule=comparison(card,offer,initial['day'])
        page.set_viewport_size(dict(width=390 if confirm else 320,height=740))
        details=page.locator('details').filter(has=page.locator('#biz9loan')).last
        details.locator('summary').first.tap()
        entry=page.locator('#biz9loan')
        assert entry.get_attribute('step')=='1000' and entry.get_attribute('min')=='1000'
        if attempt=='cancel':
            entry.fill('1234')
            tap(page,'fund9')
            expect(page.locator('#sheet[open]')).to_have_count(0)
        entry.fill(str(principal*1000))
        expect(page.locator('[data-act="fund9"]')).to_contain_text(euros(principal*1000))
        tap(page,'fund9')
        modal=page.locator('#sheet[open]')
        amount_row(modal,'Je leent',principal*1000)
        amount_row(modal,'Eerste betaling · 24 dec 2026',schedule[0][0]+schedule[0][1])
        amount_row(modal,'Totaal terug te betalen',principal*1000+sum(r[1] for r in schedule))
        assert not modal.locator('.loanMath44').evaluate('e=>e.open')
        modal.locator('.loanMath44 summary').tap()
        amount_row(modal,'Aflossing · 24 dec 2026',schedule[0][0])
        amount_row(modal,'Rente · 24 dec 2026',schedule[0][1])
        amount_row(modal,'Rente op deze lening',sum(r[1] for r in schedule))
        modal.locator('.bankCalendar10 summary').tap()
        rows=modal.locator('.bankRow10')
        expect(rows).to_have_count(len(schedule))
        for i,(due,interest,remaining) in enumerate(schedule):
            expect(rows.nth(i).locator('strong')).to_have_text(euros(due+interest))
            expect(rows.nth(i).locator('span')).to_contain_text(euros(remaining))
        clipped=modal.locator('.bank10,.moneyrow,.bankRow10,button').evaluate_all(
            'els=>els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)')
        assert not clipped,clipped[:5]
        if attempt=='stale':
            entry.evaluate("e=>e.value=String(Number(e.value)-1000)")
        tap(page,'fund9:confirm:'+str(principal) if attempt!='cancel' else 'close')
        expect(page.locator('#sheet[open]')).to_have_count(0)
        if not confirm:
            check_state(page,folder,initial,'held')
            open_money(page)
    for resumed in [False,True]:
        if resumed:
            assert page.reload().from_service_worker
            page.locator('.hero31 [data-act^="load:"]').tap()
            open_money(page)
        expect(card.locator('h3')).to_contain_text('Aanbod')
        expect(card).not_to_contain_text('Lening voor hetzelfde bedrag')
        expect(page.locator('#biz9loan')).to_have_count(0)
        expect(page.locator('.bank10 .privateSplit10 b').first).to_have_text(euros(principal*1000))
        check_state(page,folder,initial,'held',principal)
    print('Lening',euros(principal*1000),'· rente',euros(sum(r[1] for r in schedule)),
          '· eerste termijn, volledig schema en eenmalige boeking gecontroleerd. Mediabod blijft gereserveerd.',flush=True)


def refused_loans(page,folder,initial):
    # Same day-three invoice as the trainer case, now with owner authority.
    # € 8,000 clears the invoice but the same day's wage bill falls
    # short before the later opening gap. Isolate that date as well.
    club=initial['teams'][initial['club']]
    assert round(club['cash']*1000)==28914
    assert sum(x['amount'] for x in initial['globe20']['bills']
               if x['to']==club['id'] and x['year']==1 and x['day']==3)==36
    later=sum(x['amount'] for x in initial['globe20']['bills'] if x['to']==club['id'] and x['year']==2)
    assert later in (0,3)
    cases=[(13,390,1,2,656),(16,320,None,None,None)] if later else [
        (7,320,3,1,86),(8,390,3,1,1921),(12,320,7,1,757),(13,320,None,None,None),(22,390,None,None,None)]
    for principal,width,day,year,gap in cases:
        page.set_viewport_size(dict(width=width,height=740))
        details=page.locator('details').filter(has=page.locator('#biz9loan')).last
        summary=details.locator('summary').first
        expect(summary).to_contain_text('Voorlopige')
        if details.get_attribute('open') is None:
            summary.tap()
        entry=page.locator('#biz9loan')
        assert int(entry.get_attribute('max'))>=principal*1000
        entry.fill(str(principal*1000))
        tap(page,'fund9')
        modal=page.locator('#sheet[open]')
        refused=modal.locator('#loanRefused44')
        confirm=modal.locator('[data-act^="fund9:confirm:"]')
        if gap:
            expect(refused).to_be_visible()
            expect(refused).to_contain_text('De bank weigert '+euros(principal*1000))
            expect(refused).to_contain_text(f'{day+5} jul {2025+year}')
            amount_row(refused,'Verwacht tekort',gap)
            expect(confirm).to_have_count(0)
            expect(modal.locator('.bankCalendar10')).to_have_count(0)
        else:
            expect(refused).to_have_count(0)
            expect(confirm).to_have_attribute('data-act',f'fund9:confirm:{principal}')
            amount_row(modal,'Je leent',principal*1000)
            warning=modal.locator('#loanPeak44')
            if principal==22:
                expect(warning).to_have_count(0)
            else:
                expect(warning).to_contain_text('op 22 jul 2026 nog '+euros(21262-1000*principal))
                expect(warning).to_contain_text('Je kunt pas opnieuw lenen als deze lening is afgelost.')
        clipped=modal.locator('.bank10,.bank10 *,button').evaluate_all(
            'els=>els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)')
        assert not clipped,clipped[:5]
        tap(page,'close')
        state=check_state(page,folder,initial,'held')
        assert state.get('bank10')==club.get('bank10')
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        state=check_state(page,folder,initial,'held')
        assert state.get('bank10')==club.get('bank10')
        open_money(page)
    print('La Louvière · extra termijn S2',euros(later*1000),'· aanvragen en eerste tekorten',cases,
          '· na hervatten geen boeking, rekening en mediabod intact.',flush=True)


def test(browser, folder, mode, action=None):
    path=folder/(mode+'.json')
    initial=loads(path.read_bytes())['w']
    with install(browser,ZIP,touch=True) as page:
        page.set_default_timeout(12000)
        with page.expect_file_chooser() as picker:
            tap(page,'import')
        picker.value.set_files(path)
        page.locator('.hero31 [data-act^="load:"]').tap()
        open_money(page)
        check_field(page,initial['teams'][initial['club']]['site37']['field44'],initial['day'])
        if mode=='nul':
            print('FC Twente · gemeentelijke afname 0 uur uitgelegd op 320 en 390 px.',flush=True)
            return
        club=initial['teams'][initial['club']]
        offer=club['media44']
        card=page.locator('#media44')
        expect(card.locator('h3')).to_contain_text('Aanbod · fonds uit '+offer['country'])
        expect(card).to_contain_text('dag 2 tot en met dag 10')
        expect(page.locator('.vault31')).not_to_contain_text('Verwacht saldo')
        expect(page.locator('.vault31')).to_contain_text('Gereserveerd')
        assert not card.locator('#compare44').evaluate('e=>e.open')
        page.locator('.pulse31 [data-money44="media44"]').tap()
        expect(card.locator('h3')).to_be_in_viewport()
        for width in [320,360,390]:
            page.set_viewport_size(dict(width=width,height=740))
            words=len(card.inner_text().split())
            assert words<125,(width,words)
            bad=page.locator('html,#media44 *,#planCash42,.pulse31,.vault31').evaluate_all(
               'els=>els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)')
            assert not bad,(width,bad[:4])
        if mode=='banktoets':
            expect(page.locator('.notice11').first).to_contain_text('Zonder inschrijving verwacht de bank een tekort t/m de loonronde op 12 jul')
            expect(card).to_contain_text('Je bestuur rekent al op deelname.')
            routes=page.locator('.pulse31')
            for ref in ['planCash42','sponsors42','commercial42']:
                routes.locator(f'[data-money44="{ref}"]').tap()
                expect(page.locator('#'+ref)).to_be_in_viewport()
            expect(card).to_contain_text('op 22 jul nog '+euros(7156))
            expect(card).to_contain_text('lening van '+euros(22000))
            expect(card.locator('button.primary')).to_have_count(0)
            page.locator('.pulse31 [data-money44="loanEntry44"]').tap()
            suggestion=page.locator('[data-money44="suggest"]')
            expect(suggestion).to_be_in_viewport()
            suggestion.tap()
            expect(page.locator('#biz9loan')).to_have_value('22000')
            expect(page.locator('[data-act="fund9"]')).to_have_text('Bekijk lening van '+euros(22000))
            expect(page.locator('#sheet[open]')).to_have_count(0)
            print('Advies invullen € 22.000, wijzigen en annuleren · zonder boeking. Woorden in het bod',words,flush=True)
        if mode=='trainer':
            expect(page.locator('[data-money44="loanEntry44"]')).to_have_count(0)
        controls=page.locator('[data-act^="media44:"]')
        if mode in ('banktoets','bankopening'):
            expect(controls).to_have_count(2)
            refused_loans(page,folder,initial)
            return
        if not action:
            expect(controls).to_have_count(0)
            if mode in ('trainer','termijn'):
                expect(page.locator('#biz9loan,[data-act="fund9"]')).to_have_count(0)
                comparison(card,offer,initial['day'])
                if mode=='termijn':
                    schedule=loan_schedule(22,initial['day'])
                    amount_row(card,'Bij eerstvolgende betaling tekort',12757)
                    amount_row(card,'Grootste tekort vóór kaartverkoop op 22 jul',21262)
                    amount_row(card,'Lening inclusief latere betaalpiek',22000)
                    amount_row(card,'Rente voor dit tekort tot aflossing',sum(r[1] for r in schedule))
                    print('Direct tekort € 12.757 · piek € 21.262 · eigen offerte € 22.000 naast de vergelijking op € 15.000.',flush=True)
            check_state(page,folder,initial,'held')
            print(mode,'· geen beslisknoppen en geen boeking, reservering intact.',flush=True)
            return
        page.set_viewport_size(dict(width=320 if action=='yes' else 390,height=740))
        expect(controls).to_have_count(2)
        expect(card).to_contain_text('Bestuursadvies · afwijzen')
        comparison(card,offer,initial['day'])
        if action=='bank':
            bank_round(page,folder,initial,offer)
            return
        choose(page,action,False,offer)
        expect(controls).to_have_count(2)
        check_state(page,folder,initial,'held')
        open_money(page)
        choose(page,action,True,offer)
        status,label=('signed','Afgesproken') if action=='yes' else ('refused','Afgewezen')
        expect(card.locator('h3')).to_contain_text(label)
        expect(controls).to_have_count(0)
        stored=check_state(page,folder,initial,status)
        assert stored['media44']['owner'] and not stored['media44']['judge']['sign']
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        open_money(page)
        expect(card.locator('h3')).to_contain_text(label)
        expect(controls).to_have_count(0)
        check_state(page,folder,initial,status)
        print(club['name'],'·',label,offer['pct'],'%,',round(offer['advance']*1000),
              'euro. Annulering, bevestiging en offline hervatting sluiten.',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder=Path(temp)
        prepare(folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            test(browser,folder,'banktoets')
            test(browser,folder,'bankopening')
            test(browser,folder,'eigenaar','bank')
            test(browser,folder,'eigenaar','yes')
            test(browser,folder,'eigenaar','no')
            test(browser,folder,'vroeg','yes')
            for mode in ['termijn','trainer','nul']:
                test(browser,folder,mode)
        finally:
            browser.close()
