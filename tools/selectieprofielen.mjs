// Run from the matching site after tools/startmeting.mjs. A probe
// starts afresh for each route. No transfer or goal reaches the input.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {core_players:P,world_finance:F,world_career:C,world_abroad:B,world_market:M,world_deals:D,world_loans:L,
 core_ai:A,world_emergency:E}=await engine();
const [dir,...seeds]=process.argv.slice(2);
const digest=s=>createHash('sha256').update(s).digest('hex');
const build=digest(readFileSync(join(process.env.SSL_SITE||'dist/site','world/game-worker.js')));
const sort=(a,b)=>P.overall(b)-P.overall(a)||a.id.localeCompare(b.id,'en');
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const sum=a=>a.reduce((s,n)=>s+n,0);
const skills=Object.keys(P.attributes);
function person(p){
 const traits=skills.map(k=>P.ability12(p,k));
 return [P.overall(p),p.age,P.wage(p),p.contract,p.profile,mean(traits),Math.max(...traits)-Math.min(...traits)];
}
function team(w,t){
 const players=t.roster.slice().sort(sort);
 const basis=F.openingBasis42(w,t,t.manager);
 const payroll=sum(players.map(p=>P.wage(p)*52));
 const b=t.board20;
 const goal=t.objective45;
 assert.ok(players.every(p=>E.registered(t,p)&&E.playable(w,t,p)&&p.week17>0&&p.contract>=1));
 assert.equal(P.quality(t),mean(players.slice(0,5).map(P.overall)));
 return {name:t.name,tier:t.division+1,base:t.rating,team:players.map(person),q:P.quality(t),cash:t.cash,
  surplus:basis.income-basis.overhead-payroll,goal:[goal.type,goal.target],
  youth:b.youth,immediate:b.immediate,invest:b.investment,risk:b.risk,academy:t.academy};
}
function preview(w){
 const first=w.fixtures.filter(f=>f.type==='league'&&f.stage===0),ids=new Set();
 const ready=first.map(f=>{
  const m=C.matchFor(w,f);
  assert.ok(!m.forfeit14&&m.teams.every(t=>t.roster.length>=5));
  for(const id of [f.h,f.a]){assert.ok(!ids.has(id));ids.add(id)}
  return [f,m];
 });
 assert.equal(ids.size,Object.values(w.teams).filter(t=>t.division<4).length);
 const [f,m]=ready.find(([f])=>[f.h,f.a].includes('c0'));
 const result=A.simulate(m);
 assert.equal(result.phase,'done');
 return {fixtures:first.length,day:f.day,teams:[f.h,f.a],score:result.score,shots:result.count,half:result.perHalf};
}
function psv(fresh){
 const t=fresh.teams.c0;
 const bids=[];
 const top=fresh.free.slice().sort(sort).slice(0,3);
 const initial=P.quality(t),cash=t.cash;
 for(const p of top){
  const q=D.proposal(fresh,t,p,null,3);
  const placed=M.offer(fresh,'free',p.id,0,3,0,undefined,undefined,{today14:true});
  bids.push({id:p.id,name:p.name,age:p.age,level:P.overall(p),origin:p.prior20.club,old:p.prior20.wage,
   exit:p.prior20.exit42,willing:q.willing,reason:q.reason,placed,weekly:q.weekly,fee:q.fee});
 }
 for(let day=0;day<=7;day++){fresh.day=day;M.settleOffers(fresh)}
 for(const bid of bids){
  const bought=t.roster.find(p=>p.id===bid.id);
  bid.paid=bought?.week17;
  assert.equal(!!bought,!fresh.free.some(p=>p.id===bid.id));
 }
 return {initial,after:P.quality(t),cash,paid:cash-t.cash,bids};
}
// Isolated enquiries. No signatures, free-player enquiry or game affects
// these observations. The pre-contract window is sampled on a copy of the
// opening, without inventing half a season of league results or injuries.
function enquiry(w){
 const buyer=w.teams.c0,domestic=Object.values(w.teams).filter(t=>t.id!==buyer.id&&t.country===buyer.country&&t.division===buyer.division);
 let loan=0,loans=0,expiry=0,possible=0,cross=0,allowed=0;
 for(const seller of domestic)for(const p of seller.roster){
  loan++;
  if(L.loanTerms(w,seller.id,p.id,1,false))loans++;
 }
 const others=B.schools42(w);
 for(const seller of others){
  const p=seller.roster.filter(p=>p.contract>0&&!p.young42).sort(sort)[0];
  if(!p)continue;
  cross++;
  const q=B.contract42(w,buyer,seller,p,3),fee=B.quote42(w,seller,p,buyer).ask;
  if(q?.willing&&B.check42(w,buyer,seller,p,{fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years}).deal)allowed++;
 }
 w.day=86;
 for(const seller of domestic)for(const p of seller.roster){
  if(!M.preOpen42(w,p))continue;
  expiry++;
  const q=B.contract42(w,buyer,null,p,3);
  if(q?.willing&&M.preCheck42(w,buyer,seller,p,{weekly:q.weekly,sign:q.fee,role:q.role,years:q.years}).deal)possible++;
 }
 return {loan,loans,expiry,possible,cross,allowed};
}
for(const token of seeds){
 const seed=Number(token),record=JSON.parse(readFileSync(join(dir,seed+'-basis.json')));
 const {w}=JSON.parse(gunzipSync(readFileSync(join(dir,seed+'.json.gz'))));
 assert.equal(record.build,build);
 assert.equal(digest(JSON.stringify(w)),record.sha256);
 assert.ok(w.day===0&&w.year===1&&!w.moves&&w.perHalf===20);
 const managed=C.createWorld('c0',seed);
 const clubs=Object.values(w.teams).map(t=>{
  const same=managed.teams[t.id];
  assert.equal(same.cash,t.cash);
  assert.deepEqual(t.roster.map(person),same.roster.map(person));
  return team(w,t);
 });
 assert.deepEqual(managed.free.map(p=>p.id),w.free.map(p=>p.id));
 const free=w.free.slice().sort(sort).map(p=>[p.id,p.name,P.overall(p),p.age,p.prior20.club,p.prior20.exit42,p.prior20.wage]);
 const employers=B.schools42(w);
 const outside=employers.flatMap(t=>t.roster).filter(p=>p.contract>0&&!p.young42).map(P.overall);
 const loans=Object.values(w.teams).flatMap(t=>t.roster).filter(p=>p.loan).length;
 const pre=w.summer42?.length||0;
 console.log(JSON.stringify({build,seed,sha:record.sha256,clubs,free,loans,pre,outside,
  route:enquiry(structuredClone(managed)),probe:psv(managed),first:preview(w)}));
}
