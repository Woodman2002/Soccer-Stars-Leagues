"""Lokaal geïnstalleerde distributie. Controleer rollen, eigendom en beide tegenboekingen."""
import json
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import load,tap
from coach_finance import saved
from mobile import expect_fit

SETUP="""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
for(const kind of ['koop','verkoop']){
 const w=structuredClone(sample),t=w.teams.c1;
 t.owner20='Lokale aandeelhouders';
 w.teams.c2.owner20='Lokaal consortium';
 w.teams.c3.owner20='Ledenvereniging';
 D.news20(w,'Jeugd','Nieuwe jeugdopleiding','c1');
 D.news20(w,'Bestuur','Nieuw bestuurslid','c2');
 D.news20(w,'Bestuur','Vergadering elders','c3');
 D.payPrivate21(w,1000000,'Loopbaan',w.club);
 if(kind==='verkoop'){
   D.tradeOwner21(w,t,51,D.shareQuote22(w,t,51).ask);
   w.year++;w.day=1;t.ledger={year:1,balance9:{profit:200}};
   t.cash+=5000;
 }
 writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
"""

def read(p):
    state=saved(p)
    return state['cash'],state['book'],state['portfolio']

def geometry(p):
    for w,h in [(320,568),(390,844),(844,390),(1280,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        expect_fit(p,'Aandelen '+str(w))
        bad=p.locator('.stakeControls22 button,.stakeControls22 input,#stakePreview22,#sheet[open] .actions button,.ownWrap21 input').evaluate_all("""aa=>aa.filter(a=>a.offsetWidth&&
         (a.scrollWidth>a.clientWidth+2||a.matches('input,button')&&Math.min(a.offsetHeight,a.offsetWidth)<44)).map(a=>[a.id||a.innerText.slice(0,30),a.scrollWidth,a.clientWidth,a.offsetHeight])""")
        assert not bad,bad
    p.set_viewport_size(dict(width=320,height=568))

def enter(p,path):
    p.set_viewport_size(dict(width=320,height=568))
    load(p,path)
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    if p.locator('[data-act="go15:Eigendom:Belangen"]:visible').count():
        tap(p,'go15:Eigendom:Belangen')
    tap(p,'go15:Eigendom:Aandelen')
    p.select_option('#ownClub21','c1')
    expect(p.locator('#ownClub21')).to_have_value('c1')

def buy(p,path):
    enter(p,path)
    p.select_option('#ownClub21','c3')
    expect(p.locator('.stakeGuide49')).to_contain_text('Deze ledenvereniging verkoopt geen aandelen.')
    expect(p.locator('#ownQty21')).to_have_count(0)
    p.select_option('#ownClub21','c1')
    expect(p.locator('.stakeGuide49')).to_contain_text('100%')
    p.locator('.stakeGuide49 summary').tap()
    expect(p.locator('.stakeGuide49')).to_contain_text('dividend')
    preview=p.locator('#stakePreview22')
    cash,book,portfolio=read(p)
    field=p.locator('#ownQty21')
    bid=p.locator('#ownBid21')
    for pct,text in [(1,'naar rato'),(49,'naar rato'),(50,'Gelijke stemmen'),(51,'Jij beslist'),(100,'Jij beslist')]:
        field.fill(str(pct))
        expect(preview).to_contain_text(text)
        expect(preview).to_contain_text('Rekenvoorbeeld voor je totale belang')
        expect(preview).to_contain_text('Lokale aandeelhouders')
        expect(preview).to_contain_text('clubkas verandert niet')
    p.locator('.ownValue49 summary').tap()
    expect(p.locator('.ownValue49')).to_contain_text('Naam en verdienvermogen')
    expect(p.locator('.ownValue49')).to_contain_text('Geschatte clubwaarde')
    geometry(p)
    field.fill('51')
    original=bid.input_value()
    bid.fill('1201')
    expect(p.locator('[data-act="own21:bidreview"]')).to_be_disabled()
    bid.fill(original)
    tap(p,'own21:bidreview')
    expect(p.locator('#sheet')).to_contain_text('0% → 51%')
    expect(p.locator('#sheet')).to_contain_text('Lokale aandeelhouders')
    geometry(p)
    tap(p,'close')
    assert read(p)==(cash,book,portfolio)
    tap(p,'own21:bidreview')
    tap(p,'own21:bid')
    after,entries,stakes=read(p)
    assert after==cash-int(original)/1000 and stakes['c1']['pct']==51
    assert entries[0]['amount']==-int(original)/1000
    tap(p,'go15:Eigendom:Mijn clubs')
    expect(p.locator('.follow22').first).to_contain_text('51%')
    expect(p.locator('.panel:has(.follow22) [data-act="go15:Eigendom:Beleid"]')).to_have_count(1)
    print('Koop',cash,original,after,stakes['c1']['pct'],flush=True)
    tap(p,'own21:show:c1')
    p.select_option('#ownClub21','c2')
    p.fill('#ownQty21','49')
    tap(p,'own21:bidreview')
    tap(p,'own21:bid')
    tap(p,'go15:Eigendom:Mijn clubs')
    expect(p.locator('.follow22')).to_have_count(2)
    for club,news,wrong,control in [('c1','Nieuwe jeugdopleiding','Nieuw bestuurslid',1),
                                    ('c2','Nieuw bestuurslid','Nieuwe jeugdopleiding',0)]:
        card=p.locator('.panel:has(.follow22):has(button[data-act="own21:show:'+club+'"])')
        expect(card.locator('[data-act="go15:Eigendom:Beleid"]')).to_have_count(control)
        card.get_by_text('Transfers en nieuws',exact=True).tap()
        expect(card.get_by_text(news,exact=False)).to_be_visible()
        expect(card).not_to_contain_text(wrong)
        expect(card).not_to_contain_text('Vergadering elders')
        tap(p,'own21:show:'+club)
        expect(p.locator('#ownClub21')).to_have_value(club)
        expect(p.locator('.stake22')).to_contain_text('Jij beslist' if control else 'naar rato')
        tap(p,'go15:Eigendom:Mijn clubs')
    print('Clubwissel en twee gescheiden berichtenstromen',flush=True)

def sell(p,path):
    enter(p,path)
    start,book,portfolio=read(p)
    expect(p.locator('#ownPayout21')).to_have_value('200000')
    p.fill('#ownPayout21','100000')
    tap(p,'own21:payout')
    expect(p.locator('#sheet')).to_contain_text('51.000')
    expect(p.locator('#sheet')).to_contain_text('49.000')
    tap(p,'own21:dividend')
    cash,entries,holdings=read(p)
    assert cash==start+51 and entries[0]['what']=='Dividend'
    assert portfolio==holdings
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    if p.locator('[data-act="go15:Eigendom:Belangen"]:visible').count():
        tap(p,'go15:Eigendom:Belangen')
    tap(p,'go15:Eigendom:Aandelen')
    p.select_option('#ownClub21','c1')
    expect(p.locator('[data-act="own21:payout"]')).to_have_count(0)
    p.fill('#ownSale21','1')
    tap(p,'own21:sellreview')
    expect(p.locator('#sheet')).to_contain_text('Gelijke stemmen')
    expect(p.locator('#sheet')).to_contain_text('de zeggenschap direct over')
    tap(p,'own21:sell')
    after,entries,stakes=read(p)
    assert after>cash and entries[0]['what']=='Verkoop 1%' and stakes['c1']['pct']==50
    expect(p.locator('.stake22')).to_contain_text('Gelijke stemmen')
    tap(p,'go15:Eigendom:Mijn clubs')
    expect(p.locator('.follow22').first).to_contain_text('50%')
    expect(p.locator('.panel:has(.follow22) [data-act="go15:Eigendom:Beleid"]')).to_have_count(0)
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Investeringen')
    expect(p.locator('body')).to_contain_text('51.000')
    expect(p.locator('body')).to_contain_text('Ongerealiseerd')
    geometry(p)
    print('Uitkering en verkoop',start,cash,after,entries[0],flush=True)

if __name__=='__main__':
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        d=Path(temp)
        with ZipFile(ZIP) as z:z.extract('world/game-worker.js',d)
        run(['node','--input-type=module','-e',SETUP,temp],env={**environ,'SSL_SITE':temp},check=True)
        br=pw.chromium.launch(executable_path=which('chromium'))
        for fn,kind in [(buy,'koop'),(sell,'verkoop')]:
            with install(br,ZIP,touch=True) as page:fn(page,d/(kind+'.json'))
        br.close()
