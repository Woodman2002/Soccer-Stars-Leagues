import {oudeBeginstand} from './beginstand.mjs';
// Beide vaste huurkeuzes vergen de eerdere concurrentie en loonruimte.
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
 // With the same future roster a temporary improvement does not
 // damage the borrower. A concrete risk of losing a starter still
 // has its original scale, independent of the renter's quality.
 assert.equal(estimate.loss,0);
 const score=opts=>L.tenant42(w,t,p,pact,terms,{...context,...opts});
 assert.equal(score({gap:24}).loss,0);
 const smaller=score({atRisk:6}),double=score({atRisk:12});
 assert.equal(2*smaller.loss,double.loss);
 assert.ok(smaller.score>double.score&&smaller.score<estimate.score);
 const room=wageRoom=>score({atRisk:12,depth:{...context.depth,wageRoom}});
 assert.ok(room(0).loss>room(100).loss);
 const option=(must28,limit)=>L.tenant42(w,t,p,pact,{...terms,agreed17:{weekly:Q.wage(p)},option:400,must28},{...context,atRisk:12,limit});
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
 assert.equal(after.context.gap,0);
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
 const source=oudeBeginstand(23901),id='pyxwhdq-6';
 const clubs=['c137','c87','c156'];
 // Keep two funded bidders in both permutations. The rival's original
 // reserve is needed to finance its bid under the new opening budgets.
 source.teams.c87.cash=2307.519;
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
test('Gratis 75 naast een eigen 52 – tijdelijke winst, verloren ontwikkeling en een echte andere gegadigde',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster.at(-1);
 const set=(x,v)=>Object.assign(x,{power:v,aim:v,mass:v,stamina:v,fit:100,contract:3,injuredUntil:0,suspended20:0,week17:1});
 t.roster=t.roster.slice(0,6);
 for(const q of t.roster){set(q,52);q.development=[{before:48,after:52,minutes:500}];q.age=20;q.mood17.role=7}
 t.board20.youth=.9;t.board20.patience=.8;
 const review=level=>{
  const report=set(R.report9(w,t,p),level);report.potential=79;
  const context=L.review42(w,s,t,p,report);
  const pact=L.offer27(w,s,t,p,0,false,null,0,context);
  return {...L.tenant42(w,t,p,pact,{fee:0,share:0},context),gap:context.gap};
 };
 const at75=review(75),at53=review(53);
 assert.equal(at75.gap,23);assert.equal(at75.loss,0);
 assert.ok(at75.score>0&&at75.opportunity>0&&at75.continuity===0);
 assert.ok(at53.interest>0&&at53.score<0);
 const alternative=set(w.free[0],81);
 t.search28={[alternative.id]:['free',28]};
 const competing=review(75);
 assert.ok(competing.continuity>0&&competing.score<at75.score);
 for(const q of t.roster){q.development=[{before:52,after:52,minutes:500}];q.age=33;q.mood17.role=0}
 const senior=review(75);
 assert.ok(senior.opportunity<competing.opportunity&&senior.score>competing.score);
});

test('Een mogelijk huurcontract geeft geen extra zoektocht na de clubbeslissing',()=>{
 const w=oudeBeginstand(123),t=w.teams.c32,s=w.teams.c19,id='pnf7wj2-6';
 const p=s.roster.find(q=>q.id===id);
 // The same funded waiting-room team on each desk.
 t.cash=183.254;
 w.day=26;
 const desk=D.loanSearch42(w),depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const seen=new Set([id]),order={seen,held:0,heldPay:0,pledged:new Set(),choices:[]};
 const acceptable=desk.shortlist(t,depth,need,order);
 assert.deepEqual(acceptable.map(x=>x.p.id),[id]);
 for(const context of [{held:t.cash},{seen:new Set()},{pledged:seen}])
  assert.deepEqual(desk.shortlist(t,depth,need,{...order,...context}),[]);
 D.rent20(w,new Map());
 assert.ok(s.roster.includes(p)&&!p.loan);
 D.rent20(w,new Map([[t,{...order,discussed:new Set()}]]));
 assert.ok(s.roster.includes(p)&&!p.loan);
 D.rent20(w,new Map([[t,{...order,discussed:seen}]]));
 assert.ok(t.roster.includes(p)&&p.loan);
});
test('Een kleiner programma biedt minder minuten bij dezelfde beloofde rol',()=>{
 function ask(days){
  const w=C.createWorld('c0',23901),t=w.teams.c32,p=w.free[0];
  t.roster=t.roster.slice(0,4);
  w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
  for(const day of days)w.fixtures.push({day,h:t.id,a:'c33',type:'cup'});
  const q=D.proposal(w,t,p,null,2,7);
  assert.equal(q.games42,days.length);
  assert.equal(q.share42,1);
  return q.weekly
 }
 assert.ok(ask([29])>ask([29,46,74,90,120,125,133,149]));
});
test('Alleen bereikbare werkgevers hebben invloed op de looneis en de reactie',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,p=w.free[0];
 w.day=20;
 w.follow28={[p.id]:{c0:32,c1:19,c2:35,c3:40,c4:20,c5:21,weg:50}};
 w.teams.c2.insolvent22=true;w.teams.c3.watch11={ban:true};w.teams.c4.licence={action:'bankrupt'};
 assert.deepEqual(D.liveInterest42(w,t,p),['c5']);
 assert.deepEqual(D.agent28(w,t,p).interest,['c5']);
});
