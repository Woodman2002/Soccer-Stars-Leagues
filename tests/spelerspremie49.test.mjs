import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_player_dialogue:A,world_deals:D,world_market:M,world_finance:F,core_players:P}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const copy=w=>JSON.parse(JSON.stringify(w));
const withQuote=(w,t,p,weekly=.1)=>({...D.proposal(w,t,p,t,3,5),weekly,minimum:weekly,reference42:weekly,fee:0});
const flags={appearance:true,goal28:true,promotion:true,title28:true,europe28:true};

test('De eerste looneis bepaalt de premie per duel of doelpunt. Privéloon, clubklasse en latere tegenvoorstellen laten vastgelegde bedragen intact.',()=>{
 const w=oudeBeginstand(23901);
 for(const t of Object.values(w.teams)){
  const p=t.roster[0],base=withQuote(w,t,p);
  for(const old of [.001,.1,37.5]){
   const quote=D.negotiate20(w,t,{...p,week17:old},base,flags);
   const x=quote.options20;
   assert.equal(x.appearance,.038,t.name);
   assert.equal(x.goal28,.065);
   assert.equal(x.title28,.5);
   assert.equal(x.europe28,.3);
   assert.equal(x.promotion,t.division===0?0:.6);
   const next=D.negotiate20(w,t,p,withQuote(w,t,p,10),flags).options20;
   assert.equal(next.appearance,3.8);
   assert.equal(next.goal28,6.5);
   const counter=D.negotiate20(w,t,p,withQuote(w,t,p,10),x);
   assert.equal(counter.options20.appearance,.038);
   assert.equal(counter.options20.goal28,.065);
  }
 }
});
test('Een handmatig gekozen premie kan één euro zijn. Geen premie, het tekengeld en de clubclausules blijven onafhankelijke keuzes.',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=t.roster[0];
 const ask=f=>D.negotiate20(w,t,p,withQuote(w,t,p),f);
 for(const key of ['appearance','goal28','title28','europe28']){
  for(const n of [.001,.123,.5,1.001,1.017,23,100]){
   const q=ask({[key]:n});
   assert.equal(q?.options20[key],n);
   const x=A.snapshot(q,.101);
   assert.equal(x.flags[key],n);
   const restored=ask(copy(x.flags));
   assert.equal(restored.options20[key],n);
  }
  for(const n of [-1,.0005,.2001,Number.NaN,Infinity,'1',Number.MAX_SAFE_INTEGER]){
   assert.equal(ask({[key]:n}),null);
  }
  for(const v of [false,0,undefined])assert.ok(!ask({[key]:v}).options20[key]);
 }
 for(const f of [{sign28:.5},{buyout:.5},{release:true,dropPrice42:.5},{extra:.5}])assert.equal(ask(f),null);
});
test('De opslag bewaart gedetailleerde premies en de werkgever betaalt ze één keer, ook bij huur.',()=>{
 for(const loan of [false,true]){
  const w=oudeBeginstand(23901),t=w.teams.c0,owner=loan?w.teams.c1:t,p=t.roster.at(-1);
  p.terms20=D.negotiate20(w,t,p,withQuote(w,t,p),{appearance:.123,goal28:1.001}).options20;
  const loaded=copy(w);
  assert.ok(S.validWorld(loaded));
  const player=loaded.teams.c0.roster.at(-1);
  assert.deepEqual(player.terms20,p.terms20);
  player.terms20.goal28=.0015;
  assert.equal(S.validWorld(loaded),false);
  if(loan)p.loan={owner:owner.id,share:.75};
  const before=owner.cash,other=t.cash;
  const book=(minutes,goals,type='league')=>D.record20(w,t,p,{type,sc:[goals,0]},
   {playerEvents:[[{goals}],[]]},0,0,minutes);
  const check=amount=>{
   assert.equal(Math.round((before-owner.cash)*1000),amount);
   assert.equal(Math.round(-(owner.flows?.bonus||0)*1000)||0,amount);
   if(loan)assert.equal(t.cash,other);
  };
  book(19.999,0);check(0);
  book(20,2);check(2125);
  book(40,1,'friendly');check(2125);
  book(40,1,'intl');check(2125);
  book(2,1,'cup');check(3126);
 }
});
test('Een offerte bewaart de eerste bedragen, ook na herladen, een salariswijziging en akkoord. Oude keuzevakjes behouden de oude regeling.',()=>{
 const w=oudeBeginstand(123),t=w.teams.c0;
 w.day=51;
 let id,quote;
 for(const p of w.free){
  const base=D.proposal(w,t,p,undefined,3);
  const x={...flags,promotion:false,today14:true};
  const q=D.negotiate20(w,t,p,base,x);
  if(!q.willing||!M.offer(w,'free',p.id,0,3,0,q.role,q.weekly,x))continue;
  id=p.id;quote=q;
  break;
 }
 assert.ok(id);
 const o=w.offers[0];
 for(const key of ['appearance','goal28','title28','europe28'])assert.equal(o.flags[key],quote.options20[key]);
 assert.ok(!o.flags.promotion);
 for(const legacy of [false,true]){
  const loaded=copy(w),bid=loaded.offers[0],player=loaded.free.find(p=>p.id===id);
  if(legacy)for(const key of ['appearance','goal28','title28','europe28'])bid.flags[key]=true;
  const previous=P.wage(player);
  const expect=legacy?Math.max(1,Math.round(previous*.38)):quote.options20.appearance;
  assert.ok(S.validWorld(loaded));
  const stable=copy(bid.flags);
  bid.week17=D.euros17(bid.week17+.001);
  M.settleOffers(loaded);loaded.day++;M.settleOffers(loaded);
  const signed=loaded.teams.c0.roster.find(p=>p.id===id);
  assert.ok(signed,bid.reason17);
  assert.equal(signed.terms20.appearance,expect);
  assert.deepEqual(bid.flags,stable);
  assert.equal(signed.week17,D.euros17(o.week17+.001));
  assert.equal(signed.terms20.goal28,legacy?Math.max(1,Math.round(previous*.65)):quote.options20.goal28);
 }
});
test('AI en menselijke club zien identieke premies bij dezelfde speler, rol en looptijd.',()=>{
 const w=oudeBeginstand(123);
 const accepted=new Set();
 for(const t of Object.values(w.teams)){
  if(accepted.has(t.division))continue;
  for(const p of w.free.slice(0,40)){
   const a=D.aiDeal(w,t,p,null,0,0,flags);
   if(!a)continue;
   const ask=D.proposal(w,t,p,undefined,a.years,a.role);
   const human=D.negotiate20(w,t,p,ask,flags);
   assert.deepEqual(a.options20,human.options20);
   assert.equal(human.options20.appearance,P.weeklyOffer49(ask.weekly*.38));
   assert.equal(human.options20.goal28,P.weeklyOffer49(ask.weekly*.65));
   assert.equal(a.options20.promotion,t.division===0?0:P.weeklyOffer49(ask.weekly*6));
   accepted.add(t.division);
   break;
  }
 }
 assert.deepEqual([...accepted].sort(),[0,1,2,3,4]);
});
test('Als de laatste premie de kas precies leegmaakt, ontstaat er geen kunstmatige roodstand',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,p=t.roster.at(-1);
 p.terms20={appearance:.1,goal28:.2};
 const pay=(m,g)=>D.record20(w,t,p,{type:'league',sc:[g,0]},
  {playerEvents:[[{goals:g}],[]]},0,0,m);
 for(const separate of [false,true]){
  t.flows={};
  t.cash=.3;
  if(separate){pay(20,0);pay(2,1)}else pay(20,1);
  assert.equal(t.cash,0);
  assert.equal(t.flows.bonus,-.3);
 }
 t.cash=.30001;
 pay(20,1);
 assert.equal(t.cash,.00001);
 t.cash=.29999;
 pay(20,1);
 assert.equal(t.cash,-.00001);
});
