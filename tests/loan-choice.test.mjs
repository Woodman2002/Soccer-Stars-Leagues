import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,core_players:Q}=await engine();

test('Concurrerende voorstellen – eigenaar, speler en huurclub kiezen onafhankelijk van de rijvolgorde',()=>{
 const w=C.createWorld('c0',23901),{c1:t,c2:a,c3:b}=w.teams,[p,q]=t.roster;
 const base={p,t,buyer:a,score:1,player:1,ownerScore:1};
 const win=(first,second)=>{
  for(const rows of [[[first],[second]],[[second],[first]]])assert.equal(L.matches42(w,rows)[0],first);
 };
 // Neither a smaller treasury nor fewer players give a club precedence.
 a.cash=0;b.cash=1e6;b.roster=b.roster.slice(0,5);
 win({...base,buyer:b,ownerScore:1.1},base);
 win({...base,player:1.1},{...base,buyer:b,score:5});
 win({...base,buyer:b,player:1.3},{...base,ownerScore:1.1});
 const other={...base,p:q,buyer:b,score:2};
 const picks=L.matches42(w,[[{...base,buyer:b,player:10},other]]);
 assert.deepEqual(picks,[other]);
 // Two releases by one parent must not both use its last reserve.
 assert.equal(L.matches42(w,[[base],[other]]).length,1);
});

test('Huur – kwaliteitsverlies bij terugkeer, betaalbaarheid en een eigen opvolger',()=>{
 const w=C.createWorld('c0',23901),{c1:parent,c2:t,c3:away}=w.teams,p=parent.roster[0];
 const set=(x,v)=>Object.assign(x,{power:v,aim:v,mass:v,stamina:v,fit:100,contract:3,injuredUntil:0,suspended20:0});
 t.roster=t.roster.slice(0,6);for(const q of t.roster)set(q,60);
 Object.assign(t.board20,{patience:.8,immediate:.6,finance:.5});
 const report=set(R.report9(w,t,p),72),terms={fee:0,share:1};
 const review=()=>{
  const context=L.review42(w,parent,t,p,report);
  const pact=L.offer27(w,parent,t,p,1,false,null,0,context);
  return {context,pact,estimate:L.tenant42(w,t,p,pact,terms,context)};
 };
 const before=review(),{context,pact,estimate}=before;
 assert.equal(context.gap,12);
 const legacy=context.gap/(1+12);
 const oldLoss=context.chance*context.b.patience*legacy/(1+legacy);
 assert.ok(oldLoss<1&&estimate.loss>1);
 const score=opts=>L.tenant42(w,t,p,pact,terms,{...context,...opts});
 const smaller=score({gap:6}),double=score({gap:24});
 assert.equal(estimate.loss,2*smaller.loss);
 assert.equal(2*estimate.loss,double.loss);
 assert.ok(smaller.score>estimate.score&&estimate.score>double.score);
 const room=wageRoom=>score({depth:{...context.depth,wageRoom}});
 assert.ok(room(0).loss>room(100).loss);
 const option=(must28,limit)=>L.tenant42(w,t,p,pact,{...terms,agreed17:{weekly:Q.wage(p)},option:400,must28},{...context,limit});
 assert.equal(option(true,500).loss,0);
 assert.ok(option(false,500).loss<option(false,10).loss);
 // The same club now has five returning players. Nothing changes in
 // today's squad. Test actual rights instead of inventing an alternative.
 for(const x of away.roster.slice(0,5)){
  set(x,78);x.loan={owner:t.id,year:w.year,share:1,start:0};
 }
 L.loanChange22(w);
 const after=review();
 assert.equal(after.context.chance,context.chance);
 assert.equal(after.estimate.loss,0);
 assert.ok(after.estimate.score>estimate.score);
});

test('Onderhandeling – een huursom is voor de eigenaar, speeltijd en geloofwaardigheid voor de speler',()=>{
 const w=C.createWorld('c0',23901),{c1:t,c2:buyer}=w.teams,p=t.roster[0];
 const pact=L.offer27(w,t,buyer,p,1,false);
 const prefer=(fee,share42,credibility42)=>L.preference42(w,t,buyer,p,
  {fee,pact:{...pact,goal:80}},{diff:2,share42,credibility42});
 const small=prefer(5,.9,1),high=prefer(100,.9,1);
 assert.ok(high.ownerScore>small.ownerScore);
 assert.equal(high.player,small.player);
 assert.ok(high.player>prefer(100,.4,1).player);
 assert.ok(high.player>prefer(100,.9,.3).player);
 assert.equal(high.ownerScore,prefer(100,.4,1).ownerScore);
});

test('Huurmarkt op dag nul – dezelfde voorstellen en één boeking bij omgekeerde clubvolgorde',()=>{
 const source=C.createWorld('c0',23901),id='pyxwhdq-6';
 const clubs=['c137','c87','c156'];
 // Isolate a single player with two actual interested clubs. Leave
 // budgets, policies, schedules and proposals untouched.
 for(const t of Object.values(source.teams)){
  if(!clubs.includes(t.id)){t.insolvent22=true;continue}
  for(const p of t.roster){
   if(p.id===id)p.available20=source.year;else p.contract=1;
  }
 }
 const run=reverse=>{
  const w=structuredClone(source);
  if(reverse)w.teams=Object.fromEntries(Object.entries(w.teams).reverse());
  const parent=w.teams.c137,p=parent.roster.find(x=>x.id===id);
  const old=L.matches42;
  let candidates=[];
  L.matches42=(world,desks)=>{
   candidates=desks.flat().map(x=>[x.p.id,x.buyer.id,x.fee]).sort();
   return old(world,desks);
  };
  const cash=clubs.map(i=>w.teams[i].cash);
  try{D.rent20(w)}finally{L.matches42=old}
  assert.deepEqual(candidates.map(x=>x[1]),['c156','c87']);
  const clubsWithPlayer=clubs.filter(i=>w.teams[i].roster.includes(p));
  assert.equal(clubsWithPlayer.length,1);
  const buyer=clubsWithPlayer[0];
  assert.notEqual(buyer,parent.id);
  assert.equal(p.loan.owner,parent.id);
  assert.equal(w.teams[buyer].cash,cash[clubs.indexOf(buyer)]-p.loan.fee);
  assert.equal(parent.cash,cash[0]+p.loan.fee);
  return {buyer,candidates,fee:p.loan.fee,share:p.loan.share,pact:p.loan.pact27}
 };
 assert.deepEqual(run(false),run(true));
});
