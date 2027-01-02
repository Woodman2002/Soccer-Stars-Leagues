import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_incoming:I,world_licence:V,world_prices:P}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const euro=n=>Math.round((n||0)*1000);
const reload=async w=>{
 assert.ok(S.validWorld(w));
 const raw=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(raw)).w;
 assert.ok(S.validWorld(copy));
 return copy;
};
const w=C.createWorld('c4',23901),{c4:s,c8:b,c271:old}=w.teams,p=s.roster.find(a=>a.id==='pj2o5op-8');
p.terms20={...p.terms20,buyout:370,releasePrice28:370};
p.sellOn={holder:s.id,club:old.id,price:296,percent:10};
const deal=D.aiDeal(w,b,p,s,103,0,{split:true,extra:11},205);
assert.equal(b.division,1);
assert.ok(deal?.willing);
I.submit28(w,b,{seller:s,p,fee:205,deal,sellOn:10});
assert.ok(I.counterInterest(w,301,0));
const initial=[s,b,old].map(t=>euro(t.cash));
const fee=w.incoming.deal17.fee;
assert.ok(I.acceptInterest(w));
assert.deepEqual([s,b,old].map((t,i)=>euro(t.cash)-initial[i]),[150500,-151000-euro(fee),500]);
assert.deepEqual(w.globe20.bills.filter(x=>x.name===p.name).map(x=>[x.amount,!!x.conditional]),[[150,false],[11,true]]);
async function fail(id,receivables=[]){
 const copy=structuredClone(w),club=copy.teams[id];
 copy.globe20.bills.push(...receivables);
 // De bond doorloopt de gewone hersteltermijn, met een gekozen ongedekt tekort.
 club.cash=-1e7;
 for(const d of [56,63,69,70]){
  copy.day=d;V.distress22(copy);
  if(d<70)assert.deepEqual(club.deadline22,{day:70,year:1});
 }
 assert.ok(club.insolvent22);
 return reload(copy);
}
test('26-07 · Bij faillissement van de koper telt het eerdere winstaandeel niet opnieuw mee en blijft alleen de vaste schuld over',async()=>{
 const x=await fail(b.id),estate=x.estates22.find(e=>e.id===b.id);
 const owed=estate.creditors11.filter(e=>e.kind==='transfer');
 assert.deepEqual(owed.map(a=>[a.from,a.amount,a.paid]),[[s.id,150,0]]);
 assert.equal(x.globe20.bills.filter(a=>a.name===p.name).length,0);
 assert.equal(euro(x.teams[old.id].flows.sales),500);
 assert.ok(x.free.some(q=>q.id===p.id&&!q.sellOn));
 const before=x.teams[s.id].flows.term20;
 x.year++;x.day=1;D.day20(x);D.day20(x);
 assert.equal(x.teams[s.id].flows.term20,before);
 assert.equal(euro(x.teams[old.id].flows.sales),500);
});
test('De echte schuldeiser ziet het betaalrisico dalen na elke aflossing door de curator',async()=>{
 // Two controlled receivables pass to the estate when this buyer fails.
 // The transfer debt itself comes from the signed contract above.
 const x=await fail(b.id,[71,72].map(day=>({year:1,day,to:'c1',from:b.id,amount:75})));
 const index=x.estates22.findIndex(e=>e.id===b.id)+1,e=x.estates22[index-1];
 const payer=x.teams.c1,seller=x.teams[s.id],buyer=x.teams[b.id];
 const claim=e.creditors11.find(c=>c.kind==='transfer'&&c.from===seller.id);
 assert.deepEqual([claim.amount,claim.paid],[150,0]);
 assert.equal(x.globe20.bills.filter(q=>q.estate22===index).length,2);
 const risk=()=>P.paymentRisk49(x,seller,buyer),bond=()=>P.bond28(x,seller,buyer);
 const full=risk(),low=bond();
 assert.ok(full>0);
 assert.equal(P.paymentRisk49(x,payer,buyer),0);
 assert.equal(P.paymentRisk49(x,buyer,seller),0);
 // Cover only prior-ranking debts using the normal distribution order.
 V.collectEstate11(x,index,e.unpaid11-claim.amount);
 assert.deepEqual([claim.paid,risk(),bond()],[0,full,low]);
 const funds=euro(payer.cash),cash=euro(seller.cash),trades=structuredClone(seller.trades28);
 let previous=low;
 for(const day of [71,72]){
  x.day=day;
  D.day20(x);D.day20(x);
  const amount=75*(day-70);
  assert.deepEqual([claim.paid,e.unpaid11],[amount,150-amount]);
  assert.equal(euro(payer.cash),funds-euro(amount));
  assert.equal(euro(seller.cash),cash+euro(amount));
  assert.ok(bond()>previous);
  assert.deepEqual(seller.trades28,trades);
  if(day===71)assert.ok(risk()>0&&risk()<full);
  else assert.equal(risk(),0);
  previous=bond();
 }
 const restored=await reload(x);
 assert.equal(P.bond28(restored,restored.teams[s.id],restored.teams[b.id]),previous);
 assert.equal(P.paymentRisk49(restored,restored.teams[s.id],restored.teams[b.id]),0);
});
test('26-07 · Na faillissement van de verkoper int zijn boedel de termijn en alleen bij promotie ook het extra bedrag',async()=>{
 const sample=await fail(s.id);
 for(const promotion of [true,false]){
  const x=structuredClone(sample),buyer=x.teams[b.id],estate=x.estates22.find(e=>e.id===s.id);
  const claims=x.globe20.bills.filter(a=>a.name===p.name);
  assert.equal(claims.length,2);
  assert.ok(claims.every(a=>a.from==='estate22'&&x.estates22[a.estate22-1]===estate));
  assert.equal(euro(x.teams[old.id].flows.sales),500);
  assert.ok(buyer.roster.some(q=>q.id===p.id&&!q.sellOn));
  const before=buyer.flows.term20,received=estate.received;
  x.year++;buyer.division=promotion?0:1;x.day=0;
  D.day20(x);assert.equal(estate.received,received);
  const amount=150+(promotion?11:0);
  x.day=1;D.day20(x);D.day20(x);
  assert.equal(buyer.flows.term20,before-amount);
  assert.equal(estate.received,received+amount);
  assert.equal(x.globe20.bills.filter(a=>a.name===p.name).length,0);
  assert.equal(euro(x.teams[old.id].flows.sales),500);
 }
});
