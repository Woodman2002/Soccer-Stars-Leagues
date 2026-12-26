import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);

function desk(){
 const w=structuredClone(sample),t=w.teams.c1,s=w.teams.c2;
 w.day=97;
 for(const p of t.roster)p.contract=3;
 return {w,t,s,p:s.roster[0],candidate:w.teams.c3.roster[0]};
}
const terms=(w,t,s,p,role)=>({to:t.id,from:s.id,year:w.year,day:w.day,start:164,id:p.id,
 name:p.name,role,years:2,weekly:3.71,signing:0,fee:10});
const find=(xs,p)=>xs.find(q=>q.id===p.id);
function advice(w,t,p){
 const {minutes,share,credibility}=R.minutes42(w,t,p,6,'next');
 return {minutes,share,credibility};
}
function competition(t){
 for(const [i,p]of t.roster.entries()){
  p.contract=3;D.reset17(p,i<6?6:1,t.id,1);
 }
 if(t.boss20)t.boss20.words14=0;
}

test('Uitgestelde aankoop en voorcontract projecteren dezelfde bekende rol, op het juiste moment en precies één keer',()=>{
 for(const control of ['ai','trainer','eigenaar']){
  const {w,t,s,p,candidate}=desk();
  if(control==='trainer')w.club=t.id;
  if(control==='eigenaar')w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
  competition(t);
  const old=structuredClone(p);
  const plans=[];
  for(const key of ['forward14','summer42']){
   const deferred=key==='forward14';
   const x=terms(w,t,s,p,7);
   w[key]=[deferred?x:{...x,summer42:true,fee:0}];
   assert.ok(!find(R.squad42(w,t).players,p));
   assert.equal(!!find(R.squad42(w,t,'window').players,p),deferred);
   const report=R.report9(w,t,p);
   for(const set of [R.opening14(w,t).incoming,R.squad42(w,t,1).players,R.squad42(w,t,2).players]){
    const q=find(set,p);
    assert.equal(q.mood17?.role,7);
    assert.equal(q.week17,x.weekly);
    assert.equal(q.power,report.power);
    assert.equal(set.filter(y=>y.id===p.id).length,1);
   }
   assert.equal(find(R.squad42(w,t,3).players,p),undefined);
   const star=advice(w,t,candidate);
   w[key]=[{...w[key][0],role:0}];
   const prospect=advice(w,t,candidate);
   assert.equal(prospect.minutes,star.minutes);
   assert.equal(prospect.share,star.share);
   assert.ok(prospect.credibility>star.credibility);
   plans.push({star,prospect});
   w[key]=[];
  }
  assert.deepEqual(plans[0],plans[1]);
  assert.deepEqual(p,old);
 }
});

test('Bij terugkeer geldt de gepauzeerde afspraak en bij bindende koop de nieuwe rol',()=>{
 for(const outside of [false,true]){
  const {w,t,s}=desk();
  const home=outside?B.employer42(w,'extPOR'):s;
  const p=home.roster.find(a=>!a.young42);
  p.contract=3;home.roster.splice(home.roster.indexOf(p),1);
  home.outgoing42=[{id:p.id}];
  t.roster.push(p);
  p.loan={owner:home.id,start:21,year:1,fee:0,share:1,
   ...(outside?{outside42:true,homeRole42:1}:{paused17:{role:1,club:s.id}})};
  D.reset17(p,7,t.id,w.year);
  const future=()=>outside?R.externalFuture42(w,home):R.squad42(w,home,1).players;
  const q=find(future(),p);
  assert.equal(q.mood17.role,1);assert.equal(q.loan,undefined);
  assert.equal(find(R.squad42(w,t,1).players,p),undefined);
  if(!outside){
   assert.equal(find(R.opening14(w,s).roster,p).mood17.role,1);
   p.loan.must28=true;p.loan.agreed17={years:1,weekly:4,role:4};
   assert.equal(find(future(),p),undefined);
   const signed=find(R.squad42(w,t,1).players,p);
   assert.equal(signed.mood17.role,4);assert.equal(signed.week17,4);
   assert.equal(find(R.squad42(w,t,2).players,p),undefined);
   assert.equal(find(R.opening14(w,t).incoming,p).mood17.role,4);
  }
  assert.equal(p.mood17.role,7);
  assert.equal(p.loan.owner,home.id);
 }
});

test('Ook een externe werkgever kan dezelfde vijf plekken te vaak beloven',()=>{
 const {w,s,p,candidate}=desk(),t=B.employer42(w,'extPOR');
 t.roster.splice(0,t.roster.length,...t.roster.filter(x=>!x.young42).slice(0,9));
 assert.equal(t.roster.length,9);competition(t);
 const x={...terms(w,t,s,p,7),summer42:true};
 w.summer42=[x];
 const star=advice(w,t,candidate);
 w.summer42=[{...x,role:0}];
 const youth=advice(w,t,candidate);
 assert.equal(star.share,youth.share);assert.equal(star.minutes,youth.minutes);
 assert.ok(youth.credibility>star.credibility);
 w.day=164;
 assert.equal(R.minutes42(w,t,candidate,6,'now').next,false);
 assert.equal(R.minutes42(w,t,candidate,6,'next').next,true);
});

test('Buitenlandse speeltijd telt alleen resterende speeldagen waarop de speler beschikbaar kan zijn',()=>{
 const {w,candidate:p}=desk(),t=B.employer42(w,'extPOR');
 w.day=2;
 const path=()=>R.minutes42(w,t,p,5,'now');
 const fit=path();
 assert.ok(fit.minutes>0);
 const old=structuredClone(p);
 p.suspended20=89;
 const suspended=path();
 assert.ok(suspended.minutes>0&&suspended.minutes<fit.minutes);
 p.suspended20=172;
 assert.equal(path().minutes,0);
 assert.ok(R.minutes42(w,t,p,5,'next').minutes>0);
 delete p.suspended20;
 w.nationalCamp={end:172,members:{[p.id]:true}};
 assert.equal(path().minutes,0);
 delete w.nationalCamp;
 w.day=170;
 assert.equal(path().minutes,0);
 assert.deepEqual(p,old);
});
