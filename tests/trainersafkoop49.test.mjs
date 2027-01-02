import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_coach_talk:T,world_jobs:J,world_finance:M,
 world_competitions:L,world_coach_finance:F,hall32:H}=await engine();
const {world_storage:S,ui_coach_talk:UI}=await engine('ui/game.js','ui/career.js');

// A real accepted offer to start next season. Both clubs are still
// employing and paying their original managers when the deal is signed.
function offer(){
 const w=C.createWorld('c0',13),t=w.teams.c3;
 w.day=40;J.cover(w,t);
 w.private21.contract.buy=0;
 assert.ok(T.apply(w,t.id));w.day+=4;J.coachInterest(w);
 const r=T.current(w,t.id);
 w.private21.contract.buy=9;
 assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,start:2,pay:Math.ceil(.78*r.terms.pay),sign:2}),'');
 assert.equal(T.checkStart49(w,t,r.terms).buy,9);
 assert.equal(F.changeDue49(w,t),0);
 const old=t.cash;
 assert.equal(T.sign(w,r),'');
 assert.equal(t.cash,old);
 assert.equal(w.private21.next.buyout,9);
 const copy=JSON.parse(JSON.stringify(w));D.init20(copy);H.sync(copy);T.migrate(copy);
 assert.ok(S.validWorld(copy));
 return copy
}
function end(w,lose=false){
 w.finished=true;w.day=172;
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=lose&&f.h===w.club?[0,5]:lose&&f.a===w.club?[5,0]:[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
 if(lose){
  w.private21.trust[w.club]=-12;
  w.teams[w.club].boss20.record22=[{year:1,club:w.club,w:0,d:0,l:14,base:900,opposition:850}];
 }
}
const sample=offer();
function noBuyout(w){
 const v=structuredClone(w);
 v.private21.contract.buy=0;
 v.private21.next.buyout=0;
 return v
}
function report(w,terms={}){
 const t=w.teams.c3,plan=M.commitment42(w,t,null,terms,undefined,2);
 return {due:F.changeDue49(w,t),free:plan.free,reserved:plan.reserved,backing:plan.backing,
  forecast:M.budgetForecast(w,t).closing,bank:M.bridgeLine44(w,t).yearEnd44,rows:plan.rows,
  calendar:M.paymentCalendar43(w,t,null,terms,plan)}
}
function check(w,v,difference,terms={}){
 const deal=report(w,terms),base=report(v,terms),d=(a,b)=>M.round9(a-b);
 for(const key of ['free','backing','forecast','bank'])assert.equal(d(base[key],deal[key]),difference,key);
 for(const key of ['due','reserved'])assert.equal(d(deal[key],base[key]),difference,key);
 for(const [i,row] of base.rows.entries()){
  assert.equal(d(row.cash,deal.rows[i].cash),difference);
  for(const [j,event] of base.calendar[i].events.entries()){
   const after=deal.calendar[i].events[j];
   assert.equal(event.day,after.day);
   assert.equal(d(event.cash,after.cash),row.remaining&&event.kind!=='close'?0:difference);
  }
 }
}

test('Getekende overstap. De nieuwe club betaalt de oude bij afsluiting, de trainer bij aanvang',()=>{
 const w=structuredClone(sample),v=noBuyout(w),t=w.teams.c3;
 assert.equal(F.changeDue49(w,w.teams.c0),0);
 assert.equal(M.reserved44(w,t),11);
 const copy=UI.summary(w,w.private21.next);
 assert.ok(copy.includes(t.name+' betaalt '));assert.ok(copy.includes(' aan PSV bij de jaarafsluiting'));
 assert.match(copy,/Afkoop bij later vertrek/);assert.match(copy,/Tekengeld bij start/);
 assert.match(copy,/9\.000/);
 check(w,v,9);
 end(w);end(v);check(w,v,9);check(w,v,9,{renew:true});
 for(const a of [w,v]){
  assert.ok(C.newSeason(a));
  assert.equal(a.club,t.id);
  assert.equal(a.teams.c3.flows.coach21,-2);
  assert.equal(a.private21.entries.filter(e=>e[2]==='Tekengeld').length,1);
  assert.equal(M.reserved44(a,a.teams.c3),0);
 }
 for(const [id,diff] of [['c0',9],['c3',-9]]){
  const a=w.teams[id],b=v.teams[id];
  assert.equal(M.round9(a.ledger.coach21-b.ledger.coach21),diff);
  assert.equal(M.round9(a.cash-b.cash),diff);
 }
 assert.equal(w.private21.cash,v.private21.cash);
});
test('Ontslag bij de oude club of einde contract maakt de overnamesom vrij',()=>{
 for(const fired of [true,false]){
  const w=structuredClone(sample),t=w.teams.c3;
  if(!fired)w.private21.contract.until=1;
  end(w,true);assert.equal(!!J.dismissal(w),fired);
  assert.equal(F.changeDue49(w,t),0);
  assert.equal(M.reserved44(w,t),2);
  assert.equal(T.checkStart49(w,t,w.private21.next).buy,0);
  assert.doesNotMatch(UI.summary(w,w.private21.next),/aan PSV bij de jaarafsluiting/);
  const v=noBuyout(w);
  D.settlementCareer21(w,J.dismissal(w),t.id);
  D.settlementCareer21(v,J.dismissal(v),t.id);
  assert.equal(t.cash,v.teams.c3.cash);
  assert.equal(w.teams.c0.cash,v.teams.c0.cash);
 }
});
test('Ontslag van de vorige trainer bij de nieuwe club. Resterend loon pas tellen vanaf de afrekening',()=>{
 const w=structuredClone(sample),t=w.teams.c3,c=t.boss20.deal21;
 Object.assign(c,{years:3,until:3,fullExit:true});
 const now=F.handover49(w,t,{...w.private21.next,start:w.year});
 assert.ok(now.exit>2*c.pay);
 const later=F.handover49(w,t,w.private21.next);
 assert.equal(later.exit,2*c.pay);
 assert.equal(F.changeDue49(w,t),2*c.pay+9);
 const v=structuredClone(w);v.teams.c3.boss20.deal21.until=1;
 check(w,v,2*c.pay);
 end(w);end(v);
 for(const a of [w,v])D.settlementCareer21(a,null,t.id);
 assert.equal(M.round9(v.teams.c3.cash-t.cash),2*c.pay);
 assert.equal(F.changeDue49(w,t),0);
 assert.equal(M.reserved44(w,t),2);
 const cash=t.cash;
 D.settlementCareer21(w,null,t.id);
 assert.equal(t.cash,cash);
});
