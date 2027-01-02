"""Toezicht, kasdekking en bestuur op drie offline telefoonbreedten."""
from pathlib import Path
from os import environ
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from facilities import ZIP,install,click,tap,load,export

def main(browser, archive, folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e","""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld('c0',23901);
for(const mode of ['rood','verplicht','loon']){
 const w=structuredClone(sample),t=w.teams.c0;
 for(const p of t.roster)p.week17=.1;
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 w.day=21;t.cash=-200;w.teams.c1.cash=10000;
 const x={year:w.year,day:22,to:'c1',from:t.id,amount:1000};
 if(mode==='verplicht'){t.cash=500;Object.assign(x,{to:t.id,from:'c1',amount:10000})}
 if(mode==='loon')t.playerDue11=.1;
 w.globe20.bills=[x];
 const q=V.report11(w,t);
 console.log(mode,JSON.stringify(q.liquidity44));
 writeFileSync(process.argv[1]+'/'+mode+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
""",folder],env={**environ,"SSL_SITE":str(folder)},check=True)
    for mode,status in [('rood','Gedekte roodstand'),('verplicht','Betalingen nog niet gedekt'),('loon','Achterstallig loon')]:
        with install(browser,archive,touch=True) as p:
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            load(p,folder/(mode+'.json'))
            click(p,'tab:Menu')
            click(p,'go15:Geld:')
            expect(p.locator('.line44')).to_contain_text('Rood staan')
            tap(p,'go15:Geld:Toezicht')
            detail=p.locator('.liquidity44')
            expect(detail.locator('h3')).to_have_text(status)
            expect(detail).to_contain_text('dag 23')
            for d in detail.locator('details').all():
                if d.get_attribute('open') is None:
                    d.locator('summary').tap()
            for word in ['Wat er per seizoen overblijft','loon','aan het eind van het seizoen','Rood staan','4%']:
                assert word in detail.inner_text(), word
            payments=detail.locator('.payments49')
            for label in ['Wat moet wanneer betaald zijn?','Spelersloon','Trainersloon','Loonronde','dag 22','dag 23']:
                expect(payments).to_contain_text(label)
            if mode=='rood':
                expect(payments).to_contain_text('1.000.000')
                expect(payments).to_contain_text('Door de bank meegeteld')
            if mode=='verplicht':
                expect(payments.locator('.amount11').first).to_contain_text('dag 22')
                expect(payments.locator('.amount11').first).to_contain_text('10.000.000')
            if mode=='loon':
                expect(payments.locator('.amount11').first).to_contain_text('nu te betalen')
                expect(payments.locator('.amount11').first).to_contain_text('100')
            if mode=='verplicht':expect(detail).to_contain_text('Nog te dekken')
            if mode=='loon':expect(detail).to_contain_text('vervallen lonen')
            for width in [320,360,390]:
                p.set_viewport_size(dict(width=width,height=740))
                bad=p.evaluate("""() => [...document.querySelectorAll('html,.liquidity44,.liquidity44 .amount11,.liquidity44 b,.liquidity44 summary,.dossier11 .pair11 b')]
                .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])""")
                assert not bad,bad[:4]
            click(p,'tab:Overzicht')
            w=export(p,folder/(mode+'.gz'))
            assert w['teams']['c0']['cash']==(500 if mode=='verplicht' else -200)
            assert len(w['globe20']['bills'])==1 and not errors,errors
            print(status,'320, 360 en 390 px, opnieuw geëxporteerd zonder kas- of termijnmutatie',flush=True)

if __name__=="__main__":
    with sync_playwright() as pw, TemporaryDirectory() as work:
        browser=pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        try:
            main(browser,ZIP,Path(work))
        finally:
            browser.close()
