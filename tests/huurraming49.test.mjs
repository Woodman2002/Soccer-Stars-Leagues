import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_recruitment:R,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
function comparison(controls=true){
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c2,p=s.roster.find(a=>a.id==='p1omitp7-4');
 if(!controls){w.club=null;w.unemployed20=true}
 const report=R.report9(w,t,p);
 const check=(r=report,custom=null)=>{const context=L.review42(w,s,t,p,r);return L.offer27(w,s,t,p,1,false,custom,controls?2:0,context)};
 return {w,s,t,p,report,check};
}
test('Dezelfde staf en speelkansen. Alleen een kwetsbaar advies verandert bij onzekerheid rond de basis',()=>{
 const {w,t,s,p,report,check}=comparison();
 const before=JSON.stringify(w);
 const strong={...report,margin49:0};
 const certain=check(strong),regular=check();
 assert.equal(regular.goalChance49,certain.goalChance49);
 assert.equal(regular.chance,certain.chance);
 assert.equal(regular.minutesAway,certain.minutesAway);
 assert.ok(regular.goal>0&&regular.goal<certain.goal);
 assert.ok(regular.lowerShare49<certain.goal/100);
 assert.equal(regular.proposed.goal,regular.goal);
 assert.equal(check({...report,confidence:100}).goal,certain.goal);
 assert.equal(regular.ok,false);
 const custom={rights:1,goal:80};
 const fixed=check(report,custom),other=check(strong,custom);
 for(const k of ['goal','rights','ownerValue','tenantValue','preference','chance','ok','reason'])assert.equal(fixed[k],other[k]);
 assert.equal(fixed.goal,80);
 assert.equal(JSON.stringify(w),before);
 t.roster.splice(4);
 assert.equal(check().goal,check(strong).goal);
 assert.equal(check().minutesAway,L.pathway42(w,s,t,p).minutesAway);
});
test('Een andere beslisser erft hetzelfde dossier en voorstel. Een andere trainer kan anders scouten',()=>{
 for(const a of [comparison(true),comparison(false)]){
  const first=a.check();
  const b=comparison(!!a.w.unemployed20);
  assert.notEqual(!!a.w.unemployed20,!!b.w.unemployed20);
  assert.deepEqual(first.proposed,b.check().proposed);
  assert.deepEqual(a.report,b.report);
  assert.equal(first.goalChance49,b.check().goalChance49);
 }
});
test('Dezelfde voorzichtigheid geldt voor een korte huur en alleen voor inzetbare officiële minuten',()=>{
 const {w,t,p,report,check}=comparison();
 p.contract=1;
 w.fixtures=[28,34,40,130].map((day,i)=>({h:t.id,a:'c3',day,type:i===1?'friendly':'league'}));
 p.suspended20=30;
 const r={...report,contract:1,suspended20:30},lower={...r};
 for(const k of ['power','aim','mass','stamina'])lower[k]=Math.max(1,lower[k]-report.margin49);
 const view=check(r),expected=R.minutes42(w,t,lower,undefined,'now',undefined,L.halfLoanEnd42(w));
 const eligible=expected.official49??expected;
 assert.equal(eligible.available,1);
 assert.ok(Math.abs(view.lowerShare49-eligible.minutes/90)<1e-8);
 w.fixtures.splice(2,1);
 const noTime=check(r);
 assert.equal(noTime.goalChance49,0);assert.equal(noTime.lowerShare49,0);assert.equal(noTime.proposed.goal,0);
});
test('Met de werkelijke marge kan een lager doel haalbaar zijn. Het oude, hogere voorstel mag nog steeds mislukken',()=>{
 const w=C.createWorld(null,23901);
 for(const [owner,id,buyer,old,fee] of [['c83','pnf1hcl-5','c5',51,278],['c87','p1bpjw1u-8','c10',67,93]]){
  const s=w.teams[owner],p=s.roster.find(a=>a.id===id),t=w.teams[buyer],r=L.review42(w,s,t,p);
  const a=L.offer27(w,s,t,p,0,false,null,0,r);
  assert.ok(a.ok&&a.goal<old&&a.goal>0);
  assert.equal(L.loanFee12(w,p,0,false,s,t),fee);
  const high={...a.proposed,goal:old};
  assert.ok(!L.offer27(w,s,t,p,0,false,high,0,r).ok);
  const v=structuredClone(w);v.club=t.id;v.unemployed20=false;
  assert.ok(!L.borrow(v,s.id,id,0,false,high));
  assert.ok(L.borrow(v,s.id,id,0,false,a.proposed));
  const order={seen:new Set([id]),choices:[],pledged:new Set(),held:0,heldPay:0,discussed:new Set([id])};
  D.loanSearch42(w).settle(new Map([[t,order]]));
  assert.ok(t.roster.includes(p));
  assert.deepEqual(p.loan.pact27,v.teams[buyer].roster.find(a=>a.id===id).loan.pact27);
  assert.deepEqual([p.loan.fee,p.loan.pact27.goal],[fee,a.goal]);
 }
});
