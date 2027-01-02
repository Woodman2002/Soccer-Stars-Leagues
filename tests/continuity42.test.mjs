import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_recruitment:R,world_market:M}=await engine();
const sample=C.createWorld('c0',23901);
test('Looptijd houdt rekening met de feitelijke zomer waarin andere contracten eindigen',()=>{
 const w=structuredClone(sample),t=w.teams.c36,p=R.report9(w,t,w.teams.c35.roster[0]);
 Object.assign(t.board20,{growth:0,skill:.9,patience:.4,youth:0,risk:.8,finance:.8});
 p.age=24;
 for(const x of t.roster){x.mood17.role=5;x.contract=3}
 // Two future years finish alongside all existing employees. A new
 // contract starting today with the same duration would finish earlier.
 assert.equal(D.horizons42(w,t,p,true)[0],3);
 assert.equal(D.horizons42(w,t,p,false)[0],2);
 for(const x of t.roster)x.contract=4;
 assert.equal(D.horizons42(w,t,p,true)[0],2);
 p.age=31;
 Object.assign(t.board20,{patience:.9,finance:.1});
 assert.ok(D.horizons42(w,t,p,true)[0]>1);
 Object.assign(t.board20,{patience:.1,finance:.9,risk:0});
 assert.equal(D.horizons42(w,t,p,true)[0],1);
});
test('Een voorzichtige of minder kundige directie kan een ervaren basisspeler vroeg behouden',()=>{
 const w=structuredClone(sample),t=w.teams.c36,p=t.roster.find(a=>a.id==='pppwo02-4');
 assert.ok(p.age>=26&&t.board20.skill+t.board20.finance<=.83);
 assert.equal(p.contract,1);
 const d=D.retention20(w,t,p),offer=D.renewPlan20(w,t,p,d);
 assert.ok(d.starter&&offer);
 const original=D.continuity42(w,t,p,d,offer);
 const costly=D.continuity42(w,t,p,d,{...offer,weekly:offer.weekly*2});
 assert.ok(costly.margin<original.margin);
 const lessCover=D.continuity42(w,t,p,{...d,anticipated:d.anticipated+2},offer);
 assert.ok(lessCover.margin>original.margin);
 // Real calendar of desk visits, isolated from other clubs' offers.
 for(let day=0;day<86&&p.contract===1;day++){w.day=day;D.planWindow20(w)}
 assert.ok(p.contract>1);
 assert.equal(p.mood17.club,t.id);
 assert.ok(p.life20.events.some(e=>e[2]==='Verlenging'&&e[3]===t.id&&e[1]<86));
});
test('Aflopende contracten en getekende vertrekkers veranderen de waarde van de eigen reserve',()=>{
 const w=structuredClone(sample),t=w.teams.c36,p=t.roster[5];
 p.contract=1;
 t.cash=1000000;
 const others=t.roster.filter(x=>x!==p);
 for(const a of others)a.contract=3;
 const steady=D.retention20(w,t,p);
 for(const a of others)a.contract=1;
 const atRisk=D.retention20(w,t,p);
 assert.ok(atRisk.anticipated>steady.anticipated);
 assert.ok(atRisk.cover>steady.cover);
 const x=others[1];
 w.summer42=[{id:x.id,from:t.id,to:'c7',summer42:true,weekly:x.week17,years:2,year:w.year}];
 assert.ok(M.agreement14(w,x));
 assert.ok(D.retention20(w,t,p).anticipated>atRisk.anticipated);
});
test('Een invaller dekt de echte blessureperiode. Een zomeraanwinst mist die duels',()=>{
 const w=structuredClone(sample),t=w.teams.c34;
 const tune=(p,level)=>Object.assign(p,{mass:level,aim:level,power:level,stamina:level,fit:100,contract:3,age:26});
 t.roster.forEach((p,i)=>tune(p,i<5?76:53));
 w.day=30;
 w.fixtures=[32,35,46,74].map(day=>({type:'league',day,h:t.id,a:'c35'}));
 const sub=tune({id:'wissel',profile:'a',confidence:83,potential:70},70);
 function score(person=sub){
  const need=R.recruitmentNeed(t,R.view14(w,t)),m=R.marginal42(t,person,need);
  assert.equal(m.gain,0);
  return [R.recruitScore(t,person,0,need),R.recruitScore(t,person,0,need,false,true),R.relief42(t,person,need,m)]
 }
 const healthy=score();
 assert.equal(healthy[2],0);
 t.roster[0].injuredUntil=44;
 const gap=score();
 assert.ok(gap[2]>0&&gap[0]>healthy[0]);
 assert.ok(Math.abs(gap[0]-gap[1]-gap[2])<1e-8);
 assert.equal(score({...sub,injuredUntil:60})[2],0);
 delete t.roster[0].injuredUntil;
 t.roster[8].injuredUntil=44;
 assert.ok(score()[2]<gap[2]);
});
test('Een geschatte groeimarge kan de keuze beïnvloeden voor iemand die voorlopig reserve is',()=>{
 const w=structuredClone(sample),t=w.teams.c34;
 for(const p of t.roster)p.contract=3;
 const x={...t.roster[4],id:'nieuw',age:19,confidence:75,aim:75,power:75,mass:75,stamina:75,potential:75};
 const need=R.recruitmentNeed(t,R.view14(w,t));
 assert.ok(R.marginal42(t,x,need).rank>=5);
 const prospect={...x,potential:91};
 assert.ok(R.recruitScore(t,prospect,0,need)>R.recruitScore(t,x,0,need));
 assert.equal(R.recruitScore(t,prospect,0,need,true),R.recruitScore(t,x,0,need,true));
});
test('26-18 · op dezelfde winterdag telt een echte gegadigde, de laatste contractmaanden alleen bij een aflopend contract',()=>{
 const w=structuredClone(sample),t=w.teams.c36,p=t.roster.find(a=>a.id==='pppwo02-4');
 // Hold the sporting assessment and the financial offer fixed. Only compare the
 // small time component, independent of next season's yet unplayed fixtures.
 const d=D.retention20(w,t,p),offer={renew:true,weekly:p.week17,years:3,fee:2};
 w.day=164;w.follow28={};
 assert.ok(d.starter&&d.access>0);
 const compare=n=>{p.contract=n;return D.continuity42(w,t,p,d,offer)};
 const ending=compare(1);
 assert.ok(M.preOpen42(w,p));
 const secure=compare(2);
 assert.ok(!M.preOpen42(w,p));
 assert.ok(secure.value<ending.value,'Twee contractjaren hebben nog geen dreiging van een vrij voorcontract');
 w.follow28[p.id]={c38:w.day};
 const competition=compare(2);
 assert.ok(competition.value>secure.value);
 assert.ok(compare(1).value>competition.value);
 delete w.follow28[p.id];
 assert.deepEqual(compare(2),secure);
});
