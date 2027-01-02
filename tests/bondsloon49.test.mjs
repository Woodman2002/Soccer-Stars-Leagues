import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:T}=await engine();

test('H-050 · Roeselare met een oude toezegging, de huidige dienst en de ruimte voor een nieuw seizoen',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c237;
 assert.equal(t.country,'België');
 assert.equal(t.division,4);
 w.day=1;
 for(const club of Object.values(w.teams))F.licence9(w,club);
 w.day=17;T.registration22(w);w.registered42=w.year;
 assert.equal(t.site37.desk42.payLimit,0);
 const current=F.wagePlan10(w,t),active=F.settlement(w,t);
 assert.ok(active.relief42>0&&active.wageAid42===0);
 const old=structuredClone(w),q=old.teams[t.id];
 const amount=n=>Math.round(n*1000);
 // A saved contract predating school field use. Retain the old amount
 // exclusively on this copy until the current year's settlement.
 delete q.site37.field44;
 q.site37.desk42.payLimit=18.006;
 const baseline=structuredClone(old),b=baseline.teams[t.id];
 b.site37.desk42.payLimit=0;
 const plan=F.wagePlan10(old,q),other=F.wagePlan10(baseline,b);
 const earn=amount(F.playerCost11(old,q).payroll);
 const expected=Math.min(18006,Math.floor(earn*(7-q.site37.desk42.dates)/14));
 assert.ok(expected>0&&expected<18006);
 assert.equal(amount(F.settlement(old,q).wageAid42),expected);
 assert.equal(F.settlement(baseline,b).wageAid42,0);
 assert.equal(amount(plan.capacity),amount(other.capacity));
 assert.equal(18006,amount(F.payrollShare42(old,q,1,1e6)));
 const payments=[];
 for(let week=6;week<=52;week++){
  const d=D.payDay11(old,week);
  old.day=baseline.day=d;
  F.month11(old,week/52);F.month11(baseline,week/52);
  const x=amount(q.flows.wageCovered42||0);
  assert.equal(x,amount(q.flows.fixed11)-amount(b.flows.fixed11));
  assert.equal(q.flows.playerCost11,b.flows.playerCost11);
  const cash=q.cash;
  F.month11(old,week/52);
  assert.equal(q.cash,cash);
  if(week===6||week===26||week===52)payments.push([d,x]);
 }
 assert.equal(payments.at(-1)[1],expected);
 assert.equal(amount(q.cash)-amount(b.cash),expected);
 assert.equal(F.settlement(old,q,null,1,true).wageAid42,0);
 assert.equal(F.settlement(old,{...q,pending22:true}).wageAid42,0);
 console.log('Roeselare',JSON.stringify({earn,expected,payments,ruimte:amount(plan.capacity),huidig:amount(current.capacity),
  huidige_dienst:amount(active.relief42),huidige_veldvergoeding:amount(active.fieldNet44),huidig_loon:amount(current.weekly*52)}));
});
