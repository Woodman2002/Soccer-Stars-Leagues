import {oudeBeginstand} from './beginstand.mjs';
// De gekozen aflopende contracten op de slotdag zijn vaste invoer van deze volgordeproeven.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,world_recruitment:R}=await engine();
const sample=oudeBeginstand(23901);
// The original waiting-room case used a funded club. Keep its opening
// cash for all desks, including the independent late-season replay.
sample.teams.c32.cash=410;

test('Dezelfde zomerrechten geven dezelfde minuten, opvolging, bereidheid, prijsgrens en looptijd',()=>{
 // These cases used to change a refusal into an offer, shorten the term
 // or reduce estimated income as team-mates were administratively aged.
 for(const [club,id] of [['c76','p1eqhllk-6'],['c5','prisvfl-5'],['c179','p1kusqsy-0'],['c188','pt8u12h-1']]){
  const w=structuredClone(sample),t=w.teams[club],p=t.roster.find(x=>x.id===id);
  w.finished=true;w.day=172;
  assert.equal(p.contract,1);
  const pending=new Set(t.roster.filter(x=>x!==p));
  function assess(){
   const path=R.minutes42(w,t,p,undefined,undefined,pending);
   const impact=R.impact42(w,t,p,undefined,pending);
   const d=D.retention20(w,t,p,pending);
   const bid=D.opening42(w,t,p,p.week17,{renew:true,pending41:pending});
   const deal=d.retain?D.renewPlan20(w,t,p,d,pending):null;
   assert.ok(path.minutes>0);
   assert.equal(impact.share,path.share);
   return {path,impact,d,bid,deal};
  }
  const start=assess();
  for(const other of pending)if(other.contract>1){
   other.contract--;pending.delete(other);
  }
  assert.deepEqual(assess(),start);
 }
});

test('Ook in de wachtkamer geldt dezelfde laatste contractsdag voor trainer, eigenaar en AI',()=>{
 const id='p1gsb3n1-1',team='c32';
 const setup=()=>{
  const w=structuredClone(sample),t=w.teams[team],p=t.roster.find(x=>x.id===id);
  assert.equal(t.division,4);
  assert.equal(p.contract,1);
  w.day=172;
  return {w,t,p};
 };
 const {w,t,p}=setup();
 const q=D.renewPlan20(w,t,p,D.retention20(w,t,p));
 assert.ok(q?.years>1&&q.years<=4);
 // The offer includes a personal promise. At signature it must be
 // actionable exactly once, separate from the continuing buyout terms.
 assert.equal(q.options20.pact49,'guide');
 const capture=x=>{
  assert.ok(!Object.hasOwn(x.terms20,'pact49'));
  const a=x.mood17.promise20;
  assert.deepEqual([a?.club,a?.season,a?.day14,a?.left,a?.total],[team,w.year,w.day,3,0]);
  return [x.role42?.day,x.mood17.role,x.week17,x.contract,{...x.terms20,pact49:a.kind}];
 };
 D.planWindow20(w);
 assert.deepEqual(capture(p),[w.day,q.role,q.weekly,q.years,q.options20]);
 for(const mode of ['trainer','eigenaar','naast werkgever']){
  const {w,t,p}=setup();
  if(mode==='trainer')w.club=team;
  else{
   w.owner21={active:team,portfolio:{[team]:{pct:65}}};
   if(mode==='eigenaar')w.unemployed20={year:w.year};
  }
  const cash=t.cash,old=p.week17;
  D.planWindow20(w);
  assert.equal(p.contract,1);assert.equal(p.week17,old);assert.equal(t.cash,cash);
  const desk=mode==='trainer'?w:D.office42(w,t);
  assert.ok(M.renew(desk,p.id,q.years,q.role,q.weekly,q.options20),mode);
  assert.deepEqual(capture(p),[w.day,q.role,q.weekly,q.years,q.options20]);
  assert.equal(t.cash,cash-q.fee);
  assert.ok(Math.abs(t.payAdjustment-(old-q.weekly)*52)<1e-8);
 }
});

test('De laatste bespreking kan niet eerder, na afloop of na herladen alsnog worden gevoerd',()=>{
 for(const long16 of [true,false]){
  const w=structuredClone(sample),day=long16?320:172;
  w.long16=long16;w.day=day-1;
  const t=w.teams.c32,p=t.roster.find(x=>x.id==='p1gsb3n1-1');
  M.finalReview42(w,t);assert.equal(p.contract,1);
  w.day=day;
  const finished=JSON.parse(JSON.stringify(w));
  finished.finished=true;
  M.finalReview42(finished,finished.teams.c32);
  assert.equal(finished.teams.c32.roster.find(x=>x.id===p.id).contract,1);
  M.finalReview42(w,t);assert.ok(p.contract>1);
  const saved=JSON.parse(JSON.stringify(w)),copy=saved.teams.c32;
  M.finalReview42(saved,copy);
  assert.deepEqual(copy.roster.find(x=>x.id===p.id),JSON.parse(JSON.stringify(p)));
  assert.equal(copy.cash,t.cash);
 }
});
