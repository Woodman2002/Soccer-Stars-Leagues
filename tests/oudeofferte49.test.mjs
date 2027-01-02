import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_market:M,world_finance:F}=await engine();
const sample=C.createWorld('c0',23901),t=sample.teams.c0;
const song=sample.free.find(p=>p.id==='pwnc13l-0');
const role=D.proposal(sample,t,song,null,3).role;
assert.ok(M.offer(sample,'free',song.id,0,3,0,role,19.8,{today14:true,sign28:186}));
const loaded=()=>JSON.parse(JSON.stringify(sample));
test('Een oudere offerte zonder looptijd reserveert de drie jaren van de feitelijke herbeoordeling',()=>{
 const w=loaded(),club=w.teams.c0,o=w.offers[0];
 delete o.years;
 assert.ok(S.validWorld(w));
 const plan=F.liveOffers44(w,club,null,true);
 assert.equal(plan.schedule49[0].span,2);
 assert.equal(Object.hasOwn(o,'years'),false);
 w.day=o.due;M.settleOffers(w);M.resolve28(w,true);
 const p=club.roster.find(a=>a.id===song.id);
 assert.equal(p?.contract,3);
 assert.equal(p.week17,19.8);
 assert.equal(F.round9(t.cash-club.cash),186);
});
test('Een ongeldig aantal jaren op een open bod bereikt de begroting niet',()=>{
 for(const owner of [false,true]){
  const w=loaded(),list=owner?w.teams.c1.offers22=w.offers.splice(0):w.offers;
  assert.ok(S.validWorld(w));
  for(const years of [-1,1.5,9999,'3']){
   list[0].years=years;
   assert.equal(S.validWorld(w),false,String(years));
  }
 }
});

test('Een verzoek om snel antwoord vervroegt de eerste loonbetaling niet',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,p=w.free.find(x=>x.id==='pqf3lsv-0');
 assert.equal(p.name,'Youssouf Mendy');
 assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{today14:true}));
 const o=w.offers[0];
 assert.deepEqual([o.due,o.freeUntil42],[0,2]);
 const at=d=>o.week17*52*(1-D.portion11(w,d));
 assert.notEqual(at(0),at(2));
 const plan=F.liveOffers44(w,t,null,true);
 assert.equal(plan.schedule49[0].initial,at(2));
 assert.deepEqual([o.due,o.freeUntil42],[0,2]);
 for(let day=0;day<=2;day++){
  w.day=day;M.settleOffers(w);M.resolve28(w,true);
  assert.equal(t.roster.includes(p),day===2);
 }
 assert.equal(p.week17,o.week17);
});
