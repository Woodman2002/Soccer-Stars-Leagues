// Meet de eerste dag op de bewaarde opening zonder opdrachten aan clubs.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [base,...seasons]=process.argv.slice(2);
const hash=src=>createHash('sha256').update(src).digest('hex');
const build=hash(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert(['edada7d1','cf25d2c7'].includes(build.slice(0,8)));
const {world_career:C,world_recruitment:R,world_licence:V,world_loans:L,world_emergency:E}=await engine(undefined,undefined,s=>{
 for(const [a,b] of [
  ['function research(buyer){', 'globalThis.observe(buyer,{started:true});'],
  ['const nowNeed=recruitmentNeed(buyer,current);','globalThis.observe(buyer,{search:searchNow,watch,computed:current.pressure});'],
  ['if(!active&&!later&&!calls)return;', 'globalThis.observe(buyer,{active});'],
  ['seen.add(p.id);a.looked++;', 'globalThis.look(buyer,seller);'],
  ['const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);','globalThis.observe(buyer,{loan:bids.map(x=>x.p.id),buy:choices.map(x=>x.p.id),proposals:proposals?.size,loanChosen:!!(bids.length&&bids[0].score>(choices[0]?.fit??0))});'],
  ["const answer=proposal(w,buyer,p,t,2,undefined,'loan');",'if(globalThis.study[buyer.id])globalThis.study[buyer.id].discussed++;'],
  ['if(!choices.length&&study)talent29.aiObserve(w,buyer,study,policy);','globalThis.observe(buyer,{buy:choices.map(x=>x.p.id)});']
 ]){
  assert.equal(s.split(a).length,2,a);s=s.replace(a,a+b);
 }
 return s;
});
for(const year of seasons.map(Number)){
 const input=file(base+'/before-'+year+'-0.v8.gz');
 const {w}=deserialize(gunzipSync(input));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,0]);
 const study=globalThis.study={};
 globalThis.observe=(buyer,data)=>{if(study[buyer.id]) Object.assign(study[buyer.id],data)};
 globalThis.look=(buyer,seller)=>{if(study[buyer.id])study[buyer.id][!seller?'free':seller.outside42?'abroad':'domestic']++};
 const fit=t=>t.roster.filter(p=>E.playable(w,t,p)).length;
 const original=new Map(Object.values(w.teams).map(t=>[t.id,t.roster.map(p=>p.id)]));
 const before=hash(JSON.stringify(w));
 R.withViews14(w,()=>{
  for(const t of Object.values(w.teams)){
   const d=R.view14(w,t),n=R.recruitmentNeed(t,d),later=R.opening14(w,t,d),risk=R.exposure14(w,t,d),build=R.building42(w,t,n);
   if(t.roster.length>6&&d.available>6)continue;
   study[t.id]={id:t.id,name:t.name,c:t.country,div:t.division,size:t.roster.length,available:d.available,fit:fit(t),
    target:d.target,next:later.target,exposure:risk.gap,risk:risk.margin,need:n.coverPlan?.immediate,places:build?.places,
    attention:R.attention14(w,t,'markt'),cover:R.watchCover42(w,t),ban:V.banned(t,w.year),level:t.watch11?.level,insolvent:t.insolvent22,
    cash:t.cash,room:d.wageRoom,wages:d.payroll,loanFixtures:L.hasLoanFixtures14(w,t),loanOnly:L.supportedOnly49(w,t),
    free:0,abroad:0,domestic:0,discussed:0};
  }
 });
 assert.equal(hash(JSON.stringify(w)),before);
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,1);
 for(const x of Object.values(study)){
  const t=w.teams[x.id];
  x.got=t.roster.filter(p=>!original.get(x.id).includes(p.id)).map(p=>[p.id,p.loan?.owner||null]);
  x.lost=original.get(x.id).filter(id=>!t.roster.some(p=>p.id===id));
  x.live=(w.tenders28||[]).filter(o=>o.buyer===x.id).map(o=>o.id);
  x.post=t.roster.length;
  x.nextFit=fit(t);
  x.nextBan=V.banned(t,w.year);
  x.nextCash=t.cash;
  x.nextWage=R.view14(w,t).wageRoom;
 }
 console.log(JSON.stringify({build,year,input:hash(input),output:hash(JSON.stringify(w)),study:Object.values(study)}));
}
