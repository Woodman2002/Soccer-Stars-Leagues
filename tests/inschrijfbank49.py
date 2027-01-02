"""Controleer beide kredietvensters in de geïnstalleerde distributie."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from json import loads
from playwright.sync_api import sync_playwright,expect
from facilities import DIST,ZIP,install,tap,load,export

def main(browser,archive=ZIP,shots=None):
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        with ZipFile(archive) as source:
            source.extract('world/game-worker.js',folder)
        run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import assert from 'node:assert/strict';
import {writeFileSync as file} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D,world_licence:V}=await engine();
const sample=C.createWorld('c25',23901);
for(const mode of ['gewoon','achterstand']){
 const w=structuredClone(sample),t=w.teams.c25;
 const ask=D.shareQuote22(w,t,51).ask;
 assert.ok(D.payPrivate21(w,ask,'Eerder salaris','c1'));
 D.tradeOwner21(w,t,51,ask);assert.ok(F.human9(w,t));
 t.roster=t.roster.slice(-4);
 if(mode==='achterstand'){
  w.day=14;
  for(const p of t.roster)p.week17=.3;
  const through=4/52;
  D.payroll21(w,through,t);
  const playerCost11=F.playerCost11(w,t,through).payroll;
  const fixed11=F.round9(F.settlement(w,t).income*through);
  t.cash=F.round9(-30.754-2+fixed11);
  t.licenceYear9=w.year;t.playerDue11=playerCost11;
  t.flows={...t.flows,playerCost11,fixed11,licence9:-2};
 }
 const q=mode==='gewoon'?F.loanQuote44(w,t,1):V.agree11(w,t);
 assert.ok(q.ok&&q.entry49?.gap===1,q.reason);
 console.log(mode,JSON.stringify(q.entry49));
 file(process.argv[1]+'/'+mode+'.json',JSON.stringify({format:'ssl-backup-1',w}));
 if(mode==='gewoon')assert.ok(F.takeLoan44(w,t,1));
 else assert.ok(V.agree11(w,t,true).ok);
 file(process.argv[1]+'/'+mode+'.check',JSON.stringify({q,cash:t.cash,debt:t.debt20}));
}
""",str(folder)],env={**environ,'SSL_SITE':str(folder)},check=True)
        for mode in ('gewoon','achterstand'):
            check=loads((folder/(mode+'.check')).read_text())
            q=check['q']['entry49']
            with install(browser,archive,touch=True) as page:
                page.set_viewport_size(dict(width=320,height=700))
                load(page,folder/(mode+'.json'),'Emmen')
                page.set_default_timeout(30000)
                tap(page,'tab:Menu')
                tap(page,'go15:Geld:')
                if mode=='gewoon':
                    page.locator('details').filter(has=page.locator('#biz9loan')).last.locator('summary').first.tap()
                    page.locator('#biz9loan').fill('1000')
                    action='fund9'
                    confirm='fund9:confirm:1'
                else:
                    tap(page,'go15:Geld:Toezicht')
                    action='toezicht11:quote:c25'
                    confirm='toezicht11:sign:c25'
                for width in (320,390):
                    page.set_viewport_size(dict(width=width,height=740))
                    tap(page,action)
                    sheet=page.locator('#sheet[open]')
                    info=sheet.locator('.loanEntry49')
                    expect(info).to_contain_text('1 inzetbare speler')
                    expect(info).to_contain_text('Nog '+str(q['remaining'])+' dagen')
                    for key,label in (('entered','Met inschrijving'),('absent','Zonder inschrijving')):
                        row=info.locator('.amount11').filter(has_text=label)
                        number=f"{round(abs(q[key])*1000):,}".replace(',','.')
                        expect(row).to_contain_text(number)
                        assert ('-' in row.inner_text().replace('−','-'))==(q[key]<0)
                    info.scroll_into_view_if_needed()
                    overflow=sheet.locator('.bank10,.bank10 *,.agreements11,.agreements11 *,button').evaluate_all(
                        'els=>els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40)])')
                    assert not overflow,overflow[:5]
                    if shots:
                        page.screenshot(path=shots/(mode+str(width)+'.png'))
                    if width==320:
                        tap(page,'close')
                    else:
                        tap(page,confirm)
                        if page.locator('#sheet[open]').count():
                            tap(page,'close')
                tap(page,'tab:Overzicht')
                saved=export(page,folder/(mode+'.gz'))
                t=saved['teams']['c25']
                assert (t['cash'],t['debt20'])==(check['cash'],check['debt'])
                assert not t.get('playerDue11')
                print(mode,'320/390 px',t['cash'],t['debt20'],flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        main(browser)
        browser.close()
