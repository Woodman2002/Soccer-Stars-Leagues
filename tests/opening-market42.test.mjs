import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_abroad:B,world_market:M,core_players:Q}=await engine();

test('Openingsmarkt volgt de vorige werkgevers zonder vaste voorraad per land, divisie of leeftijd',()=>{
 const counts=new Set(),sizes=new Set();
 for(const seed of [123,23901,1001]){
  const w=C.createWorld('c0',seed);
  assert.deepEqual(w.free,C.createWorld(null,seed).free);
  const employees=Object.values(w.teams).flatMap(t=>t.roster);
  const all=[...employees,...w.free];
  assert.equal(new Set(all.map(p=>p.id)).size,all.length);
  const employers=new Map();
  for(const p of w.free){
   assert.equal(p.contract,0);
   assert.equal(p.free20,0);
   assert.ok(p.prior20.wage>0&&w.teams[p.prior20.club]);
   assert.equal(p.life20?.min||0,0);
   assert.ok(Number.isInteger(p.exposure42));
   const t=w.teams[p.prior20.club],market=[t.country,t.division].join('/');
   employers.set(market,1+(employers.get(market)||0));
  }
  assert.ok(w.free.some(p=>p.age>=30)&&w.free.some(p=>p.age<23));
  assert.ok(w.free.some(p=>Q.overall(p)>Q.quality(w.teams[p.prior20.club])));
  sizes.add(w.free.length);
  for(const size of employers.values())counts.add(size);
  const opening=w.free.map(p=>p.id);
  w.free=[];
  M.shortlist(w);M.shortlist(w);
  assert.deepEqual(w.free,[]);
  assert.deepEqual(C.createWorld('c0',seed).free.map(p=>p.id),opening);
 }
 assert.ok(counts.size>1&&sizes.size>1);
});

test('Inschrijving telt een buitenlandse vijfde speler die op de controledag daadwerkelijk tekent',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,s=B.employer42(w,'extBRA');
 const division=t.division;
 t.cash=500000;t.roster.length=4;w.day=14;
 const p=s.roster.find(p=>p.id==='p65i8ii-5');
 const q=B.contract42(w,t,s,p,3),fee=B.quote42(w,s,p,t).ask;
 const bid=B.submit42(w,t,s,p,{fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years});
 assert.equal(bid.due,17);
 w.day=17;
 const missed=structuredClone(w);missed.crossBids42=[];
 for(const a of [w,missed]){
  C.advance(a,{until:17,single:true,stop:false});
  assert.equal(a.registered42,a.year);
 }
 assert.equal(missed.teams.c0.division,4);
 assert.equal(t.division,division);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(t.roster.length,5);
});

test('Een oudere speler behoudt eigen voorkeuren en kan ook puur vanwege loon meer aanbiedingen willen vergelijken',async()=>{
 const {world_deals:D}=await engine();
 // Preserve all three actual cases from opening 23901 (96de8b4f).
 // No previous career events. Personal traits derive from ID and age.
 const people=[
  {id:'pzris3o-0',age:34,name:'Hugo Hendrickx'},
  {id:'pl9h9q9-0',age:33,name:'Tim Braun'},
  {id:'p1gnrfgo-0',age:35,name:'Rasmus Madsen'}
 ];
 const preferences=people.map(D.persona20);
 assert.ok(people.every(p=>p.age>=32));
 assert.equal(new Set(preferences.map(x=>x.ambition)).size,3);
 for(const u of preferences){
  assert.ok(u.ambition>0);
  assert.ok(D.comparison42({...u,ambition:0})>0);
  assert.equal(D.comparison42({...u,risk:0}),u.ambition);
 }
});

test('Dezelfde werknemer heeft bij een betaalde transfer één beslisdatum en actieve volgers op beide balies',async()=>{
 const {world_deals:D,world_prices:P,world_recruitment:R}=await engine();
 const base=C.createWorld('c0',23901);
 const rows=[];
 for(const computer of [false,true]){
  const w=structuredClone(base),t=w.teams.c0,s=w.teams.c1,p=s.roster.find(p=>p.id==='p1ad8vj-7');
  t.cash=50000; // Eerst een betaalbaar bod, daarna eventueel kasverlies.
  if(computer)w.unemployed20={year:w.year};
  w.follow28={[p.id]:{c2:2,c3:2,c5:2}};
  const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3),{});
  deal.weekly=D.euros17(deal.weekly*1.15);
  const fee=P.askingPrice(w,s,p,0,t);
  if(computer){
   assert.ok(M.hold28(w,t,{seller:s,p,fee,deal}));
  }else{
   assert.ok(M.offer(w,s.id,p.id,fee,3,0,deal.role,deal.weekly,{today14:true}));
   M.settleOffers(w);
   assert.equal(w.offers[0].wait20,'Bekijkt alternatieven');
  }
  assert.equal(M.decision42(w,s.id,p.id),2);
  assert.deepEqual([...R.responses42(w).keys()],['c2','c3','c5']);
  for(const day of [1,2]){
   assert.ok(s.roster.includes(p));assert.ok(!t.roster.includes(p));
   w.day=day;
   M.settleOffers(w);M.resolve28(w,true);
  }
  assert.ok(!s.roster.includes(p)&&t.roster.includes(p));
  rows.push([t.cash,s.cash,p.week17,p.contract,p.mood17.role]);
 }
 assert.deepEqual(rows[0],rows[1]);
});

test('Een prijsstijging op de beslisdag bereikt beide kopers, die alleen bij dekking kunnen tekenen',async()=>{
 const {world_deals:D,world_prices:P}=await engine();
 const base=oudeBeginstand(23901),outcomes=[];
 for(const computer of [false,true])for(const funded of [false,true]){
  const w=structuredClone(base),t=w.teams.c0,s=w.teams.c1,p=s.roster.find(p=>p.id==='p1ad8vj-7');
  t.cash=50000; // Eerst een betaalbaar bod, daarna eventueel kasverlies.
  if(computer)w.unemployed20={year:w.year};
  w.follow28={[p.id]:{c2:2,c3:2,c5:2}};
  const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3),{});
  deal.weekly=D.euros17(deal.weekly*1.15);
  const fee=P.acceptance28(w,s,p,t,{}).min;
  if(computer)assert.ok(M.hold28(w,t,{seller:s,p,fee,deal}));
  else{
   assert.ok(M.offer(w,s.id,p.id,fee,3,0,deal.role,deal.weekly,{today14:true}));
   M.settleOffers(w);
  }
  assert.equal(M.decision42(w,s.id,p.id),2);
  if(!funded)t.cash=fee;
  w.day=2;
  const price=P.acceptance28(w,s,p,t,{});
  assert.ok(price.min>fee&&price.ask>price.min);
  const old=[t.cash,s.cash];
  const pending=w.tenders28?.[0];
  M.settleOffers(w);
  if(!computer){
   assert.equal(w.offers[0].ask,price.ask);
   assert.equal(!!M.acceptCounter(w,p.id),funded);
  }else if(funded)assert.equal(pending.fee,price.ask);
  M.resolve28(w,true);M.resolve28(w,true);
  assert.equal(t.roster.includes(p),funded);
  assert.equal(s.roster.includes(p),!funded);
  assert.equal(Math.round((s.cash-old[1])*1000),funded?price.ask*1000:0);
  assert.equal(Math.round((old[0]-t.cash)*1000),funded?(price.ask+deal.fee)*1000:0);
  outcomes.push([t.cash,s.cash,p.week17,p.contract]);
 }
 assert.deepEqual(outcomes.slice(0,2),outcomes.slice(2));
});

test('Een kas met dekking verplicht de koper niet boven zijn waardering door te bieden',async()=>{
 const {world_deals:D,world_prices:P}=await engine();
 const w=C.createWorld('c0',23901),t=w.teams.c0,s=w.teams.c1,p=s.roster.find(p=>p.id==='p1ad8vj-7');
 t.cash=50000;w.unemployed20={year:w.year};
 w.follow28={[p.id]:{c2:2,c3:2,c5:2}};
 const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3),{});
 deal.weekly=D.euros17(deal.weekly*1.15);
 const fee=P.acceptance28(w,s,p,t,{}).min;
 assert.ok(M.hold28(w,t,{seller:s,p,fee,deal}));
 w.day=2;
 const price=P.acceptance28(w,s,p,t,{}),before=[t.cash,s.cash];
 assert.ok(price.min>fee&&price.ask>P.buyerLimit28(w,t,p)&&price.ask+deal.fee<t.cash);
 const pending=w.tenders28[0];
 M.settleOffers(w);M.resolve28(w,true);
 assert.equal(pending.fee,fee);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.deepEqual([t.cash,s.cash],before);
});
