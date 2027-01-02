import {oudeBeginstand} from './beginstand.mjs';
// Gebruik de twintigjarige met waarde €193.000 en de bijbehorende verlengingsruimte.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_birthdays:B,world_market:M,world_deals:D,world_incoming:I,world_licence:V,world_recruitment:R,core_players:Q}=await engine();
const sample=oudeBeginstand(23901,'c23');

function setup(amount=100,split=false){
 const w=structuredClone(sample),t=w.teams.c23,b=w.teams.c0;
 w.year=3;w.day=172;w.prepared=172;w.fixtures=[];
 t.licence={year:3,years:2,shortfall:500,action:'drop'};
 t.watch11={ban:true,level:6,shortfall:500,lateYear:2,lateDay:50,started:50,sinceYear:2};
 t.ledger={payroll:0};t.cash=-1000;b.cash=500000;
 for(const p of t.roster)p.contract=2;
 const p=t.roster.find(x=>x.id==='p13kc1bu-6');
 assert.equal(p.age,20);assert.equal(Q.value(p),193);
 const deal=D.aiDeal(w,b,p,t,split?Math.ceil(amount/2):amount,0,{split},amount,R.report9(w,b,p));
 assert.ok(deal);
 I.submit28(w,b,{seller:t,p,fee:amount,deal});
 assert.equal(M.saleQuote(w,p.id)?.price,amount);
 return {w,t,b,p};
}
// This fixture shifts the calendar to year 3 to reproduce a repeated
// shortfall. Read the actual ages at the next opening from the calendar.
function opening(w,t){
 const roster=t.roster.map(p=>({...p,contract:p.contract-1}));
 B.birthdays({...w,teams:{[t.id]:{...t,roster}},globe20:{},free:[],day:0,year:w.year+1},true);
 return roster.reduce((s,p)=>s+Q.value(p),0);
}
function close(w){
 C.advance(w,{stop:false});
 assert.ok(w.finished);assert.equal(w.incoming,null);
}
function ruling(w){
 V.licenceReview(w,{},()=>{});
 return w.teams.c23.licence.review43;
}
test('B1. Alleen de nog verhandelbare speler met een getoetst slotbod telt bij een herhaalde achterstand',()=>{
 const {w,t,b,p}=setup();
 const proof=structuredClone(w),pending=w.incoming;
 assert.ok(M.sell(proof,p.id));assert.equal(proof.teams.c23.cash,-900);
 const total=V.report11(w,t).recovery43;
 assert.equal(total.property,940);assert.equal(total.players,1576);
 close(w);
 assert.equal(w.bidLog[0].state,'Verlopen');
 assert.equal(M.saleQuote({...w,incoming:pending},p.id),null);
 assert.equal(M.sell({...w,incoming:pending},p.id),false);
 assert.ok(!M.canBuy14(w,t.id)&&!M.windowOpen(w,t.id));
 const replay=JSON.parse(JSON.stringify(w));
 const q=ruling(w);
 assert.equal(t.licence.action,'drop');
 assert.equal(q.stalled44,true);assert.equal(q.failed,false);
 assert.equal(q.players,opening(w,t));assert.equal(q.supported44,100);assert.equal(q.eligible44,1040);
 assert.equal(q.market44[0].id,p.id);assert.equal(q.market44[0].buyer,b.id);
 assert.equal(t.cash,-1000);assert.equal(b.cash,500000);assert.equal(w.moves,0);
 assert.equal(t.flows.liquidation,undefined);assert.ok(t.roster.includes(p));
 assert.equal(V.banned(t,w.year+1),true);
 assert.deepEqual(ruling(replay),q);
 assert.equal(w.closingBids44,undefined);
});
test('B2. Onvolledige of afgewezen voorstellen dekken geen schulden, ook bij volgers en een hoge taxatie',()=>{
 for(const why of ['weigering','verlopen','loon','koper','verbod','verlopen contract','tijdelijk','toezegging']){
  const {w,t,b,p}=setup();
  w.follow28={[p.id]:{[b.id]:w.day}};
  if(why==='weigering'){assert.ok(I.decline42(w));w.incoming=null}
  if(why==='verlopen')w.incoming.until--;
  if(why==='loon')w.incoming.deal17.weekly=.001;
  if(why==='verlopen contract')p.contract=1;
  if(why==='tijdelijk')p.coverSlot=1;
  close(w);
  if(why==='koper')b.cash=0;
  if(why==='verbod')b.watch11={ban:true,level:6};
  if(why==='toezegging')w.summer42=[{id:p.id,from:t.id,to:b.id,year:w.year,day:w.day,signing:0,years:2,weekly:1}];
  const q=ruling(w);
  assert.equal(q.supported44,0,why);
  assert.equal(q.finalCoverage44,0,why);assert.equal(t.licence.action,'bankrupt',why);
 }
});
test('B3. Netto waarde heeft een harde grens bij verkoopdeel, vrijgaveprijs, vraagprijs, uitstel en bestaand bewijs',()=>{
 for(const [cause,expected] of [['doorverkoop',84],['vraagprijs',40],['clausule',55],['termijn',50],['eerder',20],['te laag',59],['exact',60]]){
  const {w,t,p}=setup(cause==='te laag'?59:cause==='exact'?60:100,cause==='termijn');
  if(cause==='doorverkoop')p.sellOn={holder:t.id,club:'c1',price:20,percent:20};
  if(cause==='vraagprijs')w.saleListings={[p.id]:{season:w.year,owner:t.id,ask:40}};
  if(cause==='clausule')p.exit20=55;
  if(cause==='eerder')t.licence.review43={market44:[{id:p.id,net:80}]};
  close(w);
  const q=ruling(w);
  assert.equal(q.supported44,expected,cause);
  assert.equal(q.eligible44,940+expected,cause);
  assert.equal(q.failed,expected<60,cause);
  assert.equal(!!t.insolvent22,expected<60,cause);
  if(q.failed)assert.equal(q.finalCoverage44,expected,cause);
 }
});
test('B4. Eén speler kan één keer meetellen en kiest naar zijn arbeidsvoorwaarden',()=>{
 const {w,t,p}=setup();
 const rival=w.teams.c1;
 rival.cash=500000;
 const deal=D.aiDeal(w,rival,p,t,55,0,{},55,R.report9(w,rival,p));
 assert.ok(deal);
 deal.weekly*=3;
 assert.ok(D.package42(rival,p,deal).score>D.package42(w.teams.c0,p,w.incoming.deal17).score);
 I.submit28(w,rival,{seller:t,p,fee:55,deal});
 assert.equal(w.inbox28.length,1);
 assert.equal(M.saleQuote({...w,incoming:w.inbox28[0]},p.id)?.price,55);
 close(w);
 const q=ruling(w);
 assert.equal(q.market44.length,1);assert.equal(q.market44[0].buyer,rival.id);
 assert.equal(q.supported44,55);assert.equal(q.failed,true);assert.equal(t.licence.action,'bankrupt');
});
test('B5. Twee geldige biedingen van dezelfde koper gebruiken geen dubbele kas',()=>{
 for(const tight of [true,false]){
  const {w,t,b}=setup();
  const p=t.roster.find(x=>x.id==='p130ctxw-4');
  const deal=D.aiDeal(w,b,p,t,70,0,{},70,R.report9(w,b,p));
  assert.ok(deal);
  I.submit28(w,b,{seller:t,p,fee:70,deal});
  close(w);
  assert.equal(w.closingBids44.bids.length,2);
  if(tight)b.cash=135;
  const q=ruling(w);
  assert.equal(q.supported44,tight?100:170);
  assert.equal(q.market44.length,tight?1:2);
  assert.equal(b.cash,tight?135:500000);
 }
});
test('B6. Een gesloten verkoop brengt echt geld op, geen tweede waardering bij de hoorzitting',()=>{
 const {w,t,p,b}=setup();
 assert.ok(M.sell(w,p.id));
 assert.equal(V.report11(w,t).recovery43.players,1576-193);
 close(w);
 const q=ruling(w);
 assert.ok(b.roster.includes(p));
 assert.equal(q.supported44,0);
 assert.equal(q.players,opening(w,t));assert.equal(q.eligible44,940);
 assert.equal(t.cash,-900);assert.equal(t.licence.action,'drop');
});
test('B7. Manager en AI leggen op dezelfde dag hetzelfde verhandelbare recht voor',()=>{
 for(const ai of [false,true]){
  const {w,t,p,b}=setup();
  w.club=b.id;
  const deal=w.incoming.deal17;
  w.incoming=null;
  if(ai){
   w.unemployed20={year:w.year};
   assert.ok(M.hold28(w,b,{seller:t,p,fee:100,deal},true));
   assert.ok(M.live28(w,p));
  }else{
   assert.ok(M.offer(w,t.id,p.id,100,deal.years,0,deal.role,deal.weekly,{...deal.options20,sign28:deal.fee,today14:true}));
   assert.ok(M.strongest14(w,p));
  }
  V.closingBids44(w);
  assert.equal(w.closingBids44.bids[0].fee,100);
  if(ai)M.resolve28(w,true);else M.settleOffers(w);
  assert.ok(b.roster.includes(p));
  close(w);
  assert.equal(ruling(w).supported44,0);
 }
});
test('B8. Hetzelfde bod wordt op het beslismoment gelijk vastgelegd bij manager, eigenaar en AI',()=>{
 const rows=[];
 for(const desk of ['manager verkoopt','eigenaar verkoopt','manager koopt','AI koopt van AI']){
  const {w,t,p,b}=setup();
  const deal=w.incoming.deal17;
  if(desk==='eigenaar verkoopt'){
   w.unemployed20={year:w.year};w.owner21={active:t.id,portfolio:{[t.id]:{pct:65}}};
   w.incoming=null;
   I.submit28(w,b,{seller:t,p,fee:100,deal});
   assert.ok(M.saleQuote(D.office42(w,t),p.id));
  }
  if(desk==='manager koopt'){
   w.club=b.id;w.incoming=null;
   assert.ok(M.offer(w,t.id,p.id,100,deal.years,0,deal.role,deal.weekly,{...deal.options20,sign28:deal.fee,today14:true}));
  }
  if(desk==='AI koopt van AI'){
   w.unemployed20={year:w.year};w.incoming=null;
   assert.ok(M.hold28(w,b,{seller:t,p,fee:100,deal},true));
  }
  V.closingBids44(w);
  assert.equal(w.closingBids44?.bids.length,1,desk);
  rows.push(w.closingBids44.bids[0]);
  assert.equal(w.moves,0);assert.equal(t.cash,-1000);assert.equal(b.cash,500000);
 }
 for(const x of rows)assert.deepEqual(x,rows[0]);
});
test('B9. Geen dubbele registratie en geen ooit gedeeld bod als de huidige koper ongedekte verplichtingen heeft',()=>{
 for(const why of ['slot','termijn','oud']){
  const {w,t,b}=setup();close(w);
  if(why==='slot')while(b.roster.length<99)b.roster.push({...b.roster[0],id:'test-'+b.roster.length});
  if(why==='termijn')w.globe20.bills.push({year:w.year+1,day:1,to:b.id,from:'c1',amount:b.cash});
  if(why==='oud')w.closingBids44.year--;
  const q=ruling(w);
  assert.equal(q.supported44,0,why);
  assert.equal(t.licence.action,'bankrupt',why);
 }
});

test('B10. Netto slotbod boven de resterende waarde telt één keer, nooit als ontvangen geld',()=>{
 const {w,t,b,p}=setup(185);
 const former=w.teams.c1;
 const others=opening(w,{...t,roster:t.roster.filter(a=>a!==p)});
 assert.ok(opening(w,t)-others<185);
 p.sellOn={holder:t.id,price:180,percent:10,club:former.id};
 const before=[b.cash,former.cash,t.cash];
 const quote=M.saleQuote(w,p.id);
 assert.equal(quote.price,185);assert.equal(quote.share,.5);
 close(w);
 const q=ruling(w);
 assert.equal(q.players,others+184.5);
 assert.equal(q.supported44,184.5);
 assert.equal(q.eligible44,940+184.5);
 assert.equal(q.discount44,0);
 assert.equal(q.market44[0].net,184.5);
 assert.deepEqual([b.cash,former.cash,t.cash],before);
 assert.equal(w.moves,0);
});
