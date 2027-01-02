import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_emergency:E,world_training:T,world_deals:D,world_loans:L,core_strategy:S}=await engine();
const sample=C.createWorld('c0',123),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);
function trial(){
 const w=structuredClone(sample),t=w.teams.c0;
 const league=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 const friendly={id:'oefen',day:2,h:league.h,a:league.a,type:'friendly',code:'Oefenduel'};
 function plan(p,f=league,rotate=false){
  const valid=t.roster.filter(x=>E.playable(w,t,x));
  const q=T.health21.plan14(w,t,valid,f,rotate,true),row=q.rows.find(r=>r.p===p);
  return {value:row.base,explain:row.promised,multiplier:1.18-.48*q.importance,
   priority:q.priorities[p.id],five:q.players.slice(0,5).map(x=>x.id)};
 }
 return {w,t,plan,league,friendly,p:t.roster[5],social:S.staff20(t).social/100};
}
for(const kind of ['start','minutes'])test('Eén afweging voor '+(kind==='start'?'een basisplaats':'minuten')+' bij een officieel duel, ook bij rotatie',()=>{
 const {w,t,p,plan,league,social}=trial();
 assert.ok(D.relations21.pact(w,t,p,kind));
 const a=p.mood17.promise20;
 for(const left of [3,1])for(const rotate of [false,true]){
  a.left=left;
  const x=plan(p,league,rotate);
  delete p.mood17.promise20;
  const y=plan(p,league,rotate);
  p.mood17.promise20=a;
  const term=6*(kind==='start'?social:a.goal/90)/left;
  near(x.value-y.value,term*x.multiplier);
  if(kind==='start')assert.ok(x.explain);
  near(x.priority.minutes,kind==='minutes'?a.goal*social/(90*left):0);
 }
});
for(const kind of ['start','minutes'])test('Oefenduel. Geen toeslag voor '+(kind==='start'?'een basisplaats':'minuten')+' in basis, uitleg of wisseladvies',()=>{
 const {w,t,p,plan,friendly}=trial();
 assert.ok(D.relations21.pact(w,t,p,kind));
 const before=plan(p,friendly);
 delete p.mood17.promise20;
 assert.deepEqual(plan(p,friendly),before);
});
test('Na onderbezetting telt het huurdoel voor de competitie. Een oefenduel kan dit tekort niet inlopen',()=>{
 const {w,t,plan,league,friendly}=trial(),s=w.teams.c1,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;const substitutes=t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:95,must28:true,security42:'full'}));
 const a=p.loan.pact27;
 t.roster.push(...substitutes);
 p.usage14={recent:[],rows:[[w.year,t.id,'*',0,0,0,0,0,90,1,0,0,0,1,0,0,1,0,0]]};
 assert.ok(C.usage14.valid(p));
 assert.equal(L.progress27(w,t,p).gap,.95);
 const x=plan(p,league),y=plan(p,friendly);
 a.goal=0;
 assert.ok(x.value>plan(p,league).value);
 assert.deepEqual(plan(p,friendly),y);
});
test('Ook tijdens een oefenduel mag de trainer de speler ontzien die om herstel heeft gevraagd',()=>{
 const {w,t,p,plan,friendly}=trial();
 p.fit=72;
 assert.ok(D.relations21.pact(w,t,p,'recover'));
 const x=plan(p,friendly);
 delete p.mood17.promise20;
 assert.ok(x.value<plan(p,friendly).value);
 assert.equal(x.priority.recovery,true);
});
