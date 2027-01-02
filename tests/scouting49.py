"""Toets zoeken, kosten en dossiers met de echte uitgepakte ZIP, ook offline."""
from argparse import ArgumentParser
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import check_output
from zipfile import ZipFile
from time import perf_counter
import gzip
import json
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from mobile import Touch

def fixture(folder,archive):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_abroad:B,world_market:M,world_deals:D,talent29:T,core_formations:F}=await engine();
const w=oudeBeginstand(23901),t=w.teams.c0;w.day=1;t.facilities.scouting=0;
C.academy14.open(w);
const s=B.employer42(w,'extBRA'),p=s.roster.find(a=>!a.young42);
const y=T.prospects(w,t).find(({p,t:o})=>!T.blocked(w,t,o,p,T.ask(w,t,o,p)));
const orders=[p,y.p].map((p,i)=>T.quote(w,t,[s.country,y.t.country][i],true).price);
const path=process.argv[1],save=(n)=>writeFileSync(path+'/'+n+'.json',JSON.stringify({format:'ssl-backup-1',w}));
save('nieuw');
T.start(w,s.country,'aim',null,0,{},p.id);w.day=w.scout.due;T.complete(w);
const pic=a=>a.map(([x,y])=>Math.round(x*140)*100+Math.round(y*80));
const f=w.fixtures.find(x=>x.type==='league'&&x.h==='c1');
Object.assign(f,{day:w.day-1,sc:[1,2],stats:[[15,13,6,3,3,0,9],[14,12,7,5,2,1,1]],
  summary23:[[],['Oude vorm','Breed'],null,[],[pic(F.forms.Compact),pic(F.forms.Breed)]]});
save('klaar');
console.log(JSON.stringify({name:p.name,id:p.id,junior:y.p.id,young:y.p.name,club:s.name,cash:t.cash+orders[0],orders}));
""",str(folder)],env={**environ,'SSL_SITE':str(folder)}))

def widths(p,selector,title):
    for w,h in [(320,568),(390,844),(844,390),(820,1180),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('document.fonts.ready')
        bad=p.evaluate("""sel=>{
          const els=[document.documentElement,...Array.from(document.querySelectorAll(sel)).flatMap(e=>[e,...e.querySelectorAll('p,span,b,small,summary,label,strong,select,button,th,td')])];
          return els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).visibility!=='hidden').slice(0,5).map(e=>[e.className,e.textContent.slice(0,40),e.clientWidth,e.scrollWidth]);
        }""",selector)
        if w in {320,390}:
            p.locator(selector).first.evaluate("n=>n.scrollIntoView({block:'center'})")
            p.screenshot(path=DIST/f'scout-{title}-{w}.png',animations='disabled')
        assert not bad,(w,selector,bad)
    if selector in {'.grid29','#comparestats'}:
        for w,scale in [(320,1),(390,1),(320,2),(844,2)]:
            p.set_viewport_size(dict(width=w,height=740))
            table=p.locator(selector+' table').first
            old=p.evaluate('factor=>{const el=document.documentElement,s=el.style.fontSize;el.style.fontSize=factor*16+"px";return s}',scale)
            try:
                money,bad=table.evaluate('''t=>{
                  const cells=[...t.querySelectorAll('th,td')],money=cells.filter(x=>x.innerText.includes('€'));
                  const issues=cells.filter(c=>c.scrollWidth>c.clientWidth+1&&getComputedStyle(c).clipPath==='none');
                  for(const cell of money){
                    const range=document.createRange();range.selectNodeContents(cell);
                    if(range.getClientRects().length!==1)issues.push(cell);
                  }
                  return [money.length,issues.map(c=>[c.textContent,c.scrollWidth,c.clientWidth])];
                }''')
                assert money and not bad,(w,scale,selector,money,bad)
                if selector=='#comparestats':
                    # De zoeklijst onder het venster mag de mobiele weergave bij
                    # draaien en grotere tekst niet verbreden of laten inzoomen.
                    bad=p.evaluate('''() => [document.documentElement,...document.querySelectorAll(
                        '.toolsFind49 .sendScout49,.findName49,.findName49 b,.findRow49'
                    )].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1)
                    .map(e=>[e.className,e.clientWidth,e.scrollWidth])''')
                    assert not bad,(w,scale,bad)
            finally:p.evaluate('v=>document.documentElement.style.fontSize=v',old)
    p.set_viewport_size(dict(width=390,height=844))

def goto(p,page):
    tap(p,'tab:Menu')
    tap(p,'go15:Scout:')
    if page:tap(p,'go15:Scout:'+page)

def trial(browser,archive,folder,z):
    with install(browser,archive,touch=True) as p:
        load(p,folder/'nieuw.json')
        p.set_default_timeout(30000)
        p.emulate_media(reduced_motion='reduce')
        start=perf_counter()
        goto(p,'')
        print('Zoekscherm incl. navigatie',round(perf_counter()-start,2),z,flush=True)
        filters=p.locator('.find20 > summary')
        filters.tap()
        pick=lambda k:p.locator('[data-find20="'+k+'"]')
        pick('maxrating').fill('75')
        pick('place49').select_option('bench')
        pick('minage').fill('22')
        pick('budget').select_option('yes')
        pick('value').fill('5000000')
        pick('wage').fill('10000')
        widths(p,'.find20','filters')
        tap(p,'applyFind49')
        expect(filters).to_contain_text('6 filters')
        expect(p.locator('.item15').first).to_contain_text('€')
        p.locator('.sortMenu49 summary').tap()
        widths(p,'.orderScout49','ordenen')
        ids=[]
        for direction in ['down','up']:
            if not p.locator('#sortScout49').is_visible():p.locator('.sortMenu49 summary').tap()
            p.select_option('#sortScout49','age')
            p.select_option('#direction49',direction)
            tap(p,'orderScout49')
            rows=p.locator('.item15[data-act^="bid:"]').all_inner_texts()
            ages=[int(line.split(' jr')[0].split()[-1]) for line in rows]
            assert len(ages)==16 and ages==sorted(ages,reverse=direction=='down'),ages
            print('Leeftijd',direction,ages[:3],ages[-3:],flush=True)
        for i in [0,1]:
            row=p.locator('.item15[data-act^="bid:"]').nth(i)
            link=row.get_attribute('data-act')
            ids.append(link.split(':')[-1])
            row.tap()
            toggle=p.locator('#sheet [data-act="compare29:'+ids[-1]+'"]')
            expect(toggle).to_have_text('Vergelijken +')
            tap(p,'compare29:'+ids[-1])
            if not i:
                row.tap()
                expect(toggle).to_have_text('Uit vergelijking')
                tap(p,'compare29:'+ids[-1])
                row.tap()
                expect(toggle).to_have_text('Vergelijken +')
                tap(p,'compare29:'+ids[-1])
        expect(p.locator('.grid29')).to_contain_text('Totaal')
        js="""e=>Object.fromEntries(Array.from(e.querySelectorAll('th[scope=row]')).filter(s=>s.textContent).map(k=>[k.textContent,[k.nextElementSibling.innerText,k.nextElementSibling.nextElementSibling.innerText]]))"""
        costs=p.locator('.grid29').evaluate(js)
        def number(s):return float(s.replace('€','').replace('.','').replace(',','.').strip())
        print('Kandidaten',costs,flush=True)
        for i in range(2):
            gross=number(costs['Totaal bij volle seizoenen'][i])
            expected=number(costs['Transfersom'][i])+number(costs['Tekengeld'][i])+number(costs['Weekloon'][i])*52*3
            assert costs['In je huidige selectie'][i]=='Sterkere bank'
            assert abs(expected-gross)<.01,(expected,gross)
        expect(p.locator('.pairActs49 span')).to_have_text(p.locator('.grid29 thead th').all_inner_texts()[1:])
        assert all('dit seizoen' in text for text in costs['Verwachte speeltijd'])
        assert costs['Vandaag']==['Geen uitval gemeld']*2
        widths(p,'.grid29','vergelijk')
        tap(p,'back15')
        expect(p.locator('.pages15')).to_have_attribute('data-page','Zoeken')
        expect(filters).to_contain_text('6 filters')
        tap(p,'wipe20')
        filters.tap()
        pick('text').fill('rafael nascimento')
        tap(p,'applyFind49')
        tap(p,'bid:extBRA:'+z['id'])
        expect(p.locator('#sheet')).to_contain_text('Eerste indruk')
        tap(p,'observe20:'+z['id'])
        expect(p.locator('#quote29')).to_contain_text('Je betaalt nu. Bij annulering krijg je geen geld terug.')
        tap(p,'sendscout')
        expect(p.locator('.ongoing49')).to_have_count(1)
        p.locator('.ongoing49 summary').tap()
        expect(p.locator('.ongoing49')).to_contain_text(z['name'])
        widths(p,'.ongoing49','onderweg')
        tap(p,'bid:extBRA:'+z['id'])
        expect(p.locator('[data-act="observe20:'+z['id']+'"]')).to_have_count(0)
        tap(p,'close')
        tap(p,'back15')
        expect(p.locator('.pages15')).to_have_attribute('data-page','Zoeken')
        expect(p.locator('.item15[data-act="bid:extBRA:'+z['id']+'"]')).to_be_visible()
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Scouting')
        expect(p.locator('.ongoing49')).to_have_count(1)
        tap(p,'go15:Scout:Jeugd')
        tap(p,'academy14:inspect:'+z['junior'])
        tap(p,'watchYouth29:'+z['junior'])
        tap(p,'academy14:inspect:'+z['junior'])
        tap(p,'observe20:'+z['junior'])
        expect(p.locator('#quote29')).to_contain_text('Alle scouts zijn op pad')
        tap(p,'queueScout49')
        expect(p.locator('.waiting49')).to_contain_text(z['young'])
        tap(p,'back15')
        expect(p.locator('.pages15')).to_have_attribute('data-page','Jeugd')
        expect(p.locator('.pages15')).to_contain_text(z['young'])
        goto(p,'Tegenstander')
        p.select_option('#opp29','c1')
        tap(p,'opp29')
        expect(p.locator('section.hub29')).to_contain_text('Geen geregistreerde aftrap')
        tap(p,'visitScout49:c1')
        tap(p,'queueScout49')
        expect(p.locator('.waiting49')).to_contain_text('Wachtrij · 2')
        tap(p,'firstScout49:1')
        expect(p.locator('.waiting49 > div').first).to_contain_text('Feyenoord')
        widths(p,'.waiting49','wachtrij')
        tap(p,'back15')
        expect(p.locator('.pages15')).to_have_attribute('data-page','Tegenstander')
        expect(p.locator('#opp29')).to_have_value('c1')
        print('Vier terugwegen na vergelijken, versturen en tweemaal in de wachtrij zetten',flush=True)
        tap(p,'tab:Overzicht')
        previous=export(p,folder/'order.json')
        assert len(previous['teams']['c0']['waitScout49'])==2
        assert previous['scout']['target20']==z['id']
        assert previous['teams']['c0']['flows']['missions29']==z['orders'][0]
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        goto(p,'Zoeken')
        expect(filters).to_have_text('Filters')
        expect(pick('text')).to_have_value('rafael nascimento')
        expect(p.locator('.item15').first).to_contain_text(z['name'])
        tap(p,'go15:Scout:Shortlist')
        tap(p,'academy14:inspect:'+z['junior'])
        tap(p,'watchYouth29:'+z['junior'])
        expect(p.locator('[data-act="academy14:inspect:'+z['junior']+'"]')).to_have_count(0)
        tap(p,'go15:Transfers:Rapporten')
        p.locator('.ongoing49 summary').tap()
        messages=[]
        p.once('dialog',lambda d:(messages.append(d.message),d.dismiss()))
        tap(p,'cancelStudy42:0')
        expect(p.locator('.ongoing49')).to_have_count(1)
        assert len(messages)==1 and 'geen rapport' in messages[0] and 'niet terug' in messages[0]
        p.once('dialog',lambda d:d.accept())
        tap(p,'cancelStudy42:0')
        expect(p.locator('.ongoing49')).to_have_count(0)
        tap(p,'dropScout49:0')
        tap(p,'reviewScout49:0')
        expect(p.locator('#sheet')).to_contain_text(z['young'])
        tap(p,'sendscout')
        expect(p.locator('.ongoing49')).to_have_count(1)
        expect(p.locator('.waiting49')).to_have_count(0)
        tap(p,'tab:Overzicht')
        result=export(p,folder/'next.json')
        assert round(result['teams']['c0']['flows']['missions29'],3)==round(sum(z['orders']),3)
        assert result['scout']['target20']==z['junior']
        print('Wachtrij, kosten, annuleren, hervatten',z['orders'],result['teams']['c0']['cash'],flush=True)
        goto(p,'Rapporten')
        p.locator('.ongoing49 summary').tap()
        p.once('dialog',lambda d:d.accept())
        broken(p,'cancelStudy42:0',folder/'geweigerd.json',result)
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        goto(p,'Rapporten')
        p.locator('.ongoing49 summary').tap()
        p.once('dialog',lambda d:d.accept())
        tap(p,'cancelStudy42:0')
        tap(p,'tab:Overzicht')
        after=export(p,folder/'gestopt.json')
        assert not after.get('scout')
        tap(p,'tab:Transfers')
        tap(p,'go15:Transfers:Rapporten')
        tap(p,'scout')
        broken(p,'sendscout',folder/'mislukt.json',after)

def broken(p,key,path,previous):
    p.evaluate('''() => {
        const proto=IDBObjectStore.prototype,orig=proto.put;
        proto.put=function(...args){
            proto.put=orig;
            throw new DOMException('Schrijfproef','QuotaExceededError');
        };
    }''')
    tap(p,key)
    expect(p.locator('#rescueSave')).to_be_visible(timeout=30000)
    with p.expect_download() as save:p.locator('#rescueSave').tap()
    save.value.save_as(path)
    raw=path.read_bytes()
    state=json.loads(gzip.decompress(raw) if raw.startswith(bytes.fromhex('1f8b')) else raw)['w']
    for name in ['scout','news']:
        assert previous.get(name)==state.get(name),name
    for name in ['scouts42','waitScout49','cash','flows']:
        assert previous['teams']['c0'].get(name)==state['teams']['c0'].get(name),name
    print('Noodkopie na geweigerde opslag',key,state['teams']['c0']['cash'],flush=True)


def ready(browser,archive,folder,z):
    with install(browser,archive,touch=True) as p:
        load(p,folder/'klaar.json')
        p.set_default_timeout(30000)
        p.emulate_media(reduced_motion='reduce')
        goto(p,'Rapporten')
        expect(p.locator('.ongoing49')).to_have_count(0)
        tap(p,'bid:extBRA:'+z['id'])
        p.locator('.observed49 summary').tap()
        expect(p.locator('.observed49')).to_contain_text('Persoonlijk gevolgd')
        expect(p.locator('.observed49')).to_contain_text('Informatie toen')
        widths(p,'.observed49','waarneming')
        print('Dossier',p.locator('.observed49').inner_text(),flush=True)
        tap(p,'close')
        goto(p,'Tegenstander')
        p.select_option('#opp29','c1')
        tap(p,'opp29')
        p.locator('.fold29 summary').filter(has_text='Laatste gemeten aftrap').tap()
        expect(p.locator('.startScout49 svg circle')).to_have_count(5)
        widths(p,'.startScout49','aftrap')
        pitch=p.locator('.startScout49 svg').bounding_box()
        assert pitch['height']>=100 and pitch['width']>=90,pitch
        assert p.locator('.read49').inner_text()
        tap(p,'compare37')
        expect(p.locator('.op37')).to_contain_text('gemeten duels')
        expect(p.locator('.op37')).not_to_contain_text('Oude vorm')
        print('Aftrap en openbare analyse gecontroleerd',flush=True)
        tap(p,'close')
        goto(p,'Zoeken')
        p.locator('.find20 > summary').tap()
        p.fill('[data-find20="text"]','Gijs Peters')
        tap(p,'applyFind49')
        row=p.locator('[data-act^="bid:c1:"]').first
        pid=row.get_attribute('data-act').split(':')[-1]
        row.tap()
        p.locator('[data-bid-step=compare]').tap()
        expect(p.locator('#comparestats')).to_contain_text('Voorstel van de staf')
        widths(p,'#comparestats','controle')
        tap(p,'trial:c1:'+pid)
        expect(p.locator('#trial-result')).to_contain_text('schatting')
        p.locator('.trialBack49').tap()
        expect(p.locator('#sheet')).to_contain_text('Gijs Peters')
        expect(p.locator('#sheetTitle49')).to_have_text('Gijs Peters')
        expect(p.locator('#trial-result')).to_have_count(0)
        print('Tweede vergelijker en proefschot geopend voor Gijs Peters',flush=True)
        tap(p,'trial:c1:'+pid)
        touch=Touch(p)
        for w,h,scale in [(320,568,2),(568,320,1),(390,844,1)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate('n=>document.documentElement.style.fontSize=n*16+"px"',scale)
            board=p.locator('#sheet #drillboard')
            back=p.locator('#sheet .trialBack49')
            expect(board).to_be_in_viewport(ratio=.99)
            expect(back).to_be_in_viewport(ratio=.99)
            p.screenshot(path=DIST/f'scout-proefschot-{w}.png')
            box=board.bounding_box()
            portrait=w<h
            k=min(box['width']/(516 if portrait else 984),box['height']/(984 if portrait else 516))
            x=box['x']+box['width']/2
            y=box['y']+box['height']/2
            # De voorste schijf van het vrije schot staat op (475,248).
            def position(d):return (x+8*k,y-d*k) if portrait else (x+d*k,y+8*k)
            touch.drag(position(55),position(-70))
            expect(p.locator('#trial-result small')).to_have_count(3)
            p.locator('#trial-replay').tap()
            other=p.locator('#trial-picks button').nth(1)
            other.tap()
            expect(other).to_have_attribute('aria-pressed','true')
            p.locator('#trial-reset').tap()
            expect(p.locator('#trial-replay')).to_be_disabled()
            expect(p.locator('#trial-result')).to_contain_text('schatting')
            p.locator('#trial-picks button').first.tap()
        p.locator('.trialBack49').tap()
        expect(p.locator('#sheetTitle49')).to_have_text('Gijs Peters')
        print('Proefschot, herhaling, spelerwissel en profiel gecontroleerd',flush=True)


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('archive',nargs='?',type=Path,default=ZIP)
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp, sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            folder=Path(temp)
            data=fixture(folder,args.archive)
            trial(browser,args.archive,folder,data)
            ready(browser,args.archive,folder,data)
        finally:browser.close()
