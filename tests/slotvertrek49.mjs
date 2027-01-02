// Gelijke PSV-start en bestaande speelkalender. Alleen de eindstanden, bestuurskeuze
// en contractvorm verschillen. De geaccepteerde aanbiedingen gaan via het gesprek.
import {engine} from './bundle.mjs';
import {writeFileSync as file} from 'node:fs';
import {gzipSync as zip} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_career:C,world_coach_talk:T,world_board:B,world_jobs:J,world_competitions:L}=await engine();
const {world_storage:S}=await engine('ui/game.js','world/lineups.js');
const [folder,...cases]=process.argv.slice(2);
assert.ok(folder&&cases.length);
const opening=C.createWorld('c0',13);
for(const kind of cases){
 const w=structuredClone(opening),t=w.teams.c0,c=w.private21.contract;
 const fired=kind==='ontslag',lose=fired||kind==='afloop';
 if(kind==='verlengd'){
  c.until=1;w.day=101;
  const r=T.invite(w,t);assert.ok(T.bargain(w,r));
  assert.equal(T.propose(w,r,{...r.terms,start:2,pay:Math.ceil(.78*r.terms.pay),sign:0}),'');
  assert.equal(T.sign(w,r),'');
  assert.equal(w.private21.next.start,2);
 }else if(kind==='transfer'){
  w.day=40;c.buy=0;
  J.cover(w,w.teams.c3);
  assert.ok(T.apply(w,'c3'));w.day+=4;J.coachInterest(w);
  const r=T.current(w,'c3');
  assert.equal(r.state,'Uitnodiging');
  assert.ok(T.bargain(w,r));
  assert.equal(T.propose(w,r,{...r.terms,start:2,pay:Math.ceil(.78*r.terms.pay),sign:2}),'');
  assert.equal(T.sign(w,r),'');assert.ok(w.jobOffer.signed);
 }else{
  const until=fired||kind==='doorlopend'||kind==='opzegging'?3:1;
  Object.assign(c,{fullExit:true,extend:kind==='optie'||kind==='opgezegd',until,years:until});
  if(kind==='opgezegd'||kind==='opzegging')w.private21.resign=true;
 }
 Object.assign(t.board20,{negotiation:0,finance:0});
 delete w.invitation;
 w.finished=true;w.day=w.prepared=172;
 for(const f of w.fixtures)f.sc=f.h===w.club?(lose?[0,5]:[5,0]):f.a===w.club?(lose?[5,0]:[0,5]):[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[country,
  Array.from({length:5},(_,d)=>L.standings(w,country,d).map(t=>t.id))]));
 if(lose)w.private21.trust[w.club]=-12;
 t.boss20.record22=[{year:1,club:w.club,w:lose?0:14,d:0,l:lose?14:0,base:900,opposition:850}];
 const b=B.boardReport(w);
 assert.equal(!!J.dismissal(w),fired);
 if(c.extend)assert.ok(b.trust>=35-Math.round(t.board20.patience*6));
 assert.ok(S.validWorld(w),kind);
 console.log(kind,'vertrouwen',b.trust,'betaling',c.pay,'contract',c.until);
 file(join(folder,kind+'.json.gz'),zip(JSON.stringify({format:'ssl-backup-1',w})));
}
