import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_prices:P,world_finance:F,world_deals:D,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
function forecast(){
 const w=structuredClone(sample),t=w.teams.c31;
 w.day=164;
 const tiers=w.pyramid[t.country]=[0,1,2,3,4].map(level=>Object.values(w.teams).filter(x=>x.country===t.country&&x.division===level).map(x=>x.id));
 assert.equal(tiers[3][7],t.id);
 const [first,second]=t.roster;
 first.contract=1;second.contract=2;
 t.cash=100;
 // Price one unaffordable year at the projected club turnover.
 second.week17=F.wagePlan10(w,t).next/52*2;
 for(const p of t.roster)delete p.joined17;
 const plan=F.commitment42(w,t);
 assert.ok(plan.outlook.field49?.division===4);
 assert.ok(plan.rows[1].cash<0);
 return {w,t,plan,first,second};
}
test('Na degradatie tellen de getekende lonen en de resterende vrije kas. Een advertentie geeft geen opbrengst',()=>{
 const {w,t,plan}=forecast();
 const old=JSON.stringify([t.cash,t.flows,t.roster.map(p=>[p.contract,p.week17])]);
 const report={};
 D.listForRecovery11(w,t,report);
 assert.equal(report.signed,plan.rows[1].payroll);
 assert.equal(report.funds,Math.max(0,Math.min(t.cash,plan.rows[0].cash-plan.rows[1].instalments)));
 assert.equal(report.shortfall,Math.max(0,-plan.rows[1].cash));
 assert.equal(old,JSON.stringify([t.cash,t.flows,t.roster.map(p=>[p.contract,p.week17])]));
});
test('Een aflopend contract bespaart alleen de laatste weken, een doorlopend contract ook het komende loonjaar',()=>{
 const {w,t,first,second}=forecast();
 const report={};
 D.listForRecovery11(w,t,report);
 const a=report.candidates.find(x=>x.id===first.id);
 const b=report.candidates.find(x=>x.id===second.id);
 assert.equal(a.next,0);
 assert.equal(b.next,Q.wage(second)*52);
 assert.equal(a.remaining,Q.wage(first)*52*(1-D.portion11(w)));
});
test('Een eigenaar en een club zonder tekort krijgen geen ongevraagde advertenties',()=>{
 for(const owner of [true,false]){
  const {w,t}=forecast();
  if(owner){w.owner21={active:t.id};assert.ok(D.controls42(w,t))}
  else t.cash=500000;
  const old=JSON.stringify(t.roster);
  D.listForRecovery11(w,t,{});
  assert.equal(JSON.stringify(t.roster),old);
 }
});
test('Bij een aangekondigde verkoop weegt de ongedekte loonsom mee in de vergoeding voor een vervanger',()=>{
 const {w,t,second:p}=forecast();
 for(const x of t.roster){
  x.power=x.mass=x.aim=x.stamina=x===p?58:32;
  delete x.terms20;delete x.exit20;
 }
 p.available20=w.year;
 // Hold the squad, salary pressure and market report constant to isolate
 // the uncovered amount due under the existing contracts.
 const view=P.position(w,t,p);
 assert.ok(view.listed&&view.starter);
 const estimate=()=>P.terms28(w,t,p,0,null,view);
 const insolvent=estimate();
 const opening=t.cash,oldValue=Q.value(p);
 const balance=F.commitment42(w,t).rows[1].cash;
 assert.ok(balance<0);
 t.cash=opening-balance/2;
 const exposed=estimate();
 t.cash=opening-balance+100;
 const covered=estimate();
 assert.ok(insolvent.ask<exposed.ask&&exposed.ask<covered.ask);
 assert.ok(insolvent.ask>0);
 assert.equal(Q.value(p),oldValue);
 t.cash=opening;
 assert.deepEqual(estimate(),insolvent);
 p.terms20={buyout:1};
 assert.equal(estimate().ask,1);
});
test('Al vervallen lonen vragen direct geld. Een doorverkoopdeel en later bespaard loon betalen die schuld niet',()=>{
 for(const share of [0,20]){
  const w=structuredClone(sample),t=w.teams.c1;
  w.day=164;w.registered42=w.year;
  w.pyramid[t.country]=[0,1,2,3,4].map(level=>Object.values(w.teams).filter(x=>x.country===t.country&&x.division===level).map(x=>x.id));
  t.cash=0;t.playerDue11=245;
  for(const p of t.roster){
   p.contract=2;p.week17=11.5;p.terms20={buyout:100};
   if(share)p.sellOn={holder:t.id,club:'c0',price:0,percent:share};
   delete p.joined17;delete p.available20;delete p.exit20;
  }
  t.flows.playerCost11=F.signedPayroll43(w,t,w.day,D.portion11(w));
  const audit={};
  D.listForRecovery11(w,t,audit);
  const ads=t.roster.filter(p=>p.available20===w.year);
  const net=ads.map(p=>P.askingPrice(w,t,p)-D.resaleShare(p,t.id,P.askingPrice(w,t,p)));
  const total=net.reduce((a,b)=>a+b,0);
  assert.ok(total>=t.playerDue11,'Verwacht netto '+total);
  assert.ok(total-Math.min(...net)<t.playerDue11);
  assert.equal(ads.length,share?4:3);
  assert.equal(t.cash,0);
  assert.equal(t.playerDue11,245);
 }
});
test('Een dunbezette club telt dezelfde toekomstige loonbesparing mee bij haar advertentie en bij het echte bod',()=>{
 const {w,t,second:p}=forecast();
 w.registered42=w.year;
 t.roster=t.roster.slice(0,5);
 for(const q of t.roster){
  q.contract=2;delete q.available20;delete q.exit20;delete q.terms20;
  if(q!==p)q.joined17=w.year;
 }
 Object.assign(t.board20,{ambition:0,patience:.1,risk:0,finance:.3});
 p.week17=50;
 t.flows.playerCost11=F.signedPayroll43(w,t,w.day,D.portion11(w));
 const r={};
 D.listForRecovery11(w,t,r);
 assert.ok(r.shortfall>0);
 assert.equal(p.available20,w.year);
 const buyer=w.teams.c10;
 const fee=P.terms28(w,t,p,0,buyer).ask;
 const slots=new Map([[p.id,{buyer,best:{p,fee,deal:{options20:{}}}}]]);
 assert.equal(D.combinedSale42(w,t,p,slots),true);
 assert.equal(D.releaseRisk42(w,t,p).available,4);
});
test('Bij een volledig ongedekte, aangeboden speler telt dezelfde vervangingsschade één keer',()=>{
 const {w,t,second:p}=forecast();
 for(const x of t.roster){
  x.power=x.mass=x.aim=x.stamina=x===p?58:32;
  delete x.terms20;delete x.exit20;
 }
 p.available20=w.year;
 const view=P.position(w,t,p);
 assert.ok(view.listed&&view.starter);
 const candidate=w.free.toSorted((a,b)=>Math.abs(Q.overall(a)-Q.overall(p))-Math.abs(Q.overall(b)-Q.overall(p)))[0];
 t.search28={[candidate.id]:['free',w.day]};
 const other=view.group.five.concat(view.group.bench).filter(x=>x.id!==p.id);
 // Same salary deficit, prospective free agent, reserve utility, risk
 // appetite and contract. The alternative is cheaper than either loss.
 const price=(level,uncovered)=>{
  const fallback=other.map(x=>({...x,power:level,mass:level,aim:level,stamina:level}));
  const group={five:[p,...fallback.slice(0,4)],bench:fallback.slice(4)};
  return P.terms28(w,t,p,0,null,{...view,group,shortfall49:uncovered});
 };
 const wages=52*Q.wage(p);
 const a=price(32,wages),b=price(20,wages);
 assert.equal(a.market.count,1);
 assert.ok(a.market.best<Q.valueFrom(58)-Q.valueFrom(33));
 assert.deepEqual(a.market,b.market);
 assert.equal(a.ask,b.ask);
 assert.ok(price(32,0).ask<price(20,0).ask);
 delete t.search28;
 assert.ok(price(32,wages).ask<price(20,wages).ask);
});
