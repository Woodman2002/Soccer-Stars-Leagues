"""Onderhandel zonder club en controleer individuele uitslagen in een geïnstalleerd offline spel."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import load,tap
from cijfers49 import check

def prepare(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_jobs:J,world_coach_talk:T,world_market:M,hall32:H}=await engine();
const folder=process.argv[1];
const base=C.createWorld(null,13),z={};
base.day=40;
const save=(name,w)=>writeFileSync(folder+'/'+name+'.json',JSON.stringify({format:'ssl-backup-1',w}));
for(const id of ['c3','c4']){
 const t=base.teams[id];
 J.cover(base,t);
 Object.assign(t.board20,{youth:.85,finance:.2,immediate:.7,risk:.2});
 t.clubStyle=.8;
 z[id]=t.name;
}
H.sync(base);
for(const reject of [true,false]){
 const w=structuredClone(base);
 for(const id of ['c3','c4'])assert.ok(T.apply(w,id,{freedom:2,plan:'jeugd',policy:'kas bewaken',style:'aanvallen',target:'volgens plan',horizon:'direct resultaat'}));
 if(reject)w.teams.c4.cash=-500;
 w.day=44;
 const duty=[];
 J.coachInterest(w,duty);
 assert.equal(duty.length,2);
 for(const v of duty)M.note(w,v.msg,null).application49=v.application49;
 if(reject){
  z.letter=w.news.findIndex(n=>n.application49==='c4');
  save('message',w);
 }else{
  for(const id of ['c3','c4']){
   const r=T.current(w,id);
   assert.ok(T.bargain(w,r));
   assert.equal(T.propose(w,r,{...r.terms,start:1,pay:Math.ceil(.78*r.terms.pay),sign:0}),'');
   assert.equal(r.state,'Aanbod');
  }
  assert.ok(T.respond(w,T.current(w,'c4'),'time'));
  z.first=T.current(w,'c3').until;
  z.second=T.current(w,'c4').until;
  assert.ok(z.first<z.second);
  w.coach='nNED';H.sync(w);
  save('offers',w);
 }
}
console.log(JSON.stringify(z));
""",folder],env={**environ,'SSL_SITE':str(folder)}))

def trial(browser,archive,folder):
    z=prepare(archive,folder)
    print(z,flush=True)
    for step in ['message','offers']:
        with install(browser,archive,touch=True) as p:
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.emulate_media(reduced_motion='reduce')
            load(p,folder/(step+'.json'),'Zonder club')
            p.set_default_timeout(30000)
            if step=='message':
                tap(p,'ct34:open:c3')
                box=p.locator('#sheet .coachDialogue')
                box.locator('summary',has_text='Reactie op mijn sollicitatie').tap()
                for label in ('Overtuigt','Botst','Neutraal'):
                    expect(box.get_by_text(label,exact=False).first).to_be_visible()
                check(p,'#sheet .coachDialogue','sollicitatie')
                print(box.inner_text(),flush=True)
                tap(p,'close')
                tap(p,'tab:Menu')
                tap(p,'go15:Inbox:')
                tap(p,'letter:'+str(z['letter']))
                p.locator('#sheet [data-act^="ct34:review:c4/"]').tap()
                expect(box).to_contain_text('Afgewezen')
                box.locator('summary',has_text='Reactie op mijn sollicitatie').tap()
                expect(box.get_by_text('Botst',exact=False).first).to_be_visible()
                expect(box.locator('button')).to_have_count(0)
                check(p,'#sheet .coachDialogue','afwijzing')
                print(box.inner_text(),flush=True)
            else:
                tap(p,'go15:Trainer:Vacatures')
                proposals=p.locator('.ctCompact')
                expect(proposals.nth(0)).to_contain_text(z['c3'])
                expect(proposals.nth(1)).to_contain_text(z['c4'])
                print(proposals.all_inner_texts(),flush=True)
                tap(p,'ct34:open:c3')
                tap(p,'ct34:accept:c3')
                tap(p,'close')
                tap(p,'tab:Overzicht')
                assert p.reload().from_service_worker
                p.locator('.hero31 [data-act^="load:"]').first.tap()
                tap(p,'tab:Menu')
                tap(p,'go15:Trainer:')
                tap(p,'go15:Trainer:Gesprekken')
                tap(p,'go15:Trainer:Aanbod')
                tap(p,'ct34:open:c4')
                expect(p.locator('.ctStatus')).to_contain_text('Aanbod')
                tap(p,'close')
                tap(p,'ct34:open:c3')
                tap(p,'ct34:sign:c3')
                expect(p.locator('.bar15')).to_contain_text(z['c3'])
                final=export(p,folder/'signed.gz')
                assert final['club']=='c3' and final['coach']=='nNED'
                other=next(a for a in final['applications'] if a['id']=='c4')
                assert other['until']==z['second'] and other['state']=='Teruggetrokken',other
                print('Ondertekend bij',z['c3'],z['c4'],other['state'],other['until'],flush=True)
            assert not errors,errors

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('archive',nargs='?',type=Path,default=ZIP)
    opt=args.parse_args()
    expect.set_options(timeout=60000)
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as folder:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:trial(browser,opt.archive,Path(folder))
        finally:browser.close()
