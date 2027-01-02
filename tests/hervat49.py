"""Echte zetten in twee kleine testcompetities met extra bekerfinale. Geen uitslaginstelling."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from browser import Handler, DIST, ROOT, ZIP
from oud_duel import film
from mobile import act

CHECK="""async seed=>{
 const w=C.createWorld('c0',seed,['c0','c1','c2','c3']);w.perHalf=6;
 const f={...w.fixtures.find(x=>x.h==='c0'),type:'cup',ko:true,stage:5,id:'cupFinal',code:'Nederland'};
 w.fixtures.push(f);w.day=f.day;
 const m=C.matchFor(w,f);
 const end=JSON.stringify(A.simulate(structuredClone(m)));
 const stages=new Map();
 function keep(name){if(!stages.has(name))stages.set(name,structuredClone(m))}
 keep('aftrap');
 m.coaches17=[true,true];
 while(m.phase!=='done'){
  if(m.phase==='break'){
   keep('rust');for(let s=0;s<2;s++)M.autoSub(m,s);M.resumeHalf(m);continue
  }
  if(m.phase==='penalties'){
   keep('volgorde');
   if(m.series.stage==='order'){
    P.confirmOrder(m,0);P.confirmOrder(m,1);
    P.keeperChoice(m,P.aiKeeper(m),P.keeperWait21(m));
    P.revealTaker(m);P.penaltyShot(m,P.aiPenalty(m));
    P.penaltyTick(m);keep('strafschop in beweging');
    while(m.series.stage==='rolling')P.penaltyTick(m);
    keep('strafschop voltooid');
   }
   P.automateSeries(m);continue
  }
  if(m.phase==='aim'){
   const turn=m.turn,decider=m.decider;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||turn!==m.turn||decider!==m.decider)continue;
   M.autoSub(m,m.turn);M.shoot(m,A.computerShot(m));
  }
  if(m.phase==='rolling'){
   const goals=m.goals.length;
   M.tick(m);if(m.phase==='rolling')keep('uitrollen');
   while(m.phase==='rolling')M.tick(m);
   if(m.goals.length>goals)keep('doelpunt');
  }
 }
 if(JSON.stringify(m)!==end)throw Error('Onderbrekingsroute wijkt af van ononderbroken simulatie');
 const format='ssl-backup-1';
 for(const [key,match] of stages){
  const state={m:match,worldId:w.id,year:w.year,fid:f.id,controls:[0]};
  await S.saveWorld(w,false,state);
  const loaded=await S.read('match/'+w.id);
  if(JSON.stringify(loaded)!==JSON.stringify(state))throw Error('Verlies bij lokaal bewaren · '+key);
  const id='ssl-test-'+seed+'-'+stages.size;
  const data=await S.readBackupFile(await S.backupFile({format,w,match:loaded}));
  await S.importBackup(data,id);
  const restored=await S.read('match/'+id);
  if(restored.worldId!==id||JSON.stringify(restored.m)!==JSON.stringify(match)||
    JSON.stringify(A.simulate(restored.m))!==end)throw Error('Verlies na import · '+key);
  await S.deleteWorld(id);
 }
 C.commitMatch(w,f,m.score,m.winner,m);
 // A different manager's fixture. Change the club being managed afterwards
 // and exchange two players. The original film must retain its own board.
 w.club='c2';
 const other=w.fixtures.find(x=>x.type==='custom'&&x.h==='c2'&&x.a==='c3');
 w.day=other.day;
 C.simulateFixture(w,other,true);
 w.club='c0';w.day=Math.max(f.day,other.day)+1;
 const id=other.analysis21.rows.find(x=>x.s===0&&x.minutes>0).id;
 const left=w.teams.c2.roster,right=w.teams.c3.roster,i=left.findIndex(p=>p.id===id);
 if(i<0)throw Error('Speler niet gevonden');
 [left[i],right[0]]=[right[0],left[i]];
 right[0].aim=Math.max(1,right[0].aim-10);
 await S.saveWorld(w,true);
 const copy='ssl-beker-'+seed;
 await S.importBackup(await S.readBackupFile(await S.backupFile({format,w})),copy);
 const restored=await S.read(copy);
 if(JSON.stringify({...restored,id:w.id})!==JSON.stringify(w))throw Error('Filmimport gewijzigd');
 await S.deleteWorld(w.id);
 return {copy,stages:[...stages.keys()],moved:right[0].name,films:{[f.id]:f,[other.id]:other}};
}"""

def run(browser,root):
    modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    script=(root/'ui/game.js').read_text()
    for alias,path in {'C':'world/career','S':'world/storage','A':'core/ai','K':'core/clock',
                       'M':'core/match','P':'core/penalties'}.items():
        script+=f'\nwindow.{alias}=module{modules.index(path+".js")};'
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        seen=set()
        try:
            for seed in [22,23]:
                context=browser.new_context(service_workers='block',locale='nl-NL',has_touch=True,is_mobile=True,
                                            viewport={'width':390,'height':850})
                try:
                    context.route('**/ui/game.js',lambda r:r.fulfill(body=script,content_type='application/javascript'))
                    p=context.new_page()
                    p.set_default_timeout(10000)
                    p.goto(f'http://127.0.0.1:{server.server_port}/')
                    result=p.evaluate(CHECK,seed)
                    seen.update(result['stages'])
                    print(seed,result['stages'],result['moved'],flush=True)
                    p.reload()
                    p.locator('.hero31 [data-act^="load:"]').first.tap()
                    act(p,'tab:Competities')
                    act(p,'roundtab:Uitslagen')
                    traces={}
                    for key,f in result['films'].items():
                        if not p.locator(f'[data-act="report:{key}"]').count():
                            act(p,'round:'+str(f['stage']))
                        act(p,'report:'+key)
                        traces[key]=film(p,f)
                    print('Afgespeelde zetten', {fid:len(rows) for fid,rows in traces.items()},flush=True)
                finally:context.close()
            assert seen=={'aftrap','rust','uitrollen','doelpunt','volgorde','strafschop in beweging','strafschop voltooid'}
        finally:server.shutdown()


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        directory=Path(temp)
        with ZipFile(ZIP) as archive_file:archive_file.extractall(directory)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:run(browser,directory)
        finally:browser.close()
