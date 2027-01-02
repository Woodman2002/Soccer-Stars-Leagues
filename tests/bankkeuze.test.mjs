import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {fondsenBeginstand} from './beginstand.mjs';
const {world_career:C,world_deals:D,world_market:M,world_incoming:I,world_recruitment:R,
 core_players:Q,core_match:Match,core_physics:P,core_ai:A,core_match_stats:S,
 core_random:{random,hash}}=await engine();
const sample=C.createWorld('c34',123),autonomous=C.createWorld(null,123);
const id='p1eg4ofv-0';
function start(last=80,source=sample){
 const w=structuredClone(source),t=w.teams.c34;
 t.roster.splice(6);
 for(const [i,p] of t.roster.entries()){
  const x=i<4?88:i===4?last:64;
  Object.assign(p,{power:x,mass:x,aim:x,stamina:x,fit:100,contract:3,week17:Q.scale11(x)});
 }
 return {w,t};
}
function offer(w,t){
 assert.ok(M.offer(w,'free',id,0,3,0,undefined,undefined,{today14:true}));
 for(let d=0;d<=7;d++){w.day=d;M.settleOffers(w)}
 const p=t.roster.find(a=>a.id===id);
 assert.ok(p&&!w.free.some(a=>a.id===id));
 assert.equal(R.registration43(w,t).players.filter(a=>a.id===id).length,1);
 return p;
}
test('11-16 · Een andere bank, leeftijd, eerdere ervaring, looptijd of kas verandert geen van de vier vaste vaardigheden van de vijf',()=>{
 const {w,t}=start();
 const skills=t=>t.roster.slice(0,5).map(({id,aim,power,stamina,mass})=>[id,aim,power,stamina,mass]);
 for(const change of [t=>t.roster.splice(5),t=>t.roster[4].age=38,t=>t.roster[4].life20.min=19000,
   t=>t.roster[4].contract=1,t=>t.cash=-1]){
  const trial=structuredClone(w),u=trial.teams.c34;change(u);
  assert.deepEqual(skills(u),skills(t));
  assert.equal(Q.quality(u),86.4);
  assert.equal(R.registration43(trial,u).quality,86.4);
 }
});
for(const last of [80,88])test('11-17, 11-20 · Arsenal, vijfde van '+last+'. Aankoop onder het gemiddelde en later een echte verkoop',()=>{
 const {w,t}=start(last),cash=t.cash;
 const candidate=w.free.find(p=>p.id===id),report=R.report9(w,t,candidate);
 assert.equal(Q.overall(candidate),84);
 assert.equal(candidate.aim,91);assert.equal(candidate.power,77);
 assert.equal(Q.overall(report),84);
 const before=Q.quality(t);
 assert.ok(Q.overall(report)<before);
 const need=R.recruitmentNeed(t,R.view14(w,t)),m=R.marginal42(t,report,need);
 assert.equal(m.rank,last===80?4:5);assert.equal(m.gain>0,last===80);
 assert.ok(R.recruitScore(t,report,0,need)>0);
 const quotation=D.negotiate20(w,t,candidate,D.proposal(w,t,candidate,null,3),{today14:true},0);
 const signed=offer(w,t);
 assert.equal(signed.week17,quotation.weekly);
 // A fit fifth player can expect near-full minutes without having
 // a better claim to star status than the four stronger players.
 assert.equal(signed.mood17.role,last===80?5:2);
 assert.equal(t.cash,cash-quotation.fee);
 assert.equal(Q.quality(t),last===80?87.2:88);
 const roster=R.registration43(w,t);
 assert.equal(roster.five.includes(signed),last===80);
 assert.equal(roster.bench[0],last===80?t.roster[4]:signed);
 assert.equal(roster.bench[1],t.roster[5]);
 assert.ok(D.relations21.summary(w,t,signed).score>0);
 // A later window is a separate branch, no invented game statistics.
 w.day=164;
 const buyer=w.teams.c241,fee=100;
 const deal=D.aiDeal(w,buyer,signed,t,fee,0,{},fee,R.report9(w,buyer,signed));
 assert.ok(deal);
 I.submit28(w,buyer,{seller:t,p:signed,fee,deal});
 const quote=M.saleQuote(w,id);
 assert.equal(quote.price,fee);assert.equal(quote.buyer,buyer.id);
 const money=t.cash;
 assert.ok(M.sell(w,id,quote));
 assert.equal(t.cash,money+fee);
 assert.ok(!t.roster.includes(signed)&&buyer.roster.includes(signed));
 assert.equal(Q.quality(t),before);
 assert.equal(R.registration43(w,t).players.length,6);
});
test('Een ongedekte aanbieding helpt ook de beste speler niet aan een contract',()=>{
 const {w,t}=start(80);
 t.cash=-10000;
 assert.equal(M.offer(w,'free',id,0,3,0,undefined,undefined,{today14:true}),false);
 assert.equal(w.offers.length,0);
 assert.equal(R.registration43(w,t).players.length,6);
});
function search(level,source){
 const {w,t}=start(level,source),old=Q.quality(t);
 // The actual list of expired jobs depends on the opening accounts.
 // Limit each original market to players below both team averages.
 // Leave search, shortlist, costs, negotiation and signing to the game.
 w.teams={c0:w.teams.c0,c34:t};w.teams.c0.roster=[];w.globe20.nations={};
 w.free=w.free.filter(p=>Q.overall(p)<=84);
 const candidates=w.free.slice();
 assert.ok(candidates.length>70);
 assert.ok(candidates.some(p=>Q.overall(p)>80));
 R.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
 M.resolve28(w,true);
 const signed=t.roster[6];
 assert.ok(candidates.includes(signed));
 assert.ok(!w.free.includes(signed)&&!w.teams.c0.roster.includes(signed));
 assert.ok(signed.week17>0&&Q.overall(signed)<old);
 const ranking=R.registration43(w,t);
 assert.equal(ranking.available,7);
 assert.ok(Q.overall(signed)>Q.overall(t.roster[5]));
 return {t,signed,ranking,old};
}
test('X-07 · AI zoekt zelf onder het teamgemiddelde, voor een zwakke vijfde en voor een vacature op de bank',()=>{
 // This complete start from 2.48 fixes the available jobs and both buyers.
 // Run both alternatives through the current game without fixing any choice.
 const saved=fondsenBeginstand();
 for(const level of [80,88]){
  const {t,signed,ranking,old}=search(level,saved);
  if(level===80){
   assert.ok(Q.quality(t)>old&&ranking.five.includes(signed));
   assert.ok(signed.mood17.role>=5);
  }else{
   assert.equal(Q.quality(t),old);
   assert.equal(ranking.bench[0],signed);
   assert.ok(signed.mood17.role<5);
  }
 }
});
test('X-07 · In de nieuwe vrije markt kan ook een ploeg met een zwakkere vijfde eerst de bank versterken',()=>{
 for(const level of [80,88]){
  const {t,signed,ranking,old}=search(level,autonomous);
  assert.equal(Q.quality(t),old);
  assert.equal(ranking.bench[0],signed);
  assert.ok(!ranking.five.includes(signed)&&signed.mood17.role<5);
 }
});
test('N-08 · Invalbeurt met aankoop voor de bank, vermoeide ster en oude wissel, in vier identieke schietlijnen',()=>{
 const {w,t}=start(88);
 const signed=offer(w,t);
 const f=w.fixtures.find(f=>f.type==='league'&&f.h===t.id);
 w.day=f.day;
 const match=C.matchFor(w,f);
 assert.equal(match.teams[0].roster[6].id,signed.id);
 const shots=[];
 for(const [x,distance] of [[598,790],[38,310],[38,550],[38,790]])for(const index of [4,5,6]){
  const m=structuredClone(match);
  m.half=2;m.count=20;m.clock.elapsed=Math.round(.92*m.clock.regular);m.turn=0;m.kick=false;
  m.board.forEach((v,i)=>Object.assign(v,{x:75+(i%5)*90,y:i<5?60:420}));
  Object.assign(m.board[4],{x,y:240});Object.assign(m.board[10],{x:distance,y:240});
  m.teams[0].roster[4].fit=22;
  if(index!==4)assert.ok(Match.substitute(m,0,4,index));
  const reach=P.rollDistance(Q.powerLimit(Match.active(m,4)));
  assert.ok(Match.shoot(m,{slot:4,angle:0,power:1}));
  for(let i=0;i<3000&&m.phase==='rolling';i++)Match.tick(m);
  assert.notEqual(m.phase,'rolling');
  shots.push({m,distance,index,reach});
 }
 assert.deepEqual(shots.map(x=>x.m.score[0]),[1,1,1,0,1,1,0,1,1,0,0,1]);
 assert.ok(shots[6].reach<shots[7].reach&&shots[7].reach<shots[8].reach);
 assert.ok(shots[3].m.board[10].x>310);
 for(const x of shots.filter(x=>x.m.score[0]===0&&x.distance>310))assert.equal(x.m.board[10].x,x.distance);
 const m=shots.at(-1).m;
 A.simulate(m);assert.equal(m.phase,'done');
 const minutes=S.minutes21(m,0,6);
 assert.ok(minutes>0&&minutes<10);
 assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
 const usage=C.usage14.summary(w,signed);
 assert.equal(usage.subIn,1);assert.equal(usage.starts,0);assert.equal(usage.minutes,minutes);
 assert.ok(D.relations21.summary(w,t,signed).score>0);
 assert.equal(C.usage14.summary(w,t.roster[5]).minutes,0);
});
