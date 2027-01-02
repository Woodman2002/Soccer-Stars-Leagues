"""De vier concrete voorbeelden van de maker in de offline Pages-ZIP."""
import json
from argparse import ArgumentParser
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from scouting49 import goto

def cases(folder,archive):
    with ZipFile(archive) as z:
        z.extract("world/game-worker.js",folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_abroad:B,world_market:M,world_finance:F,talent29:T,core_players:P,core_physics:H}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0;w.day=1;
C.academy14.open(w);
const s=B.employer42(w,'extBRA'),p=s.roster.find(a=>!a.young42);
const free=w.free.find(x=>x.name==='Lennart König')||w.free.find(x=>x.age>=32);
const save=n=>writeFileSync(process.argv[1]+'/'+n+'.json',JSON.stringify({format:'ssl-backup-1',w}));
const range=()=>M.guess20(w,p,'rating').slice(0,2).join('–');
const before=range(),quote=T.quote(w,t,s.country,true);
const prior=t.cash,licence=F.shortTerm42(w,t).licence;
assert.equal(licence,2);assert.equal(F.reserved44(w,t),0);
save('nieuw');
const player=t.roster[0],fit=player.fit;
const reach=()=>[H.freeRange(P.powerLimit(player)),H.freeRange(P.powerLimit(player)*.5),P.timeContribution(player)];
const rested=reach();
player.fit=64;
const tired=reach();
save('moe');
player.fit=99.8;save('bijna');
player.fit=fit;
assert.ok(T.start(w,s.country,'aim',null,0,{},p.id));
w.day=w.scout.due;T.complete(w);
const after=range(),row=w.reports15[0].rows[0];
assert.equal(row.first49.join('–'),before);assert.equal(row.range49.join('–'),after);
save('bezocht');
w.year+=3;
assert.equal(M.survey21(w,p).latest,null);
assert.equal(M.survey21(w,p).gain,0);
const expired=range();
save('verouderd');
w.year-=3;
delete row.first49;delete row.range49;save('ouder');
assert.equal(F.round9(prior-t.cash),quote.price);
const numbers=[quote.price,prior,t.cash,licence,t.cash-licence].map(v=>F.cash(v));
console.log(JSON.stringify({name:p.name,id:p.id,free:free.name,fid:free.id,known:t.roster[0].name,before,after,expired,numbers,rested,tired}));
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}))

def measure(page,key,selector,shots,target=None):
    for w,h in [(320,568),(390,844),(844,390),(820,1180),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('document.fonts.ready')
        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        if target:
            page.locator(target).first.evaluate("n=>n.scrollIntoView({block:'center',behavior:'instant'})")
        scope=page.locator(selector).first
        expect(scope).to_be_visible()
        errors=scope.evaluate(r"""root=>{
          const bad=[],lineCount=node=>{
           const range=document.createRange();range.selectNodeContents(node);
           return new Set([...range.getClientRects()].filter(r=>r.width).map(r=>r.top)).size;
          };
          const nodes=[document.documentElement,root,...root.querySelectorAll('button,strong,b,summary,.findRow49,.identity42,.skills12,.abilities16,.stat29,.rangePair49,.reach12 .line12')];
          for (const n of nodes){
           if(!n.clientWidth||!n.clientHeight)continue;
           if(n.matches('.rail15')){
            const bb=n.getBoundingClientRect();
            const btn=n.parentNode.querySelector('.expand15');
            if(n.scrollWidth>n.clientWidth+1&&(!btn||!btn.offsetWidth))bad.push(['geen volledig menu']);
            for(const x of n.querySelectorAll('button')){
             const r=x.getBoundingClientRect(),width=Math.min(r.right,bb.right)-Math.max(r.left,bb.left);
             if(width>1&&width<r.width-1)bad.push(['halve tab',x.innerText,width,r.width]);
            }
           }else if(n.scrollWidth>n.clientWidth+1)bad.push([n.className,n.innerText.slice(0,49),n.clientWidth,n.scrollWidth]);
           if(n.matches('button,summary')&&Math.min(n.offsetWidth,n.offsetHeight)<40)bad.push(['klein',n.textContent.slice(0,42)]);
           if(n.matches('#quote29 .stat29 b,.findRow49>strong,.judgment49 b,.abilities16 b,.tabs12 button,.rangePair49 b,.reach12 .line12 b')){
            for(const x of n.childNodes)if(x.nodeType===3&&x.textContent.trim()&&lineCount(x)>1)bad.push(['afgebroken',x.textContent]);
           }
          }
          return bad.slice(0,8)
        }""")
        if w in [320,390] and shots:
            page.screenshot(path=shots/f'{key}-{w}.png',animations='disabled')
        assert not errors,(key,w,errors)
    page.set_viewport_size(dict(width=390,height=844))
    print(key,'vijf formaten',flush=True)

def find(p,name):
    filters=p.locator('.find20 summary').first
    if not p.locator('[data-find20="text"]').is_visible():filters.tap()
    p.fill('[data-find20="text"]',name)
    tap(p,'find20')

def live_search(browser,archive,folder,z):
    # A sort or a new assignment must include edits that are still on screen.
    with install(browser,archive,touch=True) as p:
        p.set_default_timeout(20000)
        p.emulate_media(reduced_motion='reduce')
        load(p,folder/'nieuw.json')
        goto(p,'Zoeken')
        field=lambda key:p.locator('[data-find20="'+key+'"]')
        field('text').fill(z['free'])
        p.locator('.sortMenu49 summary').tap()
        p.select_option('#sortScout49','age')
        p.select_option('#direction49','up')
        tap(p,'orderScout49')
        expect(field('text')).to_have_value(z['free'])
        expect(p.locator('.findRow49').first).to_contain_text(z['free'])
        field('text').fill(' '+z['name']+' ')
        toggle=p.locator('.find20 > summary')
        toggle.tap()
        field('minage').fill('24')
        field('age').fill('22')
        toggle.tap()
        tap(p,'scout')
        expect(p.locator('#quote29')).to_have_count(0)
        expect(field('age')).to_be_focused()
        field('minage').fill('18')
        field('value').fill('5000000')
        toggle.tap()
        tap(p,'scout')
        expect(p.locator('#scoutbudget')).to_have_value('5.000.000')
        tap(p,'close')
        expect(p.locator('.findRow49')).to_have_count(1)
        expect(p.locator('.findRow49')).to_contain_text(z['name'])
        tap(p,'tab:Overzicht')
        stored=export(p,folder/'zoekactie.gz')
        initial=json.loads((folder/'nieuw.json').read_text())['w']
        assert stored['teams']['c0']['cash']==initial['teams']['c0']['cash'] and not stored.get('scout')
        search=stored['teams']['c0']['find49']
        assert search==dict(filters=dict(text=z['name'],minage='18',age='22',value='5000000'),key='age',up=True),search
    with install(browser,archive,touch=True) as p:
        load(p,folder/'zoekactie.gz')
        goto(p,'Zoeken')
        expect(p.locator('.findRow49')).to_contain_text(z['name'])
        tap(p,'scout')
        tap(p,'sendscout')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'opdracht.gz')
        assert after['scout']['filters29']['text']==z['name']
        assert abs(stored['teams']['c0']['cash']-after['teams']['c0']['cash']-after['scout']['price29'])<1e-8
        print('Sorteren, grens, annuleren, herladen, echte opdracht met naam en kosten',flush=True)

def run(browser,archive,folder,z,shots):
    print(z,flush=True)
    live_search(browser,archive,folder,z)
    for case in ['verouderd','nieuw','moe','bijna','bezocht','ouder']:
        with install(browser,archive,touch=True) as p:
            p.emulate_media(reduced_motion='reduce')
            load(p,folder/(case+'.json'))
            p.set_default_timeout(30000)
            if case in ('nieuw','moe','bijna'):
                tap(p,'tab:Selectie')
                tap(p,'player:0')
                profile=p.locator('.player12')
                expect(profile.locator('.playerTop12 strong small')).to_have_text('Basisrating')
                expect(profile.locator('.reach12')).to_contain_text('Het witte streepje')
                if case=='bijna':
                    expect(profile.locator('.ring12')).to_have_text('>99%')
                    expect(profile.locator('.fitnessImpact49')).to_be_visible()
                    measure(p,'bijna','.player12',shots,'.playerTop12')
                    continue
                full,half,seconds=z['rested' if case=='nieuw' else 'tired']
                expect(profile.locator('.rangePair49 b')).to_have_text([f'{full}%',f'{half}%'])
                expect(profile.locator('.reach12')).to_contain_text(f'+{seconds:.2f} s'.replace('.',','))
                measure(p,'bereik-'+case,'.player12',shots,'.reach12')
                if case=='moe':
                    expect(profile.locator('.reach12')).to_contain_text(f"Volledig fit haalt hij {z['rested'][0]}%")
                    assert full<z['rested'][0] and half<full and seconds<z['rested'][2]
                    assert p.reload().from_service_worker
                    continue
                p.locator('.playerTop12').evaluate("n=>n.scrollIntoView({block:'start',behavior:'instant'})")
                for text in [z['known'],'Volledig fit','Rating bij volledige fitheid','Zijn huidige rating is gelijk']:
                    expect(profile).to_contain_text(text)
                expect(profile).not_to_contain_text('vast → nu')
                measure(p,'profiel','.player12',shots)
                measure(p,'kwaliteit','.player12',shots,'.skills12')
                tap(p,'close')
                goto(p,'Zoeken')
                measure(p,'scouting','.rail15[aria-label="Scouting"]',shots)
                for key in ['free','name']:
                    find(p,z[key])
                    item=p.locator('.findRow49').first
                    expect(item).to_contain_text(z[key])
                    expect(item).not_to_contain_text('€')
                    expect(item).to_contain_text('% informatie')
                    expect(item).to_contain_text('Mogelijke piek')
                    measure(p,key,'.findRow49',shots,'.findRow49')
                tap(p,'bid:extBRA:'+z['id'])
                expect(p.locator('.identity42')).to_contain_text(z['before'])
                measure(p,'indruk','#sheet .border42',shots)
                tap(p,'observe20:'+z['id'])
                expect(p.locator('#quote29 .tripCash49')).not_to_have_attribute('open','')
                measure(p,'opdracht','#quote29',shots)
                p.locator('#quote29 .tripCash49 summary').tap()
                expect(p.locator('#quote29')).not_to_contain_text('Prognose')
                for amount in z['numbers']:expect(p.locator('#quote29')).to_contain_text(amount)
                price,prior,leaving,fee,net=z['numbers']
                book=p.locator('#quote29 .tripCash49 .stat29')
                expect(book.locator('span')).to_have_text(['Nu in kas','Reiskosten','Kas na vertrek','Licentiekosten · Vandaag','Daarna vrij'])
                expect(book.locator('b')).to_have_text([prior,'−'+price,leaving,fee,net])
                expect(p.locator('#quote29 .send29 strong')).to_have_text(price)
                measure(p,'kas','#quote29',shots)
            else:
                goto(p,'Rapporten')
                if case=='verouderd':expect(p.locator('#app')).to_contain_text('Verouderd')
                tap(p,'bid:extBRA:'+z['id'])
                expect(p.locator('.identity42')).to_contain_text(z['expired' if case=='verouderd' else 'after'])
                if case=='bezocht':
                    expect(p.locator('#sheet .judgment49 b')).to_have_text([z['before'],z['after']])
                    expect(p.locator('#sheet .judgment49')).to_contain_text('Vooraf')
                    expect(p.locator('#sheet .judgment49')).to_contain_text('Na scouting')
                    reports=p.locator('#sheet .quick344 [data-act="go15:Scout:Rapporten"]')
                    expect(reports).to_be_visible()
                    expect(reports).to_contain_text('Alle rapporten')
                    measure(p,'rapport','#sheet .border42',shots)
                elif case=='verouderd':
                    expect(p.locator('#sheet .scoutSource49')).to_contain_text('Oud rapport telt niet meer mee')
                    expect(p.locator('#sheet .judgment49')).to_have_count(0)
                    expect(p.locator('#sheet .observed49')).to_contain_text(z['after'])
                    print('Oud rapport in archief, nieuwe beoordeling zonder verlopen kennis',flush=True)
                else:
                    expect(p.locator('#sheet .judgment49')).to_have_count(0)
                    print('Oud rapport zonder nagemaakte eerste indruk',flush=True)
            assert p.reload().from_service_worker

if __name__=='__main__':
    a=ArgumentParser()
    a.add_argument('--archive',type=Path,default=ZIP)
    a.add_argument('--shots',type=Path)
    opt=a.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory(dir=DIST) as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,opt.archive,Path(d),cases(Path(d),opt.archive),opt.shots)
        finally:browser.close()
