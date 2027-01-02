// Reconstruct the actual first 27 days from a trusted season opening.
// Observe the final quote on both desks, not a scout report taken later.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const [base,y='2']=process.argv.slice(2),year=Number(y);
const hash=x=>createHash('sha256').update(x).digest('hex');
const site=process.env.SSL_SITE||'dist/site';
const data=name=>JSON.parse(gunzipSync(file(base+'/'+name+'.json.gz')));
const {w,source}=deserialize(gunzipSync(file(base+'/opening-'+year+'.v8.gz')));
assert.equal(w.year,year);
assert.equal(w.day,0);
assert(!source.ingreep&&w.exact&&w.perHalf===20);
const model=hash(file(site+'/world/game-worker.js'));
const variant=process.argv[4]==='--vergelijk';
if(variant)assert.notEqual(source.build,model);
else assert.equal(source.build,model);
const pool=roundPool(2,site);
assert.equal(source.round,pool.hash);
const {world_career:C,world_loans:L,world_finance:F,world_deals:D,world_coach_finance:B,core_players:Q}=await engine();
const daily=data(y+'-27');
const roster=t=>t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
const snapshot=t=>roster(t).map(p=>[p.id,p.name,Q.overall(p),p.loan?.owner||null]);
const start=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,snapshot(t)]));
const quotes=new Map(),signed=[];
const lookup=(t,p,s,fee,choice)=>[w.day,t.id,p.id,s,fee,choice||0].join('/');
const grade=L.tenant42;
L.tenant42=function(u,t,p,pact,terms,review){
 const value=grade.apply(this,arguments);
 if(u!==w||!pact.ok||!(value.score>0))return value;
 const key=lookup(t,p,terms.share,terms.fee,terms.option);
 const path=review.pathway;
 const {score,interest,burden,roomAfter,timing,loss,continuity,opportunity,idle,overlap,work}=value;
 const {home,away,needNow,benchQuality49,scarcity,parentGap}=path;
 quotes.set(key,{day:w.day,p:p.id,name:p.name,club:t.id,price:terms.fee,share:terms.share,
  option:terms.option||0,weekly:Q.wage(p),cash:t.cash,cover:review.need?.coverPlan?.immediate||0,
  actual:Q.overall(p),expected:Q.overall(review.report),confidence:review.report.confidence,
  roster:snapshot(t),target:pact.goal,chance:review.goalChance49,home,away,needNow,benchQuality49,
  scarcity,parentGap,standby:pact.standby,avoid:pact.rights,preference:pact.preference,owner:pact.ownerValue,agent:pact.tenantValue,
  score,interest,burden,roomAfter,timing:timing?.penalty??0,loss,continuity,opportunity,idle,overlap,work});
 return value;
};
const give=L.handoff12;
L.handoff12=function(u,s,t,p,loan){
 if(u===w&&loan&&s?.country&&t?.country){
  const before=snapshot(s);
  const a=F.budgetForecast(w,s);
  const cover=D.recoverySale11(w,s);
  const commit={closing:a?.closing,prudent:a?.prudent29,dues:F.dueNow42(w,s),behind:B.arrears45(w,s),cover,
   cash:s.cash,finance:s.board20.finance,risk:s.board20.risk,ambition:s.board20.ambition,now:s.board20.immediate,
   watch:s.watch11?.level,scale:Q.scale11(Q.overall(p))*52*L.remaining42(w,p)};
  for(const x of quotes.values())if(x.day===u.day&&x.club===t.id&&x.p===p.id){
   x.lender=s.id;x.from=before;x.available=s.cash;x.commit=commit;
  }
 }
 return give.apply(this,arguments);
};
const sign=L.sign27;
L.sign27=function(u,s,t,p,pact){
 if(u===w&&s?.country&&t?.country){
  const {fee,option,share}=p.loan;
  const x=quotes.get(lookup(t,p,share,fee,option));
  if(x){
   assert.equal(x.lender,s.id);
   assert.equal(x.target,pact.goal);
   signed.push(x);
  }
 }
 return sign.apply(this,arguments);
};
const checks=[];
try{
 for(const day of [17,19,27]){
  await C.advanceInBatches(w,{until:day-1,stop:false},batch=>pool.batch(batch));
  const baseline=JSON.parse(file(base+'/'+year+'-'+day+'-opslag.json'));
  assert.equal(w.day,day);
  const bytes=JSON.stringify(w);
  if(!variant)assert.equal(Buffer.byteLength(bytes),baseline.bytes);
  const matches=w.fixtures.filter(f=>f.sc).map(f=>[f.id,f.h,f.a,f.sc,f.winner]);
  if(!variant)assert.equal(hash(JSON.stringify(matches)),baseline.gameHash);
  checks.push({day,hash:hash(bytes),games:matches.length});
 }
}finally{await pool.close()}
const end=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,snapshot(t)]));
if(!variant)for(const c of daily.clubs)assert.deepEqual(end[c.id].map(x=>x[0]),c.roster);
const loans=variant?Object.values(w.teams).flatMap(t=>t.roster.filter(p=>p.loan).map(p=>({
 id:p.id,club:t.id,owner:p.loan.owner,start:p.loan.start,fee:p.loan.fee,weekly:Q.wage(p),
 partner:!!w.partners49?.pairs?.[[p.loan.owner,t.id].sort().join('/')]
}))):daily.loans;
const known=loans.filter(x=>w.teams[x.owner]);
const key=x=>[x.club,x.owner,x.id,x.start].join('/');
const matches=new Map(signed.map(x=>[key({club:x.club,owner:x.lender,id:x.p,start:x.day}),x]));
const missed=[];
for(const x of known){
 const y=matches.get(key(x));
 if(!y){missed.push(x.id);continue}
 assert.equal(y.price,x.fee);
 assert.equal(y.weekly,x.weekly);
 y.partner=x.partner;
}
const names=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.name]));
console.log(JSON.stringify({source,model,variant,year,checks,start,end,names,signed,total:known.length,missed,
 moves:w.globe20.transfers.filter(x=>x[0]===year).map(x=>x.slice(0,8))}));
