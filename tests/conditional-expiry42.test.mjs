import {voorLoonstap49} from './startloon49.mjs';
import {originalApplicants} from './original-applicants.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_international:I,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);
const fixture=()=>structuredClone(sample);
const wood=w=>B.employer42(w,'extNZL').roster.find(a=>a.id==='p1gitutq-14');

// Same employee, buyer, notice, roster and term. Only the day on which
// the prospective job is discussed changes.
test('Een aflopend contract is geen periode zonder werk. De kalender geeft geen loonkorting bij een bod voor volgend jaar',()=>{
 for(const [w,weekly] of [[voorLoonstap49('c0'),2.817],[fixture(),2.8]]){
  const p=wood(w),t=B.employer42(w,'extHON'),s=B.employer42(w,'extNZL');
  assert.equal(p.contract,1);assert.equal(p.week17,weekly);
  const bid={expiry:true,years:1,role:5,sign:30,weekly:2.685,fee:0};
  let first;
  for(const d of [47,90,133,164,172]){
   w.day=d;w.finished=d===172;
   const q=B.contract42(w,t,null,p,1,bid.role,bid.sign);
   const path=R.minutes42(w,t,p,bid.role,'next');
   assert.ok(q.willing);
   assert.equal(q.games42,path.games);assert.equal(q.share42,path.share);
   const terms=[q.weekly,q.minimum,q.fee];
   first??=terms;assert.deepEqual(terms,first);
   assert.ok(q.minimum>bid.weekly);
   if(!w.finished)assert.match(B.submit42(w,t,s,p,bid).reason,/contractvoorstel af/);
  }
  assert.equal(w.expiring42?.length||0,0);
  assert.ok(s.roster.includes(p)&&!w.free.includes(p));
  assert.equal(p.week17,weekly);
 }
});

test('Werkelijk loon is een referentie, geen garantie bij afloop. Een nieuw bod laat het oude contract intact',()=>{
 const w=fixture(),p=wood(w),s=B.employer42(w,'extNZL'),t=B.employer42(w,'extHON');
 w.day=90;
 const offer=()=>B.contract42(w,t,null,p,1,5);
 const normal=offer(),old=p.week17;
 p.week17=.15;const lower=offer();
 p.week17=25;const higher=offer();
 assert.ok(lower.weekly<normal.weekly&&normal.weekly<higher.weekly);
 assert.ok(higher.minimum<p.week17);
 p.week17=old;
 const bid={expiry:true,years:1,role:5,sign:normal.fee,weekly:normal.weekly,fee:0};
 assert.equal(B.submit42(w,t,s,p,bid).reason,'');
 assert.equal(p.week17,old);assert.equal(p.contract,1);
 assert.equal(offer().fee,normal.fee);assert.ok(s.roster.includes(p));
});

test('Een werkzoekende zonder profverleden en een oudere opslag zonder vrijgavedatum houden hun echte zoektijd',()=>{
 const w=fixture(),t=w.teams.c0,p=w.free.find(x=>x.age<21);
 p.contract=0;delete p.prior20;p.free20=w.year;
 const ask=d=>{w.day=d;return D.proposal(w,t,p,null,3,2).weekly};
 const start=ask(0),later=ask(90);
 assert.ok(later<start);
 delete p.free20;
 assert.equal(ask(90),later);
 p.contract=1; // An old stored free-list entry can still have this field.
 assert.ok(w.free.includes(p));assert.equal(ask(90),later);
});

test('Een voorwaardelijk bod volgt de bekende Europese plaatsing voor het volgende seizoen',()=>{
 const w=fixture(),t=w.teams.c34,p=B.employer42(w,'extURU').roster.find(x=>x.id==='psxu2pn-15');
 w.day=110;w.entries=[[t.id]];
 const ask=()=>B.contract42(w,t,null,p,3);
 assert.match(ask().reason,/wacht op bevestiging/);
 w.nextEntries41=[[]];
 assert.match(ask().reason,/alleen bij een deelnemer/);
 w.entries=[[]];w.nextEntries41=[[t.id]];
 assert.ok(ask().willing);assert.equal(ask().elite,true);
});

test('Eén resterend jaar na de binnenlandse jaarafrekening telt als concurrentie voor de vrijgave',()=>{
 const w=fixture(),t=w.teams.c0,p=wood(w);
 w.day=172;w.finished=true;
 const one=R.minutes42(w,t,p,undefined,'next',new Set());
 const two=R.minutes42(w,t,p,undefined,'next');
 assert.ok(one.share<two.share);
 assert.equal(B.contract42(w,t,null,p,1).share42,two.share);
 w.abroadClosed42=w.year;
 assert.equal(B.contract42(w,t,null,p,1).share42,one.share);
});

test('Vrijgave, verlenging en buitenlandse tegenbieding blijven gelijk bij omgekeerde verwerking van de landen',()=>{
 const results=[];
 for(const flip of [false,true]){
  const w=originalApplicants(C,I);w.day=109;
  if(flip)w.globe20.nations=Object.fromEntries(Object.entries(w.globe20.nations).reverse());
  const s=B.employer42(w,'extSCO'),t=B.employer42(w,'extCUW'),p=s.roster.find(a=>a.id==='p1m3duen-0');
  // Keep the offer within reach of both evaluations. The employer
  // remains fully free to choose whether or not to extend the contract.
  const q=B.contract42(w,t,null,p,3,4,10);
  const bid={expiry:true,years:3,role:4,sign:10,weekly:Math.max(.75,q.weekly),fee:0};
  assert.equal(B.submit42(w,t,s,p,bid).reason,'');
  w.day=172;w.finished=true;I.finishDepth12(w);
  const original=D.proposal,review=[];
  D.proposal=(...args)=>{
   const terms=original(...args);
   if(args[1]===t&&args[2]===p&&!args[3])review.push([terms.share42,terms.minimum,terms.reason]);
   return terms;
  };
  try{B.close42(w)}finally{D.proposal=original}
  assert.equal(review.length,1);
  assert.equal(Number(s.roster.includes(p))+Number(w.free.includes(p)),1);
  const workers=B.schools42(w).flatMap(a=>a.roster.filter(x=>!x.young42).map(x=>[x.id,a.id,x.contract,x.week17])).sort();
  results.push([review,workers,w.free.map(x=>x.id).sort()]);
 }
 assert.deepEqual(results[0],results[1]);
});
