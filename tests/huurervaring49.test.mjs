import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const sample=C.createWorld('c49',23901);

function observed(trigger,minutes,conflict){
 const w=structuredClone(sample),t=w.teams.c49,s=w.teams.c218;
 const p=s.roster.find(a=>a.id==='pwmeeum-8');
 assert.equal(p.name,'Jonas Dahl');
 const before=[t.cash,s.cash];
 const terms={rights:0,goal:75,must28:true,security42:'full',trigger42:trigger};
 assert.ok(L.borrow(w,s.id,p.id,.75,true,terms));
 assert.deepEqual([p.loan.fee,p.loan.option,p.loan.purchase42.deposit],[26,532,532]);
 const booked=()=>[t.cash,s.cash].map((n,i)=>Math.round((n-before[i])*1000));
 assert.deepEqual(booked(),[-558000,26000]);
 // Original players, budgets and proposals. Isolate ten eligible matches
 // and one decision date, without simulating a season or changing ratings.
 D.relations21.ensure(w,t,p);
 w.day=L.optionDay14(w);
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,minutes,900,0,0]],recent:[]};
 L.review27(w);
 const trust=D.relations21.bond(t,p);
 if(conflict)for(const club of [t,s]){
  // Personal wealth is supplied only for the two actual stock purchases.
  const price=D.shareQuote22(w,club,1).ask;
  D.payPrivate21(w,price,'Loopbaan',w.club);
  assert.match(D.tradeOwner21(w,club,1,price),/^Je bezit nu 1%/);
 }
 assert.equal(!!D.linked21(w,t.id,s.id),conflict);
 assert.deepEqual(booked(),[-558000,26000]);
 assert.equal(L.memory27(w,s,t).n,0);
 if(trigger==='europe'){
  assert.deepEqual(L.reviewLoanOptions(w),[]);
  assert.ok(p.loan);
  w.finished=true;w.nextEntries41=[[t.id],[],[]];
  L.resolve42(w,{});L.resolve42(w,{});
 }else{
  const posts=L.reviewLoanOptions(w);
  if(conflict)assert.ok(posts.some(n=>n.msg.includes('belangenconflict')));
  assert.deepEqual(L.reviewLoanOptions(w),[]);
 }
 assert.ok(!p.loan);
 assert.equal(t.roster.includes(p),!conflict);
 assert.equal(s.roster.includes(p),conflict);
 assert.deepEqual(booked(),conflict?[-26000,26000]:[-558000,558000]);
 if(conflict)assert.equal(D.relations21.bond(t,p),trust);
 const history=L.memory27(w,s,t);
 assert.equal(history.n,1);
 assert.deepEqual(p.life20.events.at(-1)[6].slice(0,5),[75,minutes,900,0,conflict?'conflict':'mandatory']);
 return history;
}

for(const trigger of ['date','europe']){
 test('Twee minderheidsbelangen blokkeren de koop, de ervaring met de speelbelofte blijft behouden · '+trigger,()=>{
  for(const minutes of [0,810]){
   const normal=observed(trigger,minutes,false);
   assert.ok(minutes?normal.trust>0:normal.trust<0);
   assert.deepEqual(observed(trigger,minutes,true),normal);
  }
 });
}
