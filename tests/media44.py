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
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_coach_finance:I,world_finance:F}=await engine();
const sample=C.createWorld('c40',23901);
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
for(const owner of [true,false]){
 const w=structuredClone(sample),t=w.teams.c40,source=w.teams.c4;
 if(owner)buy(w,t,100);
 const amount=buy(w,source,10);
 assert.equal(F.human9(w,t),owner);
 assert.ok(I.allot42(w,source,amount));
 assert.equal(w.owner21.investors34[source.id],0);
 assert.equal(I.funds44(w)[source.country],amount);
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
 if(owner)save('vroeg',w);
 // Same live offer just before day three's autonomous board review.
 w.day=3;
 save(owner?'eigenaar':'trainer',w);
}
const empty=C.createWorld('c4',23901);
assert.equal(empty.teams.c4.site37.field44.hours,0);
save('nul',empty);
""", str(folder)], env={**environ, 'SSL_SITE': str(folder)}, check=True)


def open_money(page):
    tap(page, 'tab:Menu')
    tap(page, 'go15:Geld:')
    expect(page.locator('.vault31')).to_be_visible()


def check_field(page, field, day):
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


def check_state(page, folder, initial, status):
    tap(page,'tab:Overzicht')
    w=export(page,folder/'controle.gz')
    t=w['teams']['c40']
    offer=initial['teams']['c40']['media44']
    amount=round(offer['advance']*1000)
    assert t['media44']['status']==status
    assert w['day']==initial['day'] and w['year']==1
    assert w['private21']['cash']==initial['private21']['cash']
    assert w['owner21']['portfolio']==initial['owner21']['portfolio']
    assert w['owner21']['investors34']==initial['owner21']['investors34']
    for key in ['pct','advance','country','base','lower','higher']:
        assert t['media44'][key]==offer[key]
    received=amount if status=='signed' else 0
    assert round((t['cash']-initial['teams']['c40']['cash'])*1000)==received
    assert round(t['flows'].get('investor',0)*1000)==received
    for z in [w,initial]:
        assert z['owner21']['origins44'][offer['country']]==z['owner21']['market42']
    returned=amount if status=='refused' else 0
    assert round((w['owner21']['market42']-initial['owner21']['market42'])*1000)==returned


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
        offer=initial['teams']['c40']['media44']
        card=page.locator('#media44')
        expect(card.locator('h3')).to_contain_text('Aanbod · fonds uit '+offer['country'])
        expect(card).to_contain_text('dag 3 tot en met dag 10')
        controls=page.locator('[data-act^="media44:"]')
        if not action:
            expect(controls).to_have_count(0)
            check_state(page,folder,initial,'held')
            print(mode,'· geen beslisknoppen en geen boeking, reservering intact.',flush=True)
            return
        page.set_viewport_size(dict(width=320 if action=='yes' else 390,height=740))
        expect(controls).to_have_count(2)
        choose(page,action,False,offer)
        expect(controls).to_have_count(2)
        check_state(page,folder,initial,'held')
        open_money(page)
        choose(page,action,True,offer)
        status,label=('signed','Afgesproken') if action=='yes' else ('refused','Afgewezen')
        expect(card.locator('h3')).to_contain_text(label)
        expect(controls).to_have_count(0)
        check_state(page,folder,initial,status)
        assert page.reload().from_service_worker
        page.locator('.hero31 [data-act^="load:"]').tap()
        open_money(page)
        expect(card.locator('h3')).to_contain_text(label)
        expect(controls).to_have_count(0)
        check_state(page,folder,initial,status)
        print('Tottenham ·',label,offer['pct'],'%,',round(offer['advance']*1000),
              'euro. Annulering, bevestiging en offline hervatting sluiten.',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        folder=Path(temp)
        prepare(folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            test(browser,folder,'eigenaar','yes')
            test(browser,folder,'eigenaar','no')
            for mode in ['trainer','vroeg','nul']:
                test(browser,folder,mode)
        finally:
            browser.close()
