import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
const {core_random:X,world_career:C,world_deals:D,world_market:M,world_prices:P,
 world_recruitment:R,world_abroad:B}=await engine();
const sample=freeWorld(C,23901);
const delayed=[
 // These three offers used to get a different answer via "Vandaag".
 ['p38ri6n-0',[],53,2.221,30],
 ['p8nbnxy-2',['c1'],52,2.394,22],
 // Two live leads increase Barnes’ negotiating position, including his interest in salary.
 ['p127x62s-3',['c1','c2'],53,1.027,14],
];
const roles=['trainer','eigenaar','naast werkgever'];
function control(w,t,mode){
 delete w.unemployed20;
 if(mode==='trainer'){w.club=t.id;return w}
 w.club='c95';w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
 if(mode==='eigenaar')w.unemployed20={year:w.year};
 return D.office42(w,t);
}
function submit(desk,id,deal,today14=false){
 assert.ok(M.offer(desk,'free',id,0,deal.years,0,deal.role,deal.weekly,
  {...deal.options20,sign28:deal.fee,today14}));
 const o=desk.offers.find(x=>x.id===id);
 if(o.due===desk.day)M.settleOffers(desk);
 return o;
}
function endDay(w){
 M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
}
function signed(w,t,id){
 const p=t.roster.find(x=>x.id===id);
 assert.ok(p&&!w.free.some(x=>x.id===id));
 assert.equal(t.roster.filter(x=>x.id===id).length,1);
 const sign=t.outside42?p.intent32.sign:w.hall32.buys[t.id+'|'+id].signing;
 return [p.role42.day,p.week17,sign,p.contract,p.mood17.role];
}
function setup(id,contacts){
 const w=structuredClone(sample);w.day=51;
 const t=w.teams.c0,p=w.free.find(x=>x.id===id);
 for(const club of contacts){
  const rival=w.teams[club];
  P.follow28(w,rival,p,R.plans14(w,rival),4);
 }
 const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
 deal.weekly=D.euros17(deal.weekly*1.1);
 return {w,t,p,deal};
}
test('Dezelfde beslisdag, volgers en betaling voor trainer, twee eigenaarsrollen en AI, ook na herladen',()=>{
 const rows=[];
 for(const [id,contacts,due,weekly,fee] of delayed){
  let expected;
  for(const mode of ['AI',...roles])for(const quick of mode==='AI'?[false]:[false,true]){
   const {w,t,p,deal}=setup(id,contacts),start=t.cash;
   if(mode==='AI'){
    w.unemployed20={year:1};
    assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal}));
    assert.ok(M.live28(w,p));
   }else{
    const desk=control(w,t,mode),o=submit(desk,id,deal,quick);
    assert.equal(o.due,due);assert.equal(o.expires,due);
    if(quick)assert.equal(o.wait20,'Bekijkt alternatieven');
   }
   assert.equal(M.decision42(w,'free',id),due);
   assert.deepEqual([...R.responses42(w).keys()],contacts);
   const copy=JSON.parse(JSON.stringify(w));
   for(;copy.day<due;copy.day++){
    endDay(copy);endDay(copy);
    assert.equal(copy.moves,0);assert.equal(copy.teams.c0.cash,start);
    assert.equal(M.decision42(copy,'free',id),due);
   }
   endDay(copy);endDay(copy);
   assert.equal(copy.moves,1);assert.equal(copy.teams.c0.cash,start-fee);
   const result=signed(copy,copy.teams.c0,id);
   assert.deepEqual(result,[due,weekly,fee,3,deal.role]);
   expected??=result;
   assert.deepEqual(result,expected);
  }
  rows.push({id,contacts,signed:expected});
 }
 console.log(JSON.stringify({seed:sample.seed,rows}));
});
test('Een direct getekend AI-bod doorloopt vanaf dezelfde voorgeschiedenis ook alle gebruikersbalies',()=>{
 // Take a snapshot before the first actual immediate free registration,
 // without advancing the calendar or replacing the buying code.
 const w=structuredClone(sample);
 w.unemployed20={year:w.year};
 let first;
 const hold=M.hold28;
 try{
  // A concurrent round must keep its queue flag and complete list of
  // contacts. Otherwise the observer turns one of the bids into a
  // fictitious direct registration that the game never signs.
  M.hold28=(world,t,b,...timing)=>{
   if(first||b.seller||timing[0])return hold(world,t,b,...timing);
   const before=structuredClone(world),held=hold(world,t,b,...timing);
   if(!held)first={before,id:b.p.id,buyer:t.id,deal:structuredClone(b.deal)};
   return held;
  };
  R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 }finally{M.hold28=hold}
 assert.ok(first);
 const {before,id,buyer,deal}=first;
 const real=signed(w,w.teams[buyer],id);
 assert.deepEqual(real,[before.day,deal.weekly,deal.fee,deal.years,deal.role]);
 assert.equal(w.teams[buyer].cash,before.teams[buyer].cash-deal.fee);
 for(const mode of roles)for(const quick of [false,true]){
  const copy=structuredClone(before),t=copy.teams[buyer],desk=control(copy,t,mode);
  const o=submit(desk,id,deal,quick);
  assert.equal(o.due,copy.day);assert.equal(o.state,'done');
  M.settleOffers(desk);
  assert.equal(copy.moves,before.moves+1);assert.equal(t.cash,w.teams[buyer].cash);
  assert.deepEqual(signed(copy,t,id),real);
 }
 console.log(JSON.stringify({id,buyer,signed:real}));
});
test('Een eigen contact, verlopen of niet-bestaande interesse en een dubbele volglijst tellen niet extra',()=>{
 for(const mode of ['AI',...roles]){
  const {w,t,p,deal}=setup('p44hifi-0',['c1','c2']);
  Object.assign(w.follow28[p.id],{c0:w.day+5,c3:w.day-1,c4:w.day+1,c5:w.day+2,c6:w.day,verdwenen:w.day+3});
  w.teams.c4.insolvent22=true;w.teams.c5.licence={action:'bankrupt'};w.teams.c6.watch11={ban:true};
  if(mode==='AI'){
   w.club='c1';w.watchlist=[{id:p.id}];
   assert.equal(M.hold28(w,t,{seller:null,p,fee:0,deal}),false);
  }else{
   const desk=control(w,t,mode);
   desk.watchlist=[{id:p.id}];
   const o=submit(desk,p.id,deal,true);
   assert.equal(o.due,51);assert.equal(w.moves,1);
   assert.deepEqual(signed(w,t,p.id),[51,2.066,29,3,0]);
  }
 }
});
test('Een ongedekt of te laag voorlopig voorstel zet geen beslisdag vast',()=>{
 for(const mode of roles)for(const low of [false,true]){
  const {w,t,p,deal}=setup('p127x62s-3',['c1','c2']),desk=control(w,t,mode);
  if(!low)t.cash=0;
  assert.ok(M.offer(desk,'free',p.id,0,3,0,deal.role,low?.001:deal.weekly,{sign28:deal.fee,dependent:!low}));
  assert.equal(M.decision42(w,'free',p.id),undefined);assert.equal(R.responses42(w).size,0);
 }
});
test('Een buitenlandse werkgever en een Nederlandse club krijgen dezelfde einddatum in beide volgordes',()=>{
 const base=freeWorld(C,123);
 base.teams.c0.cash=25000;
 for(const first of [true,false])for(const abroad of [true,false]){
  const w=structuredClone(base);w.day=25;
  const p=w.free.find(x=>x.id==='p1dyb8f2-1'),t=w.teams.c0,ext=B.employer42(w,'extBRA');
  const home=B.contract42(w,t,null,p),away=B.contract42(w,ext,null,p);
  home.weekly=D.euros17(home.weekly*(abroad?1.1:1.75));
  away.weekly=D.euros17(away.weekly*(abroad?1.75:1.1));
  const before=t.cash,other=ext.cash;
  if(first)submit(w,p.id,home,true);
  assert.ok(M.hold28(w,ext,{seller:null,p,fee:0,deal:away}));
  if(!first)submit(w,p.id,home,true);
  assert.equal(M.live28(w,p).buyer,ext);
  assert.equal(M.decision42(w,'free',p.id),27);
  assert.equal(w.offers[0].due,27);
  ++w.day;endDay(w);
  assert.equal(w.moves,0);assert.equal(w.offers[0].expires,27);
  ++w.day;endDay(w);endDay(w);
  const winner=abroad?ext:t,deal=abroad?away:home;
  assert.equal(w.moves,1);
  assert.deepEqual(signed(w,winner,p.id),[27,deal.weekly,deal.fee,deal.years,deal.role]);
  assert.equal(t.cash,before-(abroad?0:home.fee));assert.equal(ext.cash,other-(abroad?away.fee:0));
  assert.equal(w.offers.length+w.tenders28.length,0);
 }
});
test('De volglijst op de andere balie telt als één extra contact, ook bij een gebruikersbod',()=>{
 for(const ownerBuys of [false,true])for(const watch of [false,true]){
  const {w,t,p,deal}=setup('p8nbnxy-2',[]);
  w.club=ownerBuys?'c95':'c0';
  const owner=ownerBuys?t:w.teams.c95;
  w.owner21={active:owner.id,portfolio:{[owner.id]:{pct:60}}};
  const desk=D.office42(w,owner);
  if(watch)(ownerBuys?w:desk).watchlist=[{id:p.id}];
  const o=submit(ownerBuys?desk:w,p.id,deal,true);
  assert.equal(o.due,watch?52:51);assert.equal(w.moves,watch?0:1);
  const notices=w.news.filter(x=>x.msg.includes('volglijst')&&x.msg.includes(p.name));
  assert.equal(notices.length,Number(watch));
  if(watch){
   assert.match(notices[0].msg,ownerBuys?/Transfers/:/Eigendom/);
   assert.ok(!notices[0].msg.includes(String(deal.weekly)));
   ++w.day;endDay(w);
  }
  assert.equal(w.moves,1);
 }
});
test('Een exacte gelijke waardering geeft dezelfde voorkeur onafhankelijk van verwerkingsvolgorde en beheer',()=>{
 // Neutralize only the utility score for a controlled tie. Eligibility,
 // negotiation, money, registration and the actual tie-break still run.
 const base=freeWorld(C,123),id='p1dyb8f2-1';
 base.teams.c0.cash=base.teams.c1.cash=25000;
 const previous=R.preference9;
 const rank=club=>X.hash([base.seed,base.year,id,club].join('/'));
 const preferred=['c0','c1'].sort((a,b)=>rank(a)-rank(b))[0];
 try{
  R.preference9=()=>0;
  for(const mode of ['AI','c0','c1','beide'])for(const order of [['c0','c1'],['c1','c0']]){
   const w=structuredClone(base);w.day=25;
   if(mode==='AI')w.unemployed20={year:w.year};
   if(mode==='beide')w.owner21={active:'c1',portfolio:{c1:{pct:60}}};
   if(mode==='c1')w.club=mode;
   const p=w.free.find(x=>x.id===id);
   const deals=order.map(club=>{
    const t=w.teams[club],q=B.contract42(w,t,null,p);
    return {t,deal:{...q,weekly:3}};
   });
   for(const {t,deal} of deals){
    if(!D.controls42(w,t))assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal}));
    else submit(t.id===w.club?w:D.office42(w,t),id,deal);
   }
   assert.equal(M.decision42(w,'free',id),27);
   w.day=27;endDay(w);endDay(w);
   assert.equal(w.moves,1);
   assert.equal(p.mood17.club,preferred);
  }
 }finally{R.preference9=previous}
});
