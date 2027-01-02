import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_deals:D,world_prices:P,world_market:M,core_players:Q}=await engine();

test('12-08 · Een afgewezen openingsbod, een rivaliteit en daarna toch een getekende koop',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,s=w.teams.c34,p=s.roster.at(-1),other=w.teams.c35;
 t.cash=500000;
 const quote=(x=w)=>P.terms28(x,x.teams[s.id],x.teams[s.id].roster.find(a=>a.id===p.id),0,x.teams[t.id]);
 const before=structuredClone(w),value=Q.value(p),salary=40;
 const offer=amount=>M.offer(w,s.id,p.id,amount,4,0,6,salary,{today14:true});
 assert.equal(quote().affinity,0);
 assert.ok(offer(1));M.settleOffers(w);
 assert.equal(w.bidLog[0].state,'Afgewezen');
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 const conflict=quote();
 assert.ok(conflict.affinity<0);
 // A second quote is not a second negotiating incident.
 assert.deepEqual(quote(),conflict);
 assert.equal(P.bond28(w,t,other),0);
 const old=structuredClone(w);old.year+=3;
 assert.ok(P.bond28(old,old.teams[s.id],old.teams[t.id])>conflict.affinity);
 assert.ok(quote(before).ask<conflict.ask);
 D.rival20(w,s.id,t.id,6);
 const rival=quote();
 assert.ok(rival.affinity<conflict.affinity&&rival.ask>conflict.ask);
 assert.equal(Q.value(p),value);
 // Only a signed bid counts. The new contact may improve a bad relationship.
 w.day=4;
 const next=quote(),cash=s.cash;
 assert.ok(offer(next.ask));M.settleOffers(w);M.settleOffers(w);
 assert.equal(w.bidLog[0].state,'Afgerond');
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(s.cash,cash+next.ask);
 assert.ok(P.bond28(w,s,t)>rival.affinity);
 assert.deepEqual(t.trades28[s.id],s.trades28[t.id]);
 assert.equal(t.trades28[s.id].length,2);
 assert.equal(Object.keys(t.trades28).length,1);
 console.log(p.name,value,quote(before).ask,conflict.ask,rival.ask,next.ask);
});

test('Een positieve ervaring geeft geen standaardkorting. Alleen de echte schuldeiser draagt zijn betaalrisico',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,s=w.teams.c34,p=s.roster.at(-1),other=w.teams.c35;
 const price=()=>P.terms28(w,s,p,0,t);
 const accept=()=>P.acceptance28(w,s,p,t,{sellOn:0,flags:{split:true}});
 const base=price(),initial=accept();
 assert.ok(base.floor>0&&initial.min>=base.floor);
 s.trades28={[t.id]:[w.year,.22]};
 const good=price();
 assert.ok(good.affinity>base.affinity);
 assert.deepEqual([good.ask,good.floor,accept().min],[base.ask,base.floor,initial.min]);
 const due={from:s.id,kind:'transfer',amount:100,paid:0};
 w.estates22=[{id:t.id,year:w.year,unpaid11:100,creditors11:[due]}];
 const risk=()=>P.paymentRisk49(w,s,t),full=risk();
 assert.ok(full>0&&price().affinity<good.affinity);
 assert.equal(P.paymentRisk49(w,other,t),0);
 assert.equal(P.paymentRisk49(w,t,s),0);
 due.paid=50;
 assert.equal(risk(),full/2);
 due.paid=100;
 assert.equal(risk(),0);
 assert.deepEqual(price(),good);
 due.paid=0;due.estate22=true;
 assert.equal(risk(),0);
});
