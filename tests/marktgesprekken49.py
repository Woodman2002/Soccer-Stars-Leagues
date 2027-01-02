"""Controleer dossiers en marktroutes offline met de worker in dezelfde Pages-ZIP."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP
from facilities import tap,load

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_player_dialogue:A,world_market:M,world_prices:P,
 world_incoming:I,world_abroad:B,talent29:T}=await engine();
const out={};
function save(file,w){writeFileSync(process.argv[1]+'/'+file+'.json',JSON.stringify({format:'ssl-backup-1',w}))}
for(const side of ['c0','c23']){
 const w=C.createWorld(side,123),t=w.teams.c0,b=w.teams.c1,p=t.roster.find(a=>a.id==='plyrtrc-6');
 const owner=side!==t.id;
 if(owner){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 p.contract=1;b.cash=7925.013;
 const proposal=(w,u,y)=>D.negotiate20(w,u,p,D.proposal(w,u,p,t,y,D.fitRole(u,p)),{});
 const deal=proposal(w,b,3),fee=P.askingPrice(w,t,p,0,b);
 I.submit28(w,b,{p,seller:t,fee,deal});
 out.id=p.id;out.name=p.name;out.pay=M.cash(deal.weekly);
 if(owner){
  out.club=w.teams[w.club].name;
  const desk=D.office42(w,t),q=proposal(desk,t,4);
  const a=A.respond(desk,t,p,t.id,'offer',A.snapshot(q,D.euros17(.93*q.minimum)));
  assert.equal(a.phase,'wait');
  w.day=a.next;A.day(w,t);assert.equal(a.phase,'counter');
 }
 save(owner?'owner':'private',w);
}
const w=C.createWorld('c0',23901),t=w.teams.c0,s=B.employer42(w,'extBRA'),p=s.roster.find(a=>!a.young42);
w.day=1;t.facilities.scouting=0;
for(const phase of ['unknown','scouted']){
 if(phase==='unknown')t.absent9=[...t.absent9||[],'scouting'];
 if(phase==='scouted'){
  t.absent9=t.absent9.filter(k=>k!=='scouting');
  assert.ok(T.start(w,s.country,'aim',null,0,{},p.id));
  w.day=w.scout.due;T.complete(w);
  assert.ok(M.survey21(w,p).full);
 }
 const ranges=['rating','potential','power','aim','mass','stamina'].map(k=>M.guess20(w,p,k).slice(0,2).join('–'));
 out[phase]={name:p.name,id:p.id,ranges,info:Math.round(M.scouting20(w,p))};
 save(phase,w);
}
console.log(JSON.stringify(out));
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}))

def widths(page,selector):
    for w,h in [(320,568),(390,844),(844,390),(820,1180),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('document.fonts.ready')
        bad=page.evaluate("""q=>[document.documentElement,...document.querySelectorAll(q)]
         .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).slice(0,4)
         .map(e=>[e.className,e.textContent.slice(0,45),e.clientWidth,e.scrollWidth])""",selector)
        assert not bad,(w,selector,bad)
    page.set_viewport_size(dict(width=390,height=844))

def trial(page,folder,z,phase,baseline):
    page.emulate_media(reduced_motion='reduce')
    load(page,folder/(phase+'.json'),z['club'] if phase=='owner' else 'PSV')
    page.set_default_timeout(20000)
    if phase=='private':
        for key in ['tab:Selectie','go15:Selectie:Kleedkamer','talk20:'+z['id']]:
            tap(page,key)
        key='topic21:'+z['id']+':plans'
        if not page.locator('[data-act="'+key+'"]:visible').count():
            page.locator('#thread31 details summary').filter(has_text='Toekomst en afspraken').tap()
        tap(page,key)
        tap(page,'reply21:'+z['id']+':interest34:plans')
        thread=page.locator('#thread31')
        expect(thread).to_contain_text('per week')
        line=next(x for x in thread.inner_text().splitlines() if 'per week' in x)
        print(phase,line,flush=True)
        assert (z['pay'].replace('\xa0',' ') in line.replace('\xa0',' '))==baseline
        widths(page,'#thread31')
    elif phase=='owner':
        button='termsDesk49:c0:c0:'+z['id']
        options=page.locator('[data-act="'+button+'"]:visible')
        if not options.count():
            tap(page,'tab:Menu')
            tap(page,'go15:Eigendom:')
        hidden=page.locator('.turnDesk details:not([open]) summary').filter(has_text='Alle overige acties')
        if not options.count() and hidden.count():
            hidden.first.tap()
        if baseline:
            assert not page.locator('[data-act="'+button+'"]').count()
            print(phase,'geen terugkeer vanuit het kantoor',flush=True)
            return
        expect(options.first).to_be_visible()
        tap(page,button)
        box=page.locator('#dialogue34')
        expect(box).to_contain_text('Tegenvoorstel')
        expect(page.locator('#sheet')).to_contain_text(z['name'])
        widths(page,'#dialogue34,#sheet[open],.exchange34')
        for action,label in [('pause','Onderbroken'),('resume','Ik luister opnieuw')]:
            tap(page,'playerTalk34:'+action)
            expect(box).to_contain_text(label)
        print(phase,z['name'],'gesprek van de eigenaar geopend, gepauzeerd en hervat',flush=True)
    else:
        tap(page,'tab:Menu')
        tap(page,'go15:Transfers:')
        for key in ('buy','loan','free','international'):
            tap(page,'dealview:'+key)
            expect(page.locator('[data-act="dealview:'+key+'"]')).to_have_class('active')
            if not page.locator('.marketList .abilities16').count():
                tap(page,'marketStats')
            rows=page.locator('.marketList .offer16')
            expect(rows.first).to_be_visible()
            actions=rows.evaluate_all('rows=>rows.map(r=>r.dataset.act.split(":")[1])')
            if key=='free': assert all(x=='free' for x in actions)
            if key in ['loan','buy']: assert 'free' not in actions
            if key=='international': assert all(x=='free' or x.startswith('ext') for x in actions)
            for column in ('.offerhead16>b','.abilities16 b'):
                values=rows.locator(column).all_text_contents()
                assert values and all('–' in v for v in values),(key,column,values)
            print(phase,key,len(actions),'spelers met bandbreedtes',flush=True)
        item=z[phase]
        page.locator('#markettext').fill(item['name'])
        page.locator('#markettext').press('Enter')
        row=page.locator('[data-act="bid:extBRA:'+item['id']+'"]')
        expect(row).to_contain_text(str(item['info'])+'% informatie')
        assert row.locator('.offerhead16>b,.abilities16 b').all_text_contents()==item['ranges'],row.inner_text()
        widths(page,'.marketList .offer16,.abilities16,.offerhead16')
        row.tap()
        source=page.locator('.scoutSource49')
        expect(source).to_contain_text('Geen rapport' if phase=='unknown' else 'Persoonlijk gevolgd')
        page.locator('.observed49 summary').tap()
        detail=page.locator('.observed49')
        if phase=='unknown':
            expect(detail).to_contain_text('Voor een bod heb je geen scoutrapport nodig')
            expect(detail).to_contain_text(str(item['info'])+'% informatie')
        else:
            expect(detail).to_contain_text('Informatie toen')
        widths(page,'.scoutSource49,.observed49,.observed49 section')
        tap(page,'close')
        print(phase,item,flush=True)
    assert page.reload().from_service_worker

def main():
    parser=ArgumentParser()
    parser.add_argument('--archive',type=Path,default=ZIP)
    parser.add_argument('--baseline',action='store_true')
    parser.add_argument('phases',nargs='*')
    args=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        z=prepare(args.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for phase in args.phases or ('private','owner','unknown','scouted'):
                with install(browser,args.archive,touch=True) as page:
                    trial(page,folder,z,phase,args.baseline)
        finally:
            browser.close()

if __name__=='__main__':main()
