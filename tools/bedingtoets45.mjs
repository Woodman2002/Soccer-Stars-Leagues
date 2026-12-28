import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
// Gebruik node bedingtoets45.mjs <poging10/sim-23901-20> <dist/site> vanuit de projectmap.
// Geheugenbeelden op d164 bewijzen de prijsafspraak. Dag d is de laatst bewaarde
// voorstand bij of vóór het bod. We voeren uitsluitend nieuwe waarderingen uit.
process.env.SSL_SITE=process.argv[3]||process.env.SSL_SITE;
const source=process.argv[2]||process.env.S;
const original='67ca772bdc45ee6021e3dca35a4ce55c65edb347f83790e8dc3c6d25286fe09a';
const hash=createHash('sha256').update(readFileSync(process.env.SSL_SITE+'/world/game-worker.js')).digest('hex');
const {world_deals:D,world_recruitment:R,world_market:M,world_finance:F,world_prices:P,world_player_dialogue:G}=await engine();
function state(y,d){
 const raw=readFileSync(source+'/before-'+y+'-'+d+'.v8.gz');
 const {build,w}=deserialize(gunzipSync(raw));
 assert.equal(build,original);
 assert.equal(w.year,y);assert.equal(w.day,d);
 return w;
}
const trim=x=>x&&({price:x.options20?.buyout,drop:x.options20?.dropPrice42,weekly:x.weekly,sign:x.fee,role:x.role,willing:x.willing});
const result=[];
for(const [y,d,id] of [[3,35,'pk9i4p7-2'],[2,112,'p1fsp9vs-0'],[2,112,'po90afi-8'],[1,147,'p1ca8erp-6']]){
 const out=state(y,164).forward14.find(r=>r.id===id);
 assert.ok(out?.fee>0&&out.start===164&&out.day>=d);
 const x={y,id,name:out.name,day:out.day,employer:out.from,buyer:out.to,fee:out.fee,sign:out.signing,weekly:out.weekly,
  role:out.role,years:out.years,clause:out.options20.buyout,agreed:out.sellOn||0};
 const w=state(y,d),s=w.teams[x.employer],t=w.teams[x.buyer],p=s.roster.find(q=>q.id===x.id);
 const snap=w=>JSON.stringify([w.year,w.day,w.teams[t.id],w.teams[s.id],w.forward14]);
 const old=snap(w);
 const obs=R.report9(w,t,p),need=R.recruitmentNeed(t,R.opening14(w,t,R.view14(w,t)));
 const marks=R.recruitScore(t,obs,0,need);
 const pre=D.proposal(w,t,p,s,x.years,x.role);
 const first=D.negotiate20(w,t,p,pre,{buyout:true,release:true},x.fee);
 const locked=G.snapshot(first,first.weekly);
 const ask={...x,sourceDay:d,sport:marks,unforced:trim(first),offers:[],strategies:[],choices:[],changedT:[]};
 const flags={...out.options20,buyout:true};delete flags.releasePrice28;
 const available=F.liveOffers44(w,t);
 const recorded=D.negotiate20(w,t,p,pre,{...out.options20,sign28:out.signing},x.fee*2);
 assert.equal(recorded.options20.buyout,x.clause);
 ask.clauseReviewed=recorded.options20.buyout;
 ask.seller=s.name;ask.club=t.name;
 ask.requoted=D.negotiate20(w,t,p,pre,flags,x.fee).options20.buyout;
 ask.withoutFee=D.negotiate20(w,t,p,pre,flags,0).options20.buyout;
 const sample={...pre,options20:{...out.options20},weekly:x.weekly,fee:x.sign,years:x.years,role:x.role};
 for(const n of [1,Math.floor(x.fee/2),x.fee]){
  const review={};
  const contract=D.aiDeal(w,t,p,s,n,0,flags,n,obs,review,x.years);
  ask.offers.push({price:n,contract:trim(contract),rejection:review.rejection});
 }
 const grade=(deal,sport)=>R.strategy42(w,t,obs,need,sport,{fee:x.fee,now:x.fee,deal,start:164,sellOn:x.agreed,held:available.held,heldPay:available.heldPay});
 const gradeRow=q=>({score:q.score,cost:q.cost,marketable:q.marketable,penalty:q.penalty});
 for(const n of [1,x.clause,x.fee,2*x.fee,0]){
  const f={...sample.options20,buyout:n,releasePrice28:n||undefined};
  const q=grade({...sample,options20:f},marks);
  const review={},contract=D.aiDeal(w,t,p,s,x.fee,0,f,x.fee,obs,review,x.years);
  ask.strategies.push({clause:n,fixed:gradeRow(q),quote:trim(contract),actual:contract&&gradeRow(grade(contract,marks)),rejected:review.rejection});
 }
 if(locked){
  const modified={...t,cash:t.cash/10,board20:{...t.board20,youth:.2,ambition:.1,finance:.2}};
  const adjusted=D.negotiate20(w,modified,p,pre,{buyout:true,release:true},x.fee);
  const retained=D.negotiate20(w,modified,p,pre,locked.flags,x.fee*2);
  ask.changedT.push({new:trim(adjusted),locked:trim(retained)});
 }
 const valid=ask.strategies.filter(r=>Number.isFinite(r.actual?.score)&&r.actual.score>0).sort((a,b)=>b.actual.score-a.actual.score);
 ask.choices=valid.map(r=>[r.clause,r.actual.score]);
 ask.unchanged=old===snap(w);
 assert.ok(ask.unchanged);
 result.push(ask);
}
console.log(JSON.stringify({hash,result},null,2));
