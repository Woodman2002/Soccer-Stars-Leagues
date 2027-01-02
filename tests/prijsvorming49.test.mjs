import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_market:M,core_players:Q}=await engine();
const sample=C.createWorld('c103',23901);
function case49(id){
 const w=structuredClone(sample),t=w.teams.c103;
 const s=Object.values(w.teams).find(t=>t.roster.some(p=>p.id===id)),p=s.roster.find(p=>p.id===id);
 const price=()=>P.terms28(w,s,p,0,t);
 return {w,t,s,p,price};
}
function submit(id,bid,role=4,wealthy=true){
 const {w,t,s,p,price}=case49(id);
 // A controlled ability to pay is independent of the transfer valuation.
 if(wealthy)t.cash=500000;
 const v=Q.value(p),q=price(),position=P.position(w,s,p);
 const a=D.proposal(w,t,p,s,4,role);
 const old=[w.moves,t.cash,s.cash];
 const placed=M.offer(w,s.id,p.id,bid,4,0,role,a.weekly,{today14:true});
 M.settleOffers(w);M.settleOffers(w);
 const signed=t.roster.includes(p);
 assert.notEqual(s.roster.includes(p),signed);
 if(signed){
  assert.ok(a.willing&&placed);
  assert.equal(w.moves,old[0]+1);
  assert.equal(Math.round((old[1]-t.cash)*1000),(bid+a.fee)*1000);
  assert.equal(Math.round((s.cash-old[2])*1000),bid*1000);
  assert.equal(p.week17,a.weekly);
 }else assert.deepEqual([w.moves,t.cash,s.cash],old);
 const state=w.bidLog?.[0]?.state||w.offers?.[0]?.state||'Geen bod';
 console.log(s.name,p.name,v,position.starter,position.surplus,q.ask,q.replace,bid,state,a.willing,a.fee,a.weekly);
 return {signed,placed,state,v,q,position,a};
}
test('12-05/31 · Hetzelfde miljoenenbod kan binnenkomen, afketsen of een tegenbod uitlokken',()=>{
 const first=submit('p1oopze3-2',90000);
 assert.ok(first.signed&&first.position.surplus&&first.q.ask<90000);
 assert.equal(first.v,50104);
 assert.ok(!submit('p1oopze3-2',90000,4,false).signed);
 const low=submit('p1oopze3-2',20000);
 assert.ok(!low.signed&&low.placed);
 assert.equal(low.state,'Afgewezen');
 const other=submit('povxux5-1',90000);
 assert.ok(other.position.starter&&other.q.ask>90000);
 assert.equal(other.v,48928);
 assert.equal(other.state,'counter');
 assert.ok(!other.signed);
});
test('12-05/31 · Vervanging en contractduur van Rossi, een vrije kandidaat, een niet-passende rol en verkoop onder de waarde',()=>{
 const id='pvcunam-2';
 const {w,s,p,price}=case49(id);
 const scarce=price();
 assert.ok(scarce.replace&&scarce.ask>10000&&Q.value(p)<1100);
 assert.equal(scarce.market.count,0);
 const x=w.free.toSorted((a,b)=>Math.abs(Q.overall(a)-Q.overall(p))-Math.abs(Q.overall(b)-Q.overall(p)))[0];
 s.search28={[x.id]:['free',w.day]};
 const contact=price();
 assert.equal(contact.market.count,1);
 assert.ok(contact.market.supply>0&&contact.ask<scarce.ask);
 console.log(p.name,'met contact',x.name,contact.ask,contact.replace);
 s.search28[x.id][1]=w.day-1;
 assert.deepEqual(price(),scarce);
 p.contract=1;
 assert.ok(!price().replace&&price().ask<scarce.ask);
 console.log(p.name,'laatste jaar',Q.value(p),price().ask);
 assert.ok(!submit(id,10000).a.willing);
 const eager=submit(id,12000,2);
 assert.ok(eager.a.willing&&!eager.signed&&eager.q.replace);
 const sale=submit('pv6r8xa-8',620);
 assert.ok(sale.position.surplus&&sale.v>780&&sale.v<820&&sale.signed);
});
