import {engine} from '../tests/bundle.mjs';
import {observeContinuity} from './continuity-audit.mjs';
import {observeDecisions} from './decision-audit.mjs';
import {observeLineups} from './lineup-audit.mjs';
import {roundPool} from './round-pool.mjs';
import {mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const before=!!process.env.SSL_SITE;
const funds=process.argv.includes('--fondsen');
if(funds)assert(!before);
async function setup(){
 const {world_coach_finance:I,world_career:C,world_facilities:facilities,world_competitions:competitions,world_licence:licence,world_abroad:abroad,world_market:market,
  world_prices:prices,world_recruitment:recruitment,world_loans:loans,core_players:players,world_deals:deals,
  world_finance:finance,world_tactics:tactics,world_jobs:jobs,talent29:youth,world_international:international,
  world_international_duty:duty}=await engine();
 return {I,C,facilities,competitions,licence,abroad,market,prices,recruitment,loans,players,deals,finance,tactics,jobs,youth,international,duty};
}
const a=await setup(),b=await setup();
const dir=mkdtempSync('dist/parallel-'),pool=roundPool(2,process.env.SSL_SITE);
const start=performance.now(),w=a.C.createWorld(null,23901);
console.log({dir,opening:performance.now()-start,navigation:w.club,clubs:Object.keys(w.teams).length});
assert(Object.values(w.teams).every(t=>!a.deals.controls42(w,t.id)));
if(funds){
 // A single, pre-funded receipt in a controlled copy, no change to
 // trade permissions, no new club cash or claims on the active career.
 const t=w.teams.c4,qty=10,price=a.deals.shareQuote22(w,t,qty).ask;
 assert(a.deals.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
 a.deals.tradeOwner21(w,t,qty,price);
 assert(a.I.allot42(w,t,price));console.log('Kas fonds in euro',price*1000);
}
const v=structuredClone(w),watch=observeDecisions(b,v,dir),money=observeContinuity(b,v,dir);
observeLineups(b);
const observed=!before&&(await import('./players44-audit.mjs')).observePlayers44(b,v,dir);
function report(stage,ms){
 watch.close(stage);money.flush();observed?.flush?.();
 const sha=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
 const hash=sha(w);
 console.log(JSON.stringify({stage,year:w.year,day:w.day,ms,hash,bytes:Buffer.byteLength(JSON.stringify(w)),peakKiB:process.resourceUsage().maxRSS,role:!!w.unemployed20}));
 assert.equal(hash,sha(v),stage);
}
try{
 for(const day of funds?[0,1,2,3,10,11,17]:[0,1,2,17]){
  // Isolated dates, without simulating an intervening season.
  if(day===17||day===10)w.day=v.day=day;
  assert.equal(w.day,day);assert.equal(v.day,day);
  const step={until:day,stop:false},t=performance.now();
  a.C.advance(w,step);const ms=performance.now()-t;
  await b.C.advanceInBatches(v,step,pool.batch);report('markt '+day,ms);
 }
 // The third fixture isolates a regulatory defeat. No ranked career is saved.
 for(const ref of [w,v]){
  ref.exact=true;ref.perHalf=20;
  ref.fixtures=[];
  for(const [h,away] of [['c0','c1'],['c2','c3'],['c4','c5']])
   a.competitions.fixture(ref,18,h,away,'league','Nederland/0');
  // In the fund fixture an arriving fifth player can legally replace
  // a missing starter. Mark the entire original squad unavailable in
  // that copy only. No such setup exists in a measured career.
  for(const p of ref.teams.c5.roster.slice(funds?0:4))p.injuredUntil=28;
 }
 const opt={until:18,stop:false},startGames=performance.now();
 a.C.advance(w,opt);
 await b.C.advanceInBatches(v,opt,pool.batch);
 report('twee duels en één uitval',performance.now()-startGames);
 console.log('Duelcontrole',w.fixtures.slice(0,3).map(f=>[f.h,f.a,!!f.forfeit14,!!f.stats]));
 assert.ok(w.fixtures[2].forfeit14&&w.fixtures.slice(0,2).every(f=>f.stats));
 for(const ref of [w,v]){
  ref.day=172;ref.finished=true;ref.fixtures=[];
  for(const c of Object.keys(a.competitions.initialCo)){
   ref.pyramid[c]=[0,1,2,3,4].map(d=>a.competitions.division(ref,c,d));
   ref.winners[c]=ref.pyramid[c][0][0];
  }
 }
 const t=performance.now();assert(a.C.newSeason(w));const ms=performance.now()-t;
 assert(b.C.newSeason(v));report('jaargrens (geïsoleerd)',ms);
 if(funds){
  const years=Object.values(w.teams).filter(t=>t.media44?.status==='signed');
  const declined=Object.values(w.teams).filter(t=>t.media44?.status==='refused');
  const sales=years.map(t=>[t.id,t.name,t.media44.advance,t.media44.pct,a.finance.settlement(w,t).ceded44]);
  assert(years.length&&declined.length);
  console.log('Overdracht',JSON.stringify({sales,declined:declined.length}));
  for(const t of years){
   assert.equal(t.ledger.investor,t.media44.advance);
   assert.equal(t.ledger.balance9.mediaAdvance44,t.media44.advance);
   assert.equal(Math.abs(t.ledger.other),0);
  }
  for(const ref of [w,v]){
   // Exercise only the next accounting boundary, with the same current
   // order and empty fixture input. Not a second played season.
   ref.day=172;ref.finished=true;ref.fixtures=[];
   for(const c of Object.keys(a.competitions.initialCo)){
    ref.pyramid[c]=[0,1,2,3,4].map(d=>a.competitions.division(ref,c,d));
    ref.winners[c]=ref.pyramid[c][0][0];
   }
  }
  const old=a.I.funds44(w).Nederland||0;
  const stamp=performance.now();
  assert(a.C.newSeason(w));assert(b.C.newSeason(v));report('contractafrekening (geïsoleerd)',performance.now()-stamp);
  let proceeds=0;
  for(const [id,name,advance,pct,charge] of sales){
   const t=w.teams[id],b=t.ledger;
   assert.equal(b.media44.proceeds,b.ceded44);
   assert.equal(b.media44.advance,advance);
   assert.equal(Math.round(b.grossRights44*pct*10),Math.round(1000*b.ceded44));
   assert.equal(a.finance.round9(b.rights+b.ceded44),b.grossRights44);
   assert.equal(b.balance9.mediaAdvance44,0);
   assert.equal(Math.abs(b.other),0);
   proceeds+=b.ceded44;
  }
  const total=a.I.funds44(w).Nederland||0;
  assert.equal(a.finance.round9(total-old),a.finance.round9(proceeds));
  console.log(JSON.stringify({n:years.length,declined:declined.length,held:0,proceeds:a.finance.round9(proceeds),old,total}));
 }
}finally{await pool.close()}
