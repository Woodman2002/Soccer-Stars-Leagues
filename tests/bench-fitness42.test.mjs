import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {core_players:Q,world_career:C,world_recruitment:R,world_market:M}=await engine();
const sample=C.createWorld('c0',23901);
const level=(p,r)=>Object.assign(p,{power:r,aim:r,mass:r,stamina:r,fit:100,contract:3,age:26,
 profile:'Anker',potential:r,confidence:85,week17:Q.scale11(r)});
function bench(size){
 const w=structuredClone(sample),t=w.teams.c34;
 // Isolate head count from form, uneven wages and a change of fifth player.
 t.roster=t.roster.slice(0,size).map(p=>level(p,78));
 w.day=12;
 w.fixtures=[14,16,19,21,24,31,34,36,39,48,50].map(day=>({type:'league',day,h:t.id,a:'c35'}));
 const need=()=>{
  const n=R.recruitmentNeed(t,R.view14(w,t));
  n.build=R.building42(w,t,n);
  return n;
 };
 return {w,t,need};
}

test('Een invaller onder het niveau van de vijfde kan een onbezette bankplaats dekken',()=>{
 const values=[];
 for(const size of [0,4,5,6,9]){
  const {t,need}=bench(size),n=need(),sub=level({id:'vrij'},53);
  const change=R.marginal42(t,sub,n);
  assert.equal(change.gain,0);
  assert.equal(change.vacancy,size<5);
  const score=R.recruitScore(t,sub,0,n);
  assert.ok(Number.isFinite(score));
  if(size<7)assert.ok(score>0);
  else assert.ok(score<0);
  if(size>=5)values.push(score);
  assert.equal(R.recruitScore(t,sub,t.cash+1,n),-Infinity);
  assert.equal(t.roster.length,size);
 }
 assert.ok(values[0]>values[1]&&values[1]>values[2]);
});

test('Ook bij meerdere gaten telt één speler één keer en wint de sterkere tegen dezelfde kosten',()=>{
 for(const size of [1,3,5,6]){
  const {w,t,need}=bench(size),n=need();
  const deal={willing:true,years:2,weekly:1,fee:1,role:size<5?5:2};
  const assess=r=>{
   const p={...level({id:'vrij'+r},r),week17:deal.weekly};
   const sport=R.recruitScore(t,p,0,n),loan=R.recruitScore(t,p,0,n,true);
   const grade=R.strategy42(w,t,p,n,sport,{deal,fee:0});
   const {shifts}=R.marginal42(t,p,n);
   assert.equal(shifts.now,1);
   assert.ok(shifts.later>=0&&shifts.later<=1);
   assert.ok(Number.isFinite(grade.score));
   return {sport,loan,grade};
  };
  const a=assess(53),b=assess(65);
  assert.equal(a.grade.cost,b.grade.cost);
  assert.ok(b.sport>a.sport&&b.loan>a.loan&&b.grade.score>a.grade.score);
 }
});

test('Een geblesseerde of geschorste huurling kan alleen de resterende duels opvangen',()=>{
 const {t,need}=bench(6),n=need(),p=level({id:'tijdelijk'},60);
 const score=q=>R.recruitScore(t,q,0,n,true);
 const full=score(p),partial=score({...p,injuredUntil:24}),none=score({...p,injuredUntil:40});
 const dates=n.depth.near42;
 assert.equal(R.marginal42(t,{...p,injuredUntil:24},n).shifts.now,dates.filter(d=>d>=24).length/dates.length);
 assert.ok(full>partial&&partial>none);
 assert.equal(score({...p,suspended20:24}),partial);
 assert.equal(score({...p,injuredUntil:24,suspended20:40}),none);
 assert.equal(score({...p,injuredUntil:14}),full);
});

test('De duur van de offerte bepaalt of een invaller de komende zomer kan helpen',()=>{
 const {w,t,need}=bench(8),p=level({id:'opvolger'},65);
 // Isolate summer turnover. Short recovery gaps can now create an immediate need even with eight.
 w.fixtures.forEach((f,i)=>f.day=18+7*i);
 const stable=need();
 for(const x of t.roster.slice(-5))x.contract=1;
 const n=need(),sport=R.recruitScore(t,p,0,n),current=R.recruitScore(t,p,0,n,true);
 assert.ok(sport>current&&sport>R.recruitScore(t,p,0,stable));
 assert.ok(n.coverPlan.future>0&&n.coverPlan.immediate===0);
 const offer=years=>R.strategy42(w,t,p,n,sport,{deal:{willing:true,years,weekly:Q.wage(p),fee:1,role:2},fee:0});
 const short=offer(1),long=offer(2);
 assert.ok(Number.isFinite(short.score)&&Number.isFinite(long.score));
 assert.ok(Math.abs(short.sport-current)<1e-8);
 assert.equal(long.sport,sport);
 assert.ok(long.cost>short.cost&&long.score>short.score);
});

test('Dezelfde scout en vrije speler kunnen van beoordeling naar een echt reservebod gaan',()=>{
 function desk(size,insolvent=false){
  const {w,t,need}=bench(size);
  // Only one candidate can be discovered. Leave the real agent, asking
  // pay, contract review and signing decision in charge of the result.
  // Hugo Dubois uit de bewaarde opening V, 23901. De vrije markt
  // verandert mee met de middelen bij zijn vorige werkgever.
  w.free=[{id:'pi3s82l-0',name:'Hugo Dubois',nat:'FRA',age:24,fit:100,contract:0,starts:0,
   power:48,aim:66,mass:62,stamina:58,profile:'Regisseur',potential:61,free20:0,
   prior20:{club:'c191',wage:1.6,year:0,played42:63.5,openingRole42:.8432294386487574,oldYears42:2,exit42:'replacement'},
   birth:{key:428,year:2002},exposure42:1130}];
  const p=w.free.find(x=>x.id==='pi3s82l-0');
  assert.ok(p);
  assert.equal(Q.overall(p),59);
  w.teams={c0:w.teams.c0,c34:t};w.teams.c0.roster=[];w.globe20.nations={};
  if(insolvent)t.cash=-1;
  const report=R.report9(w,t,p),n=need();
  assert.ok(Q.overall(report)<n.q);
  assert.equal(R.marginal42(t,report,n).gain,0);
  const cash=t.cash;
  R.recruitBetweenSeasons(w,()=>0,true);
  const row=w.tenders28?.find(x=>x.buyer===t.id&&x.id===p.id);
  if(row){
   assert.ok(M.tender28(w,row));
   assert.ok(row.deal.weekly>0&&row.deal.role<5);
   assert.equal(t.cash,cash);
  }
  return !!row||t.roster.includes(p);
 }
 assert.equal(desk(6),true);
 assert.equal(desk(9),false);
 assert.equal(desk(6,true),false);
});
