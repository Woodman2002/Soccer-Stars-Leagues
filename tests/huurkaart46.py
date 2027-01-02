"""Een aparte huurkeuze en de bezetting na terugkeer, offline op de Pages-ZIP."""
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import install,load,tap,DIST,ZIP,export


def prepare(folder):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const first=C.createWorld('c0',123);
for(const kind of ['verhuur','herstel','kort']){
 const w=kind==='kort'?C.createWorld('c134',23901):structuredClone(first);
 const t=w.teams[w.club],s=w.teams[kind==='kort'?'c17':'c1'];
 t.roster.splice(4);
 const p=s.roster.find(a=>a.name===(kind==='kort'?'Tariq Nwosu':'Julien Coppens'));
 if(kind!=='kort'){
  // Eén en dezelfde onderbezette ploeg. Een tekort kan de club ertoe
  // brengen ook te luisteren naar een bod voor een definitief vertrek.
  const rescue=kind==='herstel';
  s.roster.splice(4);
  s.cash=rescue?-1000:0;p.contract=3;p.mood17.request='Verhuur';delete p.exit20;delete p.terms20;
  Object.assign(s.board20,{immediate:.05,risk:.92,finance:.95,ambition:.98,patience:.96});
  if(D.recoverySale11(w,s)!==rescue||D.sellerOpen11(w,s,p,t)!==rescue)
   throw Error('Onverwachte verkoopbereidheid bij '+kind);
 }
 t.search28={[p.id]:[s.id,26]};
 const terms=L.loanTerms(w,s.id,p.id,1,false);
 if(!terms||!L.offer27(w,s,t,p,1,false,null,2).ok)throw Error('Geen leenvoorstel');
 writeFileSync(process.argv[1]+'/'+kind+'.fee',String(terms.fee*1000));
 writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",str(folder)],check=True,env={**environ,'SSL_SITE':str(folder)})


def verify(browser,folder,kind,club,player,owner,ref):
    with install(browser,ZIP,touch=True) as page:
        load(page,folder/(kind+'.json'),club)
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        page.locator('#markettext').fill(player)
        tap(page,'findmarket')
        tap(page,'bid:'+owner+':'+ref)
        sheet=page.locator('#sheet')
        expect(sheet.locator('h2').first).to_contain_text(player)
        if kind=='verhuur':
            expect(sheet).to_contain_text('niet definitief verkopen')
            expect(sheet.locator('[data-act^="makebid:"]')).to_have_count(0)
        if kind=='herstel':
            expect(sheet).not_to_contain_text('niet definitief verkopen')
            expect(sheet.locator('#skip17')).to_contain_text('Koopbod')
            sheet.locator('#skip17').tap()
            # Alleen een concept. Voor het eerste koopvoorstel heeft PSV te weinig geld.
            expect(sheet.locator('#amount')).to_be_visible()
            expect(sheet.locator('[data-act="makebid:'+owner+':'+ref+'"]')).to_be_disabled()
            sheet.locator('[data-bid-step=review]').tap()
            expect(sheet).to_contain_text('Directe betaling onmogelijk')
            sheet.locator('.bidBack49 button').tap()
        sheet.locator('[data-bid-step=loan]').tap()
        if kind!='kort':
            page.select_option('#buyoption','no')
        else:
            expect(sheet).to_contain_text('Geen koopoptie of koopverplichting')
            expect(sheet.locator('#rentPlan42')).to_contain_text('4 inzetbare spelers')
            expect(sheet.locator('#rentPlan42')).to_contain_text('minstens vijf')
        page.select_option('#loanshare','0.75')
        page.select_option('#loanshare','1')
        expect(page.locator('#loanpreview')).to_contain_text('week')
        fee=int((folder/(kind+'.fee')).read_text())
        expect(page.locator('#loanpreview')).to_contain_text(f'{fee:,}'.replace(',','.'))
        expect(page.locator('#rentPlan42 .loanRoute49')).to_be_visible()
        assert 'NaN' not in page.locator('#rentPlan42').inner_text()
        for width,height in [(320,568),(844,390)]:
            page.set_viewport_size(dict(width=width,height=height))
            overflow=page.locator('html,#sheet,#rentPlan42,#quote27').evaluate_all(
                'els=>els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth])')
            assert not overflow,overflow
        button=sheet.locator('[data-act^="borrow:"]')
        expect(button).to_be_enabled()
        print(kind,page.locator('#loanpreview').inner_text(),flush=True)
        button.tap()
        expect(sheet).not_to_be_visible()
        tap(page,'tab:Overzicht')
        saved=export(page,folder/'na.json.gz')
        roster=saved['teams'][saved['club']]['roster']
        assert len(roster)==5 and not saved['offers']
        new=next(p for p in roster if p['id']==ref)
        assert new['loan']['owner']==owner and new['loan']['share']==1
        assert not any(p['id']==ref for p in saved['teams'][owner]['roster'])
        assert new['loan'].get('option') is None and not new['loan'].get('must28')
        assert round(new['loan']['fee']*1000)==fee
        if kind=='kort':assert new['loan']['end42']==86
        else:assert new['loan'].get('end42') is None
        before=json.loads((folder/(kind+'.json')).read_text())['w']['teams']
        for side,amount in [(saved['club'],-fee),(owner,fee)]:
            assert round(saved['teams'][side]['cash']*1000)-round(before[side]['cash']*1000)==amount


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        prepare(folder)
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
            verify(browser,folder,'verhuur','PSV','Julien Coppens','c1','pgkiqn5-0')
            verify(browser,folder,'herstel','PSV','Julien Coppens','c1','pgkiqn5-0')
            verify(browser,folder,'kort','Huesca','Tariq Nwosu','c17','pxrkhmj-8')
            browser.close()
