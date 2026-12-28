// De twee controles veronderstellen een ploeg van negen met de uitgaande speler erbij.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_abroad:B,world_market:M,world_prices:P,
 world_incoming:I,world_recruitment:R,world_loans:L}=await engine();
const sample=C.createWorld('c0',123);
const world=()=>structuredClone(sample);
function promise(w,s,p){p.terms20={...D.options20(w,s,p),step42:true}}
const count=(p,event)=>p.life20.events.filter(x=>x[2]===event).length;
const broken=p=>count(p,'Afspraak geschonden');
const kept=p=>count(p,'Stap hoger gezet');
const cash=n=>Math.round(n*1000);
function offer(w,s,p,fee,flags={},weekly){
 return M.offer(w,s.id,p.id,fee,3,0,undefined,weekly,{today14:true,...flags});
}

test('Sportieve stap hangt van beide huidige clubs af. De afkoop blijft uitsluitend financieel',()=>{
 const w=world(),{c0:b,c1:s,c8:lower}=w.teams,p=s.roster.at(-1);
 w.entries=[[],[],[]];
 const ordinary=P.terms28(w,s,p,0,b);
 promise(w,s,p);
 assert.ok(P.promised42(w,s,p,b));
 assert.equal(P.promised42(w,s,p,lower),false);
 assert.equal(P.stepUp42(w,s,s),false);
 assert.equal(P.clause28(p),Infinity);
 assert.equal(P.terms28(w,s,p,0,b).floor,ordinary.floor);
 assert.equal(P.askingPrice(w,s,p,0,b),ordinary.ask);
 b.prestige=s.prestige;
 assert.equal(P.stepUp42(w,s,b),false);
 w.entries[0].push(b.id);
 assert.equal(P.stepUp42(w,s,b),true);
 w.entries[0].push(s.id);
 assert.equal(P.stepUp42(w,s,b),false);
 b.prestige=1;
 assert.ok(P.stepUp42(w,lower,b));
 const cross={...B.employer42(w,'extESP')};
 cross.prestige=s.prestige+1;
 cross.roster=[...s.roster.map(x=>({...x})),{young42:true,power:99,aim:99,mass:99,stamina:99}];
 cross.market42=w.strength[s.country][s.division];
 assert.equal(P.stepUp42(w,s,cross),false);
 cross.market42++;
 assert.ok(P.stepUp42(w,s,cross));
 cross.prestige=s.prestige;
 assert.equal(P.stepUp42(w,s,cross),false);
 assert.equal(P.stepUp42(w,s,null),false);
 w.entries=[[b.id],[],[]];
 p.terms20.buyout=400;
 assert.equal(P.clause28(p),400);
 assert.equal(P.askingPrice(w,s,p,0,b),400);
 p.exit20=300;
 assert.equal(P.clause28(p),300);
 assert.equal(P.askingPrice(w,s,p,0,b),300);
 assert.equal(P.askingPrice(w,s,p,0,lower),300);
 assert.ok(!offer(w,s,p,300,{split:true}));
});

test('Vier aflopende contracten maken de uitgestelde stap riskant. Een geweigerde afspraak heeft gevolgen',()=>{
 const w=world(),{c0:t,c1:s}=w.teams,p=s.roster.at(-1);
 const remaining=s.roster.filter(x=>x!==p);
 const expiring=remaining.filter(x=>x.contract===1);
 assert.equal(expiring.length,4);
 s.roster=[...remaining.filter(x=>x.contract>1).slice(0,4),...expiring,p];
 assert.equal(s.roster.length,9);
 t.cash=50000;w.day=46;
 promise(w,s,p);
 const fee=P.acceptance28(w,s,p,t,{flags:{split:false}}).ask;
 assert.ok(P.promised42(w,s,p,t));
 assert.deepEqual(D.releaseRisk42(w,s,p),{later:true,available:4,short:1});
 const balance=[s.cash,t.cash];
 assert.ok(offer(w,s,p,fee,{split:false}));
 M.settleOffers(w);
 assert.ok(!M.agreement14(w,p));
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.deepEqual([s.cash,t.cash],balance);
 assert.equal(broken(p),1);assert.equal(kept(p),0);
});

test('Onderhandeling over gewone prijs en betaling in termijnen. Directe en uitgestelde verhuizing erkennen de belofte elk precies eenmaal',()=>{
 for(const route of ['direct','split','later']){
  const w=world(),{c0:t,c1:s}=w.teams,p=s.roster.at(-1);
  t.cash=50000; // Zowel directe betaling als uitstel kan worden gedekt.
  w.day=route==='later'?46:26;
  promise(w,s,p);
  if(route==='later'){
   s.roster=[...s.roster.filter(x=>x!==p).slice(0,8),p];
   assert.equal(s.roster.length,9);
   for(const x of s.roster)if(x!==p&&x.contract===1)x.contract=2;
   assert.equal(D.releaseRisk42(w,s,p).available,8);
  }
  const split=route==='split',fee=P.acceptance28(w,s,p,t,{flags:{split}}).ask;
  assert.ok(fee>0);
  assert.ok(offer(w,s,p,fee,{split}));
  assert.equal(kept(p),0);
  M.settleOffers(w);
  if(route==='later'){
   assert.ok(M.agreement14(w,p));
   assert.equal(kept(p),1);
   w.day=164;M.processForward14(w);
  }
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(kept(p),1);assert.equal(broken(p),0);
  assert.ok(!p.terms20.step42);
  assert.equal(w.globe20.bills.reduce((n,x)=>n+x.amount,0),split?Math.floor(fee/2):0);
 }
});

test('Concrete weigering door AI na controle van geld en instemming. Onvoldoende bod, te weinig loon, gewijzigde kas en verlopen bod tellen niet',()=>{
 for(const route of ['geldig','prijs','loon','kas','verlopen']){
  const w=world(),{c0:t,c1:s}=w.teams;
  w.day=26;t.cash=500000;
  s.roster=s.roster.slice(0,5);s.board20.risk=.05;
  const p=s.roster.at(-1);
  assert.equal(D.sellerOpen11(w,s,p,t),false);
  promise(w,s,p);
  assert.ok(D.sellerOpen11(w,s,p,t));
  const terms=P.acceptance28(w,s,p,t,{}),fee=route==='prijs'?1:terms.ask;
  assert.ok(P.refusesStep42(w,s,p,t,fee,terms));
  assert.ok(offer(w,s,p,fee,{},route==='loon'?.001:undefined));
  assert.equal(broken(p),0);
  if(route==='kas')t.cash=0;
  if(route==='verlopen')w.day++;
  M.settleOffers(w);M.settleOffers(w);
  assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
  assert.equal(broken(p),Number(route==='geldig'),route);
  if(route==='geldig')assert.match(w.bidLog[0].reason17,/vervanging/);
 }
});

test('Menselijke verkoper kan op een serieus bod ja of nee zeggen. Ongedekte, lage en vervallen biedingen tellen niet als gebroken belofte',()=>{
 for(const route of ['ja','nee','kas','laag','verlopen']){
  const w=world(),s=w.teams.c0,t=w.teams.c1,p=s.roster.at(-3);
  w.entries=[[t.id],[],[]];w.day=26;t.prestige=s.prestige+5;
  promise(w,s,p);
  const fee=route==='laag'?1:P.askingPrice(w,s,p,0,t);
  const deal=D.aiDeal(w,t,p,s,fee);
  assert.ok(deal);
  const start=[s.cash,t.cash],best={p,seller:s,fee,deal,reserve:0,wageRoom:1000,fit:1};
  R.resolveBids42(w,[{buyer:t,choices:[best]}]);
  assert.equal(w.incoming?.price,fee);
  assert.equal(broken(p),0);
  if(route==='ja'){
   assert.ok(I.acceptInterest(w));
   assert.equal(kept(p),1);assert.ok(t.roster.includes(p));
   assert.equal(cash(s.cash),cash(start[0]+fee));
   assert.equal(cash(t.cash),cash(start[1]-fee-deal.fee));
  }else{
   if(route==='kas')t.cash=0;
   if(route==='verlopen'){w.day++;I.reviewInterest(w);assert.ok(!w.incoming)}
   else assert.ok(I.decline42(w));
   assert.ok(s.roster.includes(p));
   assert.equal(kept(p),0);
   assert.equal(s.cash,start[0]);
  }
  assert.equal(broken(p),Number(route==='nee'),route);
 }
});

test('AI tegen AI. Een vergelijking maakt geen ruzie, een echt gekozen en gedekt bod kan dat wel',()=>{
 for(const route of ['bod','gewijzigde kas','belangstelling']){
  const w=world(),s=w.teams.c8,t=w.teams.c1;
  w.day=26;t.cash=50000;
  s.roster=s.roster.slice(0,5);s.board20.risk=.05;
  const p=s.roster.at(-1);promise(w,s,p);
  const fee=P.askingPrice(w,s,p,0,t),deal=D.aiDeal(w,t,p,s,fee);
  assert.ok(deal);
  const best={p,seller:s,fee,deal,reserve:0,wageRoom:1000,fit:1};
  R.matchOffers9(w,[{buyer:t,choices:[best]}]);
  assert.equal(broken(p),0);
  if(route==='gewijzigde kas')t.cash=0;
  if(route!=='belangstelling')R.resolveBids42(w,[{buyer:t,choices:[best]}]);
  assert.equal(broken(p),Number(route==='bod'),route);
  assert.ok(s.roster.includes(p));
 }
});

test('Buitenlandse koper. Dezelfde financiële en persoonlijke toets vóór een menselijke of bestuurlijke weigering',()=>{
 for(const route of ['ja','nee','laag','kas','AI','AI zonder geld','afkoop']){
  const ai=route.startsWith('AI');
  const w=world(),s=ai?w.teams.c8:w.teams.c0,t=B.employer42(w,'extESP');
  w.day=26;t.prestige=s.prestige+5;
  if(ai){s.roster=s.roster.slice(0,5);s.board20.risk=.05;t.cash=route==='AI'?10000:1}
  const p=s.roster.at(ai?-1:-3);promise(w,s,p);
  if(route==='afkoop')p.terms20.buyout=40;
  const fee=route==='laag'?1:P.askingPrice(w,s,p,0,t),q=B.contract42(w,t,s,p,3);
  const bid={fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
  B.check42(w,t,s,p,bid);assert.equal(broken(p),0);
  const hold=B.submit42(w,t,s,p,bid);
  if(ai)assert.ok(hold.reason);
  else{
   assert.equal(hold.reason,'');
   assert.equal(w.crossBids42[0].authorized,route==='afkoop');
   if(route==='kas')t.cash=0;
   assert.equal(B.decide42(w,p.id,t.id,route==='ja'),route!=='afkoop');
  }
  B.settle42(w);B.settle42(w);
  const moved=route==='ja'||route==='afkoop';
  assert.equal(t.roster.includes(p),moved);
  assert.equal(kept(p),Number(moved));
  assert.equal(broken(p),Number(route==='nee'||route==='AI'),route);
 }
});
test('Een huur of huurterugkeer lost een sportieve afspraak niet in',()=>{
 const w=world(),s=w.teams.c0,t=w.teams.c1,p=s.roster.at(-3);
 w.entries=[[t.id],[],[]];promise(w,s,p);
 L.handoff12(w,s,t,p,true);assert.equal(kept(p),0);
 p.loan={owner:s.id};
 L.handoff12(w,s,t,p);assert.equal(kept(p),0);
});
