"""Open de agenda, het actuele herstelplan en de betaaldata in een verse Pages-ZIP."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import ZIP,install,load,tap
import sys

def trial(browser, archive, folder, shots):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e","""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld('c0',23901);
for(const mode of ['rood','plan','zitting']){
 const w=structuredClone(sample),t=w.teams.c0;
 for(const p of t.roster)p.week17=.1;
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=-200;w.teams.c1.cash=10000;
 w.globe20.bills=[{year:w.year,day:22,to:'c1',from:t.id,amount:1000}];
 if(mode!=='rood'){
  w.day=103;t.cash=-17;t.playerDue11=3;
  const urgent=mode==='zitting';
  t.watch11={level:urgent?6:3,action:urgent?'ban':'plan',ban:urgent,started:84,sinceYear:1,initial:20,lateYear:1,lateDay:84,
   deadline:112,deficit:0,shortfall:20,reserve:6};
  if(urgent){
   t.deadline22={year:1,day:105};
   t.licence={year:1,action:'points',points:2,ban:true,years:1};
  }
 }
 const q=V.report11(w,t);
 console.log(mode,q.title,q.ban,q.deadline,t.deadline22?.day??'-',q.liquidity44.backed);
 writeFileSync(process.argv[1]+'/'+mode+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",folder],env={**environ,"SSL_SITE":str(folder)},check=True)
    for mode,status in [('rood','Roodstand gedekt'),('plan','Verplicht herstelplan'),('zitting','Transferverbod')]:
        with install(browser,archive,touch=True) as page:
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            load(page,folder/(mode+'.json'))
            tap(page,'tab:Menu')
            if mode=='rood':
                tap(page,'go15:Geld:')
                tap(page,'go15:Geld:Toezicht')
            else:
                tap(page,'go15:Kalender:')
                title='Nieuwe beoordeling' if mode=='zitting' else 'Streefdatum'
                event=page.locator('.entry28.money').filter(has_text=title)
                expect(event).to_have_count(1)
                if mode=='zitting':
                    expect(page.locator('.cal28')).to_contain_text('Morgen kijkt de bond opnieuw')
                    expect(page.locator('.cal28')).not_to_contain_text('Streefdatum')
                else:
                    expect(page.locator('.cal28')).not_to_contain_text('Herstelcontrole')
                hidden=event.locator('xpath=ancestor::details[contains(@class,"later28")]')
                if hidden.count():hidden.locator('> summary').tap()
                event.locator('summary').tap()
                event.locator('[data-act="go15:Geld:Toezicht"]').tap()
            ruling=page.locator('.dossier11 .licence346')
            expect(ruling).to_contain_text('Licentie · S1 · '+('−2 punten' if mode=='zitting' else 'Geen besluit'))
            expect(ruling).to_contain_text('Inschrijving · S1 · Ingeschreven')
            lead=page.locator('.besluit46')
            expect(lead.locator('h2')).to_have_text(status)
            if mode=='zitting':
                for text in ['dag 105','Verkopen mag','2 competitiepunten']:expect(lead).to_contain_text(text)
                expect(lead).not_to_contain_text('dag 112')
            if mode=='plan':expect(lead).to_contain_text('Streefdatum')
            if mode=='rood':expect(page.locator('.dossier11')).not_to_contain_text('Direct tekort')
            for width,height in [(320,568),(568,320),(390,844)]:
                page.set_viewport_size(dict(width=width,height=height))
                lead.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                bad=page.evaluate("""() => [...document.querySelectorAll('html,.dossier11,.besluit46,.moment46,.dossier11 button,.dossier11 summary,.dossier11 .pair11 b')]
                    .filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                assert not bad,bad
                if shots:page.screenshot(path=shots/f'{mode}-{width}.png',animations='disabled')
            amounts=page.locator('details.fold11').filter(has_text='Bedragen en betaaldata')
            expect(amounts.locator('summary')).to_be_visible()
            assert amounts.get_attribute('open') is None
            amounts.locator('summary').tap()
            expect(amounts).to_contain_text('Inschrijving')
            if mode!='rood':
                page.locator('.dossier11 [data-act="go15:Selectie:Contracten"]').tap()
                expect(page.locator('.sqRoom')).to_be_visible()
            tap(page,'tab:Menu')
            tap(page,'go15:Geld:')
            health=page.locator('.health346')
            expect(health.locator('button').filter(has_text='Toezicht').locator('b')).to_have_text(status)
            expect(health.locator('button').filter(has_text='Licentie').locator('b')).to_have_text(
                '−2 punten' if mode=='zitting' else 'Geen besluit')
            assert not errors,errors
            print('OK',mode,'320, 568 en 390 pixels. Toezicht en betaaldata offline.',flush=True)

if __name__=='__main__':
    shots=Path(sys.argv[1]) if len(sys.argv)>1 else None
    if shots:shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as work, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:trial(browser,Path(environ.get('PROEFZIP',ZIP)),Path(work),shots)
        finally:browser.close()
