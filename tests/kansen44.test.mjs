import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_finance:F,world_deals:D,world_recruitment:R,core_ai:A,core_players:P}=await engine();
const sample=C.createWorld(null,23901);
test('Bestaande archiefgegevens en publieksreputatie leveren geen extra schot, tijd of precisie op',()=>{
 const run=(type)=>{
  const w=structuredClone(sample),t=w.teams.c0;
  w.day=6;w.perHalf=20;
  const f=K.fixture(w,6,'c0','c1','friendly','Voorbereiding');
  const raw=F.marketIncome(w,t);
  if(type==='register'){
   const v=w.prestige36.initial[t.id];
   assert.ok(v);
   for(const k in v)if(typeof v[k]==='number')v[k]+=10;
   assert.ok(w.globe20.clubs);
   const r=w.globe20.clubs[t.id]??={};
   Object.assign(r,{w:100,d:0,l:0});
  }
  if(type==='publiek')t.prestige-=20;
  const rights=F.marketIncome(w,t);
  if(type==='publiek')assert.ok(rights<raw);else assert.equal(rights,raw);
  const a=R.registration43(w,t),m=C.matchFor(w,f);
  const result=A.simulate(m);
  const info={rights,pay:F.playerCost11(w,t).payroll,score:m.score,clock:m.clock.regular};
  console.log(type,info);
  return {a,score:m.score,stats:m.stats,teams:m.on,events:m.events,shots:m.shots,clock:m.clock,board:m.board,seed:m.seed};
 };
 const standard=run('actueel');
 assert.deepEqual(run('register'),standard);
 assert.deepEqual(run('publiek'),standard);
});
test('MVV en PSV bij dezelfde toelatingspoort op elk niveau. Personeel reist mee, rechten veranderen',()=>{
 for(const team of ['MVV','PSV']){
  const initial=Object.values(sample.teams).find(t=>t.name.includes(team));
  assert.ok(initial);
  const stats=[];
  for(const d of [4,3,2,1,0]){
   const w=structuredClone(sample),t=w.teams[initial.id],old=t.division;
   const g=K.division(w,t.country,d),other=w.teams[g[0]];
   if(d!==old){other.division=old;t.division=d}
   K.setupSeason(w);
   w.day=17;
   const contract=t.roster.map(p=>[p.id,p.week17,p.contract,P.overall(p)]),cash=t.cash;
   const no=structuredClone(w),q=no.teams[t.id];
   for(const p of q.roster.slice(4))p.injuredUntil=w.day+1;
   K.registration22(no);
   assert.ok(q.pending22);
   assert.ok(no.fixtures.every(f=>f.h!==t.id&&f.a!==t.id));
   K.registration22(w);
   assert.ok(!t.pending22);
   assert.deepEqual(t.roster.map(p=>[p.id,p.week17,p.contract,P.overall(p)]),contract);
   assert.equal(cash,t.cash);
   const x=F.settlement(w,t),p=F.playerCost11(w,t).payroll,b=F.wagePlan10(w,t);
   const games=w.fixtures.filter(f=>['league','wait'].includes(f.type)&&[f.h,f.a].includes(t.id));
   assert.ok(games.length);
   stats.push({club:t.name,division:d,count:t.roster.length,cash,league:games.length,rights:x.rights,
     pay:p,maintenance:x.maintenance,coach:b.coach,operating:x.operating,aid:x.wageAid42,
     suspendedRights:F.settlement(no,q).rights,credit:F.credit9(w,t)});
  }
  console.log(JSON.stringify(stats));
  assert.equal(new Set(stats.map(x=>x.pay)).size,1);
  assert.ok(stats[0].rights<stats.at(-1).rights);
 }
});
