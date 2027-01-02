import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorClubwissels49} from './clubstart49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {data_clubs:K,world_career:C,world_abroad:B,world_deals:D,world_recruitment:R,world_market:M,world_finance:F,
 world_loans:L,core_players:Q,ui_market_filters:U,ui_analysis:Compare,ui_transfer_terms:{squadOutlook:G},ui_shared:S}=await engine('ui/game.js','ui/career.js');
const {talent29:T}=await engine();
const original=oudeBeginstand(23901);

test('12-01, 12-05 · Prijsfilter gebruikt de gepubliceerde vraag, waardefilter de geschatte kwaliteit. Nul blijft een vraagprijs',()=>{
 const w=structuredClone(original),t=w.teams.c0;
 const source=Object.values(w.teams).find(t=>t.roster.some(p=>p.name==='Tommaso Ferrari'));
 const p=source.roster.find(p=>p.name==='Tommaso Ferrari');
 const report=R.report9(w,t,p),worth=Q.value(report),contract=D.contractQuote(report,3);
 assert.equal(Q.overall(report),78);assert.equal(Q.overall(p),77);
 assert.equal(worth,6471);
 assert.equal(U.marketQuote(w,source.id,p,false).fee,worth);
 w.saleListings??={};
 for(const ask of [0,2453,49070]){
  w.saleListings[p.id]={owner:source.id,season:w.year,ask};
  const q=U.marketQuote(w,source.id,p,false);
  assert.equal(q.worth,worth);assert.equal(q.published,ask);assert.equal(q.fee,ask);
  assert.equal(q.weekly,12.8);assert.equal(q.weekly,contract.weekly);assert.equal(q.cost,ask+contract.fee);
  assert.equal(U.matchesDetail(w,p,source.id,{price:worth}),true);
  assert.equal(U.matchesDetail(w,p,source.id,{price:worth-1}),false);
  const old=p.week17;p.week17=8888;
  assert.deepEqual(U.marketQuote(w,source.id,p,false),q);
  p.week17=old;
 }
 w.saleListings[p.id].season--;
 assert.equal(U.marketQuote(w,source.id,p,false).fee,worth);
 w.saleListings[p.id].season++;w.saleListings[p.id].owner=t.id;
 assert.equal(U.marketQuote(w,source.id,p,false).fee,worth);
 const free=w.free[0];
 w.saleListings[free.id]={owner:t.id,season:w.year,ask:100};
 assert.equal(U.marketQuote(w,'free',free,false).fee,0);
 assert.ok(U.marketQuote(w,'free',free,false).cost>0);
 const b=B.employer42(w,'extBRA'),x=b.roster.find(z=>!z.young42);
 assert.equal(U.marketQuote(w,b.id,x,false).fee,Q.value(R.report9(w,t,x)));
});

test('13-01, 13-13 · Vrije kracht tekent echt. De eerste betaaldag en de inschrijving sluiten op de raming aan',()=>{
 const w=C.createWorld('c34',123),t=w.teams.c34,p=w.free.find(x=>x.id==='p1eg4ofv-0');
 t.roster.splice(6);
 for(const [i,x] of t.roster.entries()){
  const v=i<4?88:i===4?80:64;
  Object.assign(x,{power:v,mass:v,aim:v,stamina:v,fit:100,contract:3,week17:Q.scale11(v)});
 }
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3,5),{today14:true},0);
 const plan=G.contractDates(w,t,p,q),text=G.timetable(w,t,p,q);
 assert.equal(plan.charge.before,F.shortTerm42(w,t).players);
 assert.ok(text.includes(S.cash(plan.charge.after)));
 assert.match(text,/Volgens de staf inzetbaar · 6 → 7/);
 assert.doesNotMatch(text,/undefined|NaN|Infinity/);
 assert.ok(M.offer(w,'free',p.id,0,3,0,q.role,q.weekly,{today14:true}));
 M.settleOffers(w);
 assert.ok(t.roster.includes(p));
 const actual=F.shortTerm42(w,t);
 assert.equal(actual.players,plan.charge.after);
 assert.equal(R.registration43(w,t).available,plan.after.high);
 assert.equal(p.contract,plan.years);
 w.day=actual.day;F.month11(w,1/52);
 assert.equal(t.flows.playerCost11,plan.charge.after);
});

test('13-13 · Vroeg of laat aansluiten, lagere verlenging en volgende zomer tellen op verschillende datums',()=>{
 const w=structuredClone(original),t=w.teams.c0,p=w.free[0];
 t.roster.length=5;
 for(const x of t.roster)x.contract=1;
 w.day=2;
 const before=structuredClone(t);
 const agreed=(changes={})=>G.contractDates(w,t,p,{years:2,weekly:3.333,...changes});
 const now=agreed(),next=agreed({start:now.charge.day});
 assert.ok(now.charge.after>now.charge.before);
 assert.equal(next.charge.before,next.charge.after);
 assert.equal(now.after.high,6);
 assert.equal(agreed({start:17}).after.high,6);
 assert.equal(agreed({start:18}).after.high,5);
 const renewal=G.contractDates(w,t,t.roster[0],{renew:true,years:3,weekly:.1});
 assert.ok(renewal.charge.after<renewal.charge.before);
 assert.equal(renewal.after.high,5);
 assert.deepEqual(t,before);
 w.day=86;
 const pre=agreed({summer42:true}),forward=agreed({start:164}),short=agreed({years:1});
 assert.equal(pre.year,w.year+1);assert.equal(pre.before.high,0);assert.equal(pre.after.high,1);
 assert.equal(pre.years,3);assert.equal(forward.years,3);
 assert.equal(short.after.high,0);
 assert.equal(pre.charge.before,pre.charge.after);
 assert.equal(forward.charge.before,forward.charge.after);
 assert.equal(G.contractDates(w,t,t.roster[0],{renew:true,years:3,weekly:.1}).after.high,1);
 assert.deepEqual(t,before);
});

test('X-13 · Vijfde huurling in Huesca. Huurloon, inschrijfdatum en terugkeer sluiten op de echte handtekening aan',()=>{
 const w=C.createWorld('c134',23901),t=w.teams.c134,s=w.teams.c17,p=s.roster.find(a=>a.name==='Tariq Nwosu');
 t.pending22=true;t.roster.length=4;t.search28={[p.id]:[s.id,26]};
 w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
 delete w.invitation;
 w.day=w.prepared=17;
 const deal=L.loanTerms(w,s.id,p.id,1,false);
 assert.equal(deal.end42,86);
 const budget=L.budget42(deal),plan=G.contractDates(w,t,p,budget);
 assert.equal(plan.before.high,4);assert.equal(plan.after.high,5);
 assert.match(G.timetable(w,t,p,budget),/terug /);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(F.shortTerm42(w,t).players,plan.charge.after);
 assert.equal(R.registration43(w,t).available,5);
 w.registered42=w.year;
 const future=G.contractDates(w,t,p,budget);
 assert.deepEqual(future.before,future.after);
 assert.ok(future.after.high<5);
});

test('Geen salaris of koopbedrag verzinnen voor verhuurde of al vastgelegde spelers',()=>{
 for(const type of ['loan','forward']){
  const w=structuredClone(original),t=w.teams.c0,s=w.teams.c1,p=s.roster[0];
  const status=type==='loan'?{status:'Verhuurd'}:{};
  if(type==='loan')p.loan={owner:'c2',share:.5};
  else w.forward14=[{from:s.id,to:'c2',id:p.id,weekly:3.333,fee:1450,signing:9}];
  const q=U.marketQuote(w,s.id,p,false);
  assert.equal(q.cost,null);
  assert.equal(q.fee,null);
  assert.equal(q.weekly,null);
  assert.equal(q.safe,false);
  assert.equal(U.marketQuote(w,s.id,p,true),null);
  const x=T.inspect(w,t,s,p,status);
  assert.equal(x.weekly,null);
  assert.equal(x.price,null);
  for(const key of ['wage','price','budget'])assert.equal(T.inspect(w,t,s,p,{...status,[key]:'999999999'}),undefined);
 }
});

test('Werkelijke stafvoorstellen bij PSV · afwijzing, tegenbod, koop, vrije speler en buitenland na herladen',()=>{
 const initial=C.createWorld('c0',23901),earlier=voorClubwissels49(C,K);
 const settle=a=>{M.settleOffers(a);M.resolve28(a,true);B.settle42(a)};
 for(const [owner,id,expected,transfer,weekly,sign,rating,projected,worth,opening=initial] of [
  ['c1','p6eu3n-3','nee',4844,8.3,12,74,76,4844],
  ['c1','pgefsm-0','tegenbod',3226,5.4,8,70,72,3226],
  ['c1','p10dn6k-6','ja',1795,3.5,5,66,69,1795],
  // Romero kwam bij de eerdere clubindeling vrij, Song bij de huidige.
  ['free','p1e9qbgk-0','ja',0,1.175,7,56,61,291,earlier],
  ['free','pwnc13l-0','ja',0,19.8,186,82,81,16033],
  ['extBRA','p5bjffl-0','ja',2480,3.9,5,67,73,2480]
 ]){
  const w=structuredClone(opening),t=w.teams.c0,external=owner.startsWith('ext');
  const s=external?B.employer42(w,owner):w.teams[owner]??null;
  const p=(s?.roster??w.free).find(k=>k.id===id);
  assert.ok(p,id);
  // De staf mag het huidige privéloon en de verborgen aanleg niet lezen.
  // Ook als een toevallige afronding de uiteindelijke offerte gelijk houdt.
  const hidden=['potential','week17'].map(key=>[key,Object.getOwnPropertyDescriptor(p,key)]);
  let g,q,market,search,role;
  try{
   for(const [key] of hidden)Object.defineProperty(p,key,{configurable:true,get(){assert.fail(p.name+' · '+key)}});
   g=R.report9(w,t,p);
   q=Compare.comparisonTerms49(w,s,p,g);
   role=Compare.comparisonUse49(w,s,p,g).role;
   market=U.marketQuote(w,owner,p,false);
   search=T.inspect(w,t,s,p);
  }finally{
   for(const [key,desc] of hidden)if(desc)Object.defineProperty(p,key,desc);else delete p[key];
  }
  assert.deepEqual([Q.overall(g),g.potential,Q.value(g)],[rating,projected,worth]);
  assert.deepEqual([market.worth,search.worth],[worth,worth]);
  assert.equal(transfer,s?worth:0);
  const total=(transfer+sign)*1000+156*Math.round(weekly*1000);
  assert.equal(Math.round(q.total*1000),total);
  assert.deepEqual([q.transfer,q.weekly,q.sign,q.years],[transfer,weekly,sign,3]);
  assert.deepEqual([market.fee,market.weekly,market.signing,market.cost],[transfer,weekly,sign,transfer+sign]);
  assert.deepEqual([search.price,search.weekly],[transfer,weekly]);
  assert.equal(q.status,'Voorstel van de staf');
  const cash=t.cash,home=s?.cash,prior=F.shortTerm42(w,t).players;
  assert.equal(role,R.minutes42(w,t,g).role);
  if(external)assert.ok(!B.submit42(w,t,s,p,{fee:transfer,weekly,sign,role,years:3}).reason);
  else assert.ok(M.offer(w,owner,id,transfer,3,0,role,weekly,{today14:true,sign28:sign}));
  const bid=external?w.crossBids42.at(-1):w.offers.at(-1);
  assert.equal(bid.role17??bid.role,role);
  assert.deepEqual([bid.bid??bid.fee,bid.week17??bid.weekly,bid.signing??bid.sign],[transfer,weekly,sign]);
  assert.equal(t.cash,cash);
  if(external)assert.equal(bid.due,B.answerDate(w,s,p,false));
  const preview=G.contractDates(w,t,p,{years:3,weekly,start:bid.due});
  const a=JSON.parse(JSON.stringify(w));
  const source=external?B.employer42(a,owner):a.teams[owner]??null;
  const pending=(source?.roster??a.free).find(k=>k.id===id);
  const mine=Compare.comparisonTerms49(a,source,pending,R.report9(a,a.teams.c0,pending));
  assert.deepEqual([mine.status,mine.transfer,mine.weekly,mine.sign,mine.years,Math.round(mine.total*1000)],
   ['Eigen voorstel',transfer,weekly,sign,3,total]);
  assert.equal(Compare.comparisonUse49(a,source,pending,R.report9(a,a.teams.c0,pending)).role,role);
  a.day=bid.due;settle(a);
  const saved=JSON.parse(JSON.stringify(a));
  settle(saved);
  for(const b of [a,saved]){
   const buyer=b.teams.c0,player=buyer.roster.find(k=>k.id===id),due=F.shortTerm42(b,buyer);
   assert.equal(F.round9(cash-buyer.cash),expected==='ja'?transfer+sign:0,p.name);
   const seller=external?B.employer42(b,owner):b.teams[owner];
   if(s)assert.equal(F.round9(seller.cash-home),expected==='ja'?transfer:0);
   const deals=(b.deals??[]).filter(x=>x.id===id).map(x=>[x.day,x.from,x.to,x.fee]);
   assert.deepEqual(deals,expected==='ja'?[[bid.due,owner,t.id,transfer]]:[]);
   if(expected==='ja'){
    assert.equal(player.week17,weekly);
    assert.equal(player.contract,3);
    // Joining two days into the first three-day pay period only earns
    // the final third of the week. Verify the UI, the ledger and the
    // independent elapsed-day calculation, also on the next full week.
    assert.equal(due.players,F.round9(prior+weekly*(due.day-bid.due)/due.day));
    assert.equal(due.players,preview.charge.after);
    if(external)assert.equal(F.round9(due.players-prior),1.3);
   }else{
    assert.equal(player,undefined);
    assert.ok(b.teams.c1.roster.some(k=>k.id===id));
    assert.equal(due.players,prior);
    if(expected==='nee'){
     assert.equal(b.offers.length,0);
     assert.match(b.news[0].msg,/Klaus Hasani .*kosten van vervanging/);
    }else{
     assert.equal(b.offers.length,1);
     assert.equal(b.offers[0].state,'counter');
     assert.equal(b.offers[0].ask,5704);
    }
   }
  }
  const club=saved.teams.c0,charge=F.shortTerm42(saved,club);
  saved.day=charge.day;F.month11(saved,1/52);
  assert.equal(club.flows.playerCost11,charge.players);
  const next=F.shortTerm42(saved,club);
  assert.equal(next.players,F.round9(prior+(expected==='ja'?weekly:0)));
  saved.day=next.day;F.month11(saved,2/52);
  assert.equal(club.flows.playerCost11,F.round9(charge.players+next.players));
 }
});
