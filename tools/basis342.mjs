// Eenmalige gevoeligheidsproef. Geen wijziging in bron, bundel of opgeslagen loopbaan.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const {world_career:C,world_emergency:E,world_training:T,core_strategy:S,world_deals:D,world_competitions:K}=await engine();
const hash=createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const original=D.rotation17,season=C.createWorld(null,23901),out={hash,seed:season.seed,clubs:0,tests:{}};
const close=(a,b)=>Math.abs(a-b)<1e-8;
function inspect(w,t,f,valid,p){
 const q=T.health21.plan14(w,t,valid,f,false,true);
 const r=q.rows.find(x=>x.p===p),five=q.players.slice(0,5).map(x=>x.id);
 return {importance:q.importance,points:r.base,promised:r.promised,five,starts:five.includes(p.id),mins:q.priorities[p.id].minutes};
}
function without(p,fn){
 const promise=p.mood17.promise20;
 delete p.mood17.promise20;
 try{return fn()}finally{p.mood17.promise20=promise}
}
function check(w,t,f,p){
 const valid=t.roster.filter(x=>E.playable(w,t,x)),read=()=>inspect(w,t,f,valid,p);
 const active=read(),base=without(p,read),intent=D.rotation17(w,t,p)-without(p,()=>D.rotation17(w,t,p));
 // Diagnoseer de tweede bijdrage door alleen tijdens deze aanroep de eerste weg te laten.
 let direct;
 D.rotation17=(a,b,c,...args)=>c===p?without(p,()=>original(a,b,c,...args)):original(a,b,c,...args);
 try{direct=read()}finally{D.rotation17=original}
 const x=direct.points-base.points,y=active.points-direct.points,z=active.points-base.points;
 const item={club:t.id,name:t.name,id:p.id,player:p.name,fixture:f.id,kind:p.mood17.promise20.kind,left:p.mood17.promise20.left,
  social:S.staff20(t).social,importance:active.importance,direct:x,indirect:y,total:z,intent,base,directOnly:direct,active};
 const key=f.type+'-'+item.kind+'-'+item.left;
 const count=out.tests[key]??={clubs:0,plus:0,both:0,first:0,extra:0};
 assert.ok(close(x+y,z));
 count.clubs++;
 if(z>1e-8)count.plus++;
 if(x>1e-8&&y>1e-8)count.both++;
 if(!base.starts&&active.starts)count.first++;
 if(!direct.starts&&active.starts){
  count.extra++;
  if(!count.example)count.example=item;
 }
 return item;
}
const w=structuredClone(season);
for(const t of Object.values(w.teams)){
 const f=w.fixtures.filter(g=>g.type==='league'&&[g.h,g.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 if(!f)continue;
 out.clubs++;
 const valid=t.roster.filter(p=>E.playable(w,t,p));
 const p=T.health21.plan14(w,t,valid,f).players[5];
 assert.ok(p);
 const friendly={id:'proef',day:2,h:f.h,a:f.a,type:'friendly',code:'Oefenduel'};
 for(const kind of ['start','minutes']){
  assert.ok(D.relations21.pact(w,t,p,kind));
  const a=p.mood17.promise20;
  for(const left of [3,1]){
   a.left=left;
   for(const g of [f,friendly])check(w,t,g,p);
  }
  delete p.mood17.promise20;
 }
}
for(const type of ['friendly','league']){
 // Zelfde eerste reserve van PSV in beide versies. Controleer op de echte speeldag.
 const x=structuredClone(season),t=x.teams.c0;
 const g=x.fixtures.filter(g=>g.type==='league'&&[g.h,g.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 const p=T.health21.plan14(x,t,t.roster.filter(r=>E.playable(x,t,r)),g).players[5];
 const f=type==='friendly'?K.fixture(x,2,g.h,g.a,'friendly','Oefenduel'):g;
 assert.ok(D.relations21.pact(x,t,p,'start'));
 x.day=f.day;
 const before=structuredClone(p.mood17.promise20);
 const valid=t.roster.filter(r=>E.playable(x,t,r));
 const advice=inspect(x,t,f,valid,p);
 const side=Number(f.a===t.id);
 const actual=C.matchTeams(x,f)[side].roster.slice(0,5).map(p=>p.id);
 C.simulateFixture(x,f);
 const after=p.mood17.promise20||null;
 const history=p.life20?.pacts34?.filter(r=>r.kind==='start')||[];
 out[type]={name:t.name,player:p.name,day:x.day,before,after,history,advice,actual,score:f.sc};
 if(type==='friendly')assert.deepEqual(before,after);
 if(type==='league'&&actual.includes(p.id))assert.ok(!after&&history.filter(r=>r.kept).length===1);
 if(type==='league'&&!actual.includes(p.id))assert.ok(after&&(after.left===2||after.interrupted14));
}
console.log(JSON.stringify(out,null,2));
