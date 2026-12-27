import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_recruitment:R,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);

test('Een eerste aanstelling laat ruimte voor licentie, betaalweek, lopende biedingen en overige vacatures',()=>{
 const w=structuredClone(sample),t=w.teams.c232;
 t.roster=[];t.cash=5;
 const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const before=structuredClone(w);
 const first=R.building42(w,t,need);
 assert.equal(first.starters,5);
 assert.equal(first.places,7);
 assert.equal(first.weeks,1);
 assert.ok(first.reserve>F.shortTerm42(w,t).total&&first.reserve<t.cash);
 assert.ok(t.cash-first.reserve<4);
 const other=R.building42(w,t,need,1,.5);
 assert.ok(other.reserve>first.reserve);
 assert.ok(other.reserve>=F.shortTerm42(w,t).total+1.5);
 depth.plan.risk=0;
 const prudent=R.building42(w,t,need);
 assert.ok(Math.abs((t.cash-prudent.reserve)*7-(t.cash-F.shortTerm42(w,t).total+F.payCoverage42(w,t)))<1e-8);
 assert.deepEqual(w,before);
 w.day=1;
 const due=R.building42(w,t,need);
 F.licence9(w,t);
 const paid=R.building42(w,t,need);
 assert.ok(Math.abs(t.cash-paid.reserve-(5-due.reserve))<1e-8);
 assert.equal(paid.weeks,2/3);
});

test('Geen salaris of niveau van de laatste ster als vaste norm voor open plaatsen',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const read=()=>R.recruitmentNeed(t,R.depth12(w,t));
 t.roster=t.roster.slice(0,5);
 t.roster[0].injuredUntil=44;
 assert.equal(R.building42(w,t,read()).places,2);
 const extra=t.roster.pop();
 extra.coverSlot=4;t.roster.push(extra);
 assert.equal(R.building42(w,t,read()).starters,1);
 assert.equal(R.building42(w,t,read()).places,3);
 t.roster=t.roster.slice(0,1);
 const need=read();
 need.depth.wageRoom=.5;
 const low=R.building42(w,t,need);
 assert.ok(low.reference<need.q);
 need.depth.wageRoom=10000;
 assert.equal(R.building42(w,t,need).reference,need.q);
 assert.equal(low.starters,4);
 assert.equal(low.places,6);
 assert.equal(D.controls42(w,t),false);
 w.club=t.id;
 assert.equal(D.controls42(w,t),true);
 assert.ok(R.building42(w,t,need).reference===need.q);
});

test('Met vier contracten delen de vijfde speler en de twee wissels de kas en loonruimte',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const team=t.roster.slice();
 t.cash=300;
 const plan=(n,risk=.15,finance=.85)=>{
  t.roster=team.slice(0,n);
  const d=R.depth12(w,t);
  Object.assign(d.plan,{risk,finance,insight:.8});
  d.wageRoom=9;
  return R.building42(w,t,R.recruitmentNeed(t,d));
 };
 const need=plan(4);
 assert.equal(need.places,3);assert.equal(need.starters,1);
 const score=(n,fit,part,pay)=>R.spread42(n,fit,part*n.liquid,pay);
 const cheap=n=>score(n,10,.2,2);
 const star=n=>score(n,16,.91,2);
 const free=n=>score(n,16,0,8.5);
 assert.equal(cheap(need),10);
 assert.ok(cheap(need)>star(need)&&cheap(need)>free(need));
 assert.ok(star(need)>0&&free(need)>0);
 // A different board, an outstanding report or money already secured
 // for the bench can all reverse the preference, with no change of law.
 const bold=plan(4,.98,.05);
 assert.ok(star(bold)>cheap(bold)&&free(bold)>cheap(bold));
 assert.ok(score(need,80,.91,2)>cheap(need));
 const betterFunded={...need,liquid:4*need.liquid,weekly:4*need.weekly};
 assert.equal(R.spread42(betterFunded,16,.91*need.liquid,8.5),16);
 const one=plan(6);
 assert.equal(star(one),16);assert.equal(free(one),16);
 assert.equal(plan(7),null);
 assert.equal(t.cash,300);
});

test('Geen dubbele druk van dezelfde aanschaf, aanbetaling of loon en geen geld uit een bod',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 t.roster=t.roster.slice(0,4);t.cash=500;
 const d=R.depth12(w,t),need=R.recruitmentNeed(t,d);
 d.wageRoom=6;
 const b=R.building42(w,t,need,40,2);
 const pay=F.shortTerm42(w,t);
 const covered=F.payCoverage42(w,t,pay);
 assert.ok(covered>0&&covered<=pay.players+pay.coach);
 assert.equal(b.committed,40+(pay.total-covered)+2*pay.weeks);
 assert.equal(b.places,3);
 assert.equal(b.liquid,t.cash-b.committed-F.dueNow42(w,t));
 assert.ok(b.reserve>b.committed);
 const cash=R.spread42(b,14,b.liquid*.75,0);
 const wages=R.spread42(b,14,0,4.5);
 const both=R.spread42(b,14,b.liquid*.75-b.weeks*4.5,4.5);
 assert.ok(Math.abs(cash-wages)<1e-8&&Math.abs(cash-both)<1e-8);
 assert.equal(R.spread42(b,-1,0,0),-1);
 assert.equal(R.spread42({...b,liquid:0,weekly:0},7,0,0),7);
});
