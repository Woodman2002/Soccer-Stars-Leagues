// Bekijk de eigen, vertrouwde S1-voorstanden uit poging 5. Geen kalender
// draaien. De enkele onderwijsronde werkt op een niet bewaarde dagkopie.
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const src=process.argv[2]||'../Onderzoek-2.44/poging5/sim-23901-20';
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const {world_deals:D,world_finance:F,world_recruitment:R,world_career:C,talent29:T}=await engine();
const source='d864d8d10bafed5e5bbc130a14d47592c15b2fc65ec6c700ca1b3fc0761dfd96';
function state(d){
 const {build,w}=deserialize(gunzipSync(readFileSync(src+'/before-1-'+d+'.v8.gz')));
 assert.equal(source,build);
 assert(w.seed===23901&&w.year===1&&w.day===d&&w.unemployed20&&!w.owner21?.active);
 return w;
}
const player=(t,id)=>t.roster.find(a=>a.id===id);
const id='p1gdhs1u-0',renew='pme1o0b-4';
const old=state(6),original=old.teams.c93,student=T.list(old,original).find(x=>x.id===id);
const bid=student.race29.offers.find(x=>x.club===original.id);
assert.deepEqual([bid.weekly,bid.fee,bid.years,student.race29.due],[1.42,3,3,6]);
const offer=q=>q?{weekly:q.weekly,fee:q.fee,years:q.years,role:q.role}:null;
const dates=(w,t,p,q)=>F.paymentCalendar43(w,t,p,q,null,17)[0].events.map(x=>[x.day,x.kind,x.without,x.cash]);
function measure(t,action){
 const options=[],inner=F.payPressure44;
 F.payPressure44=function(v,c,a,terms){
  const r=inner.apply(this,arguments);
  if(c===t&&a?.id===id&&terms.academy44)options.push({terms:offer(terms),timing:r});
  return r;
 };
 try{return {options,result:action()}}finally{F.payPressure44=inner}
}
// The historical morning must keep its observed roster and cash. Compare
// with an isolated, untraded opening squad where Walter is a sporting fit.
function contrast(){
 const w=C.createWorld(null,23901);
 w.day=1;C.academy14.open(w);w.day=2;
 const t=w.teams.c93,p=T.list(w,t).find(a=>a.id===id);
 t.cash=17;t.licenceYear9=w.year;
 const d=R.view14(w,t);
 const sport=T.wanted(w,t,t,p,d,R.recruitmentNeed(t,d));
 const {options,result}=measure(t,()=>T.approach42(w,t,t,p,d));
 assert.ok(sport>0&&options.length===4&&!result);
 assert.ok(options.every(x=>x.timing?.penalty>sport));
 const cash=t.cash;
 t.cash=100;
 const ample=T.approach42(w,t,t,p,R.view14(w,t));
 assert.ok(ample&&!p.race29);
 return {club:t.name,player:p.name,day:w.day,cash,sport,options,selected:offer(result?.q),ampleCash:t.cash,ample:offer(ample.q)};
}
function early(){
 const w=state(2),t=w.teams.c93,p=T.list(w,t).find(x=>x.id===id),d=R.view14(w,t);
 const sport=T.wanted(w,t,t,p,d,R.recruitmentNeed(t,d));
 const q=T.ask(w,t,t,p,bid.weekly,bid.years),actual={...q,start:student.race29.due};
 const timing=F.payPressure44(w,t,p,q),later=F.payPressure44(w,t,p,actual);
 assert.equal(timing.peak,3.813);assert.equal(later.peak,2.275);
 const selected=T.approach42(w,t,t,p,d);
 const {options}=measure(t,()=>T.review(w));
 assert.equal(w.day,2);
 const submitted=p.race29?.offers.find(x=>x.club===t.id)??null;
 return {club:t.name,player:p.name,age:p.age,cash:t.cash,risk:t.board20.risk,finance:t.board20.finance,
  sport,agreed:offer(q),timing,later,selected:offer(selected?.q),options,submitted};
}
function competing(){
 const w=state(4),t=w.teams.c93,p=player(t,renew);
 const q={weekly:3.116,years:3,role:5,fee:0,renew:true};
 const before=F.payPressure44(w,t,p,q,{held:0,heldPay:0});
 const after=F.payPressure44(w,t,p,q);
 const d=D.retention20(w,t,p),c=D.continuity42(w,t,p,d,q);
 return {player:p.name,was:p.week17,terms:offer(q),before,after,margin:c.margin,reserved:F.liveOffers44(w,t)};
}
function close(){
 const q=T.ask(old,original,original,student,bid.weekly,bid.years),r=dates(old,original,student,q);
 assert.equal(r.at(-1)[2],2.209);assert.equal(r.at(-1)[3],-5.406);
 const again=F.payPressure44(old,original,student,q);
 assert.equal(again.peak,5.406);
 assert(T.conclude(old,original,student));
 assert.equal(original.cash,18.312);
 assert(!T.conclude(old,original,student));
 return {dates:r,timing:again,priorOfferHonoured:original.roster.includes(student)};
}
function observed(w){
 return Object.fromEntries(['c93','c204','c133','c196'].map(k=>{
  const t=w.teams[k];return [k,[t.name,t.cash,t.playerDue11||0,t.salaryDue22||0,t.debt20||0,t.flows?.missions29||0]];
 }));
}
const result={source,build,unit:'kEUR',opening:early(),contrast:contrast(),renewal:competing(),due:close(),
 previous:Object.fromEntries([4,8,11,14,16,18,19].map(day=>[day,observed(state(day))]))};
console.log(JSON.stringify(result,null,2));
