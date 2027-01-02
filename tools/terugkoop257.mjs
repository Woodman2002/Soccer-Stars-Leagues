// Alleen gekopieerde ochtenden rond de aankopen, geen seizoen draaien.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {engine} from '../tests/bundle.mjs';

const [root,v,now='dist/site']=process.argv.slice(2);
const profiles={
 '121':['p5jpuke-4','c139','c107',19,21,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510'],
 '257':['p10g32fe-4','c46','c106',22,24,'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f']
};
const first=process.argv[5]==='eerste';
if(first){
 assert.equal(v,'121');
 profiles[v].splice(2,3,'c76',0,1);
}
const [id,club,seller,start,target,hash]=profiles[v];
const folder=join(root,'controle'+v,'dist'),src=join(folder,'sim-23901-20');
const digest=b=>createHash('sha256').update(b).digest('hex');
const build=site=>digest(file(join(site,'world/game-worker.js')));
const input=file(join(src,'before-7-'+start+'.v8.gz'));
const data=deserialize(gunzipSync(input));
assert.deepEqual([data.w.seed,data.w.year,data.w.day,data.build],[23901,7,start,hash]);
const worker=join(folder,'site');
assert.equal(build(worker),hash);
const result={v,id,club,seller,start,target,old:hash,modern:build(now),snapshot:digest(input),stages:[]};
let stage;
globalThis.recordTrade49=(buyer,p,event,values)=>{
 if(stage&&buyer.id===club&&p.id===id)stage.events.push({event,...values});
};
const watch=source=>{
 const key='const reconsider=p.prior20?.club===buyer.id&&p.prior20.year===w.year?Math.max(0,3-forecast.pressure):0;';
 assert.equal(source.split(key).length,2);
 if(first){
  const marker='return {score:sport-penalty,sport,penalty,';
  assert.equal(source.split(marker).length,2);
  const covered=source.includes('const idle=fee*(1-use)*(1-reserve)*retention;');
  source=source.replace(marker,"globalThis.recordTrade49(t,p,'use',{day:w.day,use,fee,share:expected.share,pressure,coverage:need.coverPlan,"+
    (covered?"idle,service,overlap,reserve,route,caution,uncovered,flexibility,":"")+"});"+marker);
 }
 return source.replace(key,key+`globalThis.recordTrade49(buyer,p,'price',{day:w.day,report,fit0,pressure:forecast.pressure,
   reconsider,relationship,urgency,mistake,ask,limit,fee,release,priority,
   need:need.q,role:need.attr,policy:{insight:policy.insight,finance:policy.finance,ambition:policy.ambition,risk:policy.risk}});`);
};
async function load(site){
 process.env.SSL_SITE=resolve(site);
 const {world_recruitment:R,world_career:C,world_market:M,world_deals:D,world_prices:P,core_players:Q}=await engine(undefined,undefined,watch);
 for(const [lib,key,fn] of [
  [D,'aiDeal',([w,t,p,s,now,relief,flags,fee,report,review],deal)=>[t,p,{day:w.day,fee,now,
   review:review?.rejection,reason:review?.reason,accepted:!!deal,weekly:deal?.weekly,role:deal?.role,years:deal?.years}]],
  [R,'strategy42',([w,t,p,position,fit,offer],g)=>[t,p,{day:w.day,fit,fee:offer.fee,
    result:Object.fromEntries(Object.entries(g).filter(([,x])=>typeof x==='number'))}]],
  [M,'hold28',([w,t,b],held)=>[t,b.p,{day:w.day,fee:b.fee,fit:b.fit,held:!!held}]],
  [D,'sign17',([p,t,w,d])=>[t,p,{day:w.day,weekly:d.weekly,signing:d.fee}]]
 ]){
  const inner=lib[key];
  assert.equal(typeof inner,'function',key);
  lib[key]=function(...args){
   const output=inner.apply(this,args);
   if(stage&&args[1]?.id===club){
    const [buyer,p,values]=fn(args,output);
    if(p)globalThis.recordTrade49(buyer,p,key,values);
   }
   return output;
  };
 }
 return {R,C,M,D,P,Q};
}
// Observe the quoted day in an existing snapshot, without launching a search.
async function quote(){
 const {world_recruitment:R,world_prices:P,world_deals:D,core_players:Q}=await engine(undefined,undefined,s=>{
  const line='const value=Math.max(contribution,cover)+relief-cost;';
  assert.equal(s.split(line).length,2);
  return s.replace(line,line+'if(globalThis.term49)globalThis.term49({gain:x.gain,bench:x.bench,rank:x.rank,improvement,depth,succession,training,uncertainty,style,age,cover,contribution,relief,cost,value})');
 });
 const checks=[];
 for(const day of [0,17,19,22]){
  const snap=deserialize(gunzipSync(file(join(src,'before-7-'+day+'.v8.gz'))));
  assert.deepEqual([snap.build,snap.w.year,snap.w.day],[hash,7,day]);
  const w=snap.w,t=w.teams[club],owner=Object.values(w.teams).find(t=>t.roster.some(p=>p.id===id));
  if(!owner||owner===t)continue;
  const p=owner.roster.find(a=>a.id===id);
  const x={day,owner:owner.name,player:[p.name,Q.overall(p),p.week17,p.contract,p.terms20?.buyout],
    cash:t.cash,roster:t.roster.map(z=>[z.name,Q.overall(z)]),probes:[]};
  R.withViews14(w,()=>{
   const d=R.bidDepth44(w,t,R.view14(w,t)),need=R.recruitmentNeed(t,d),report=R.report9(w,t,p);
   x.cut=need.q;x.pressure=d.pressure;x.known=R.known42(w,t,p,owner);x.cross=P.recent28(w,owner,p);
   x.estimate=Q.overall(report);x.potential=report.potential;x.margin=report.margin49;
   for(const margin of [0,report.margin49]){
    const r={...report};
    for(const key of ['power','aim','mass','stamina'])r[key]-=margin;
    const probe={margin,level:Q.overall(r)};
    globalThis.term49=e=>Object.assign(probe,e);
    probe.fit=R.recruitScore(t,r,0,need);
    globalThis.term49=null;
    probe.limit=P.ceiling28(w,t,r,d,need);
    x.probes.push(probe);
   }
  });
  checks.push(x);
 }
 return checks;
}
if(process.argv[5]==='prijs'){
 process.env.SSL_SITE=resolve(now);
 console.log(JSON.stringify(await quote()));
 process.exit(0);
}
const old=await load(worker),modern=await load(now);
const w=data.w;
old.C.advance(w,{until:target-1,stop:false});
assert.equal(w.day,target);
console.error(v,'boddag bereikt');
const candidate=(x)=>Object.values(x.teams).find(t=>t.roster.some(p=>p.id===id));
for(const [version,{R,C,M,D,P,Q}] of [['oud',old],['nu',modern]]){
 const snapshot=structuredClone(w);
 const buyer=snapshot.teams[club],owner=candidate(snapshot);
 assert.equal(owner.id,seller);
 const p=owner.roster.find(p=>p.id===id);
 stage={version,events:[],player:[p.name,Q.overall(p),p.contract,p.week17,p.mood17?.role,p.terms20?.buyout,p.exit20],
  prior:p.prior20?.club,history:p.life20?.events?.filter(e=>e[0]===7),buyer:[buyer.name,buyer.cash,buyer.boss20?.name],
  owner:owner.name,buyerRows:buyer.roster.map(z=>[z.name,Q.overall(z),z.contract,z.loan?.owner]),
  recent:P.recent28(snapshot,owner,p)};
 result.stages.push(stage);
 C.advance(snapshot,{until:target,stop:false});
 assert.equal(snapshot.day,target+1);
 stage.ownerAfter=candidate(snapshot)?.id;
 stage.pending=snapshot.tenders28?.filter(o=>o.id===id).map(o=>[o.owner,o.buyer,o.fee,o.due]);
 console.error(v,version,stage.events.map(a=>a.event),stage.ownerAfter,stage.pending);
}
console.log(JSON.stringify(result));

