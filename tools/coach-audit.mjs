// Exercise the actual built worker, with the same short match setting used by
// simulate.mjs --half 6. Run independent seeds in separate node processes.
import {engine} from '../tests/bundle.mjs';
import {serialize} from 'node:v8';
import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_coach_talk:T,world_coach_record:R,world_deals:D,world_jobs:J}=await engine();
globalThis.window={addEventListener(){}};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};globalThis.location=new URL("https://localhost/");
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const [seed,team,seasons,choice]=process.argv.slice(2);
const w=C.createWorld(choice==='apply'?null:team,Number(seed));
w.perHalf=6;
if(choice!=='apply')T.first(w);
const first=T.current(w,w.club);
if(choice==='free')assert.equal(T.respond(w,first,'decline'),true);
else if(choice!=='apply')assert.equal(T.sign(w,first),'');
const start=performance.now(),all=()=>Object.values(w.teams);
const origins=()=>Object.groupBy(all().filter(t=>t.boss20.id!=='me'),t=>t.boss20.origin22);
const summary=()=>({
 year:w.year,teams:all().length,origins:Object.keys(origins()).length,unknown:origins().undefined?.length||0,
 abroad:all().filter(t=>t.boss20.id!=='me'&&t.boss20.origin22!==t.country).length,
 interim:all().filter(t=>t.boss20.caretaker21).length,free:w.globe20.coaches.length,
 active:!w.unemployed20,club:w.unemployed20?null:w.club,cash:w.private21.cash,salary:w.private21.contract?.pay,wealth:w.private21.cash+D.netOwner21(w).value,
 ranking:R.ranking(w).length,bytes:serialize(w).byteLength,ms:Math.round(performance.now()-start)
});
console.log({seed,team,choice,build:createHash('sha256').update(readFileSync('dist/site/world/game-worker.js')).digest('hex'),...summary()});
while(w.year<=Number(seasons)){
 const prev=new Map(all().map(t=>[t.id,t.boss20.id])),free=new Set(w.globe20.coaches.map(x=>x.id));
 while(!w.finished){
  const before=w.day;
  if(choice==='apply'&&w.unemployed20&&!w.private21.next){
   for(const r of T.active(w)){
    if(r.state==='Uitnodiging'&&T.bargain(w,r)){
     const error=T.propose(w,r,{...r.terms,plan:'jeugd'},'project');
     if(!error&&T.respond(w,r,'accept')){
      const msg=T.sign(w,r);
      console.log('Ondertekening',r.id,w.teams[r.id].name,r.terms.start,w.day,msg);
      if(!msg)break;
     }
    }
   }
   if(w.unemployed20&&!w.private21.next)for(const v of J.openings15(w).slice(0,4))if(T.apply(w,v.t.id))console.log('Sollicitatie',v.t.name,w.day);
  }
  C.advance(w,{until:w.day+(choice==='apply'&&w.unemployed20&&!w.private21.next&&(T.active(w).length||w.day>=56)?2:13),stop:false});
  assert(w.finished||w.day>before);
  console.log(w.year,w.day,w.fixtures.filter(f=>f.sc).length);
 }
 assert(w.fixtures.every(f=>f.sc));
 assert(S.validWorld(w));
 const end=Object.fromEntries(all().map(t=>[t.id,D.managerCost21(w,t)]));
 assert(C.newSeason(w));
 assert(S.validWorld(w));
 const people=[...all().filter(t=>!t.insolvent22).map(t=>t.boss20),...w.globe20.coaches];
 assert.equal(new Set(people.map(b=>b.id)).size,people.length);
 assert.equal(people.filter(b=>b.id==='me').length,Number(!w.unemployed20));
 const stayed=all().filter(t=>prev.get(t.id)===t.boss20.id).length;
 console.log(JSON.stringify({...summary(),stayed,changed:all().length-stayed,rehired:all().filter(t=>free.has(t.boss20.id)).length,
  remainingFixedPay:Object.values(end).reduce((a,b)=>a+b),valid:true}));
 writeFileSync('dist/coach-audit-'+seed+'.v8',serialize(w));
}
