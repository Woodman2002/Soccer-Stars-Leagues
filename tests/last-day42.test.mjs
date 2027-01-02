import {oudeBeginstand} from './beginstand.mjs';
// De biedingen op de laatste dag gaan over de aangewezen aflopende contracten.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_prices:P,world_market:M,world_deals:D,world_abroad:B,world_finance:F}=await engine();
globalThis.window??={addEventListener(){}};
globalThis.matchMedia??=()=>({matches:false,addEventListener(){}});
globalThis.document??={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location??=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=oudeBeginstand(23901,'c35');

function lastPrecontract42(extra=0){
 const w=structuredClone(sample),buyer=w.teams.c35,seller=w.teams.c0;
 const p=seller.roster.find(a=>a.id==='p10ofj4h-4');
 w.day=171;
 const q=B.contract42(w,buyer,null,p,3);
 const bid={weekly:F.round9(q.weekly+extra),sign:q.fee,role:q.role,years:q.years};
 const answer=M.preBid42(w,buyer,seller,p,bid);
 assert.ok(answer.deal,answer.reason);
 assert.equal(answer.due,172);
 w.day=172;
 return {w,buyer,seller,p};
}

test('Slotdag · ongedekt voorcontract vóór of na de bespreking kost de werkgever geen laatste gesprek',()=>{
 const base=lastPrecontract42();
 base.buyer.cash=0;assert.ok(M.preDrop42(base.w,base.buyer,base.p.id));
 M.finalReview42(base.w,base.seller);
 const result=(s,p)=>[p.contract,p.week17,p.role42?.day,p.terms20,s.cash,s.payAdjustment];
 const expected=result(base.seller,base.p);
 assert.ok(base.p.contract>1);
 for(const before of [true,false]){
  const {w,buyer,seller,p}=lastPrecontract42();
  if(before)buyer.cash=0;
  assert.equal(M.preAlternatives42(w,p).length,before?0:1);
  M.finalReview42(w,seller);
  assert.equal(p.contract,1);
  buyer.cash=0;
  const copy=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(copy));
  assert.equal(S.validWorld({...copy,closingReview42:[['c0',[123]]]}),false);
  const club=copy.teams[seller.id],player=club.roster.find(a=>a.id===p.id);
  assert.equal(M.preAlternatives42(copy,player).length,0);
  M.resolvePre42(copy);
  assert.deepEqual(result(club,player),expected);
  assert.equal(copy.teams[buyer.id].cash,0);
  assert.equal(copy.closingReview42,undefined);
  assert.equal(M.agreement14(copy,player),null);
  M.resolvePre42(copy);
  assert.deepEqual(result(club,player),expected);
 }
});

test('Slotdag · intrekking, nieuwe zeggenschap en een eigen verkoopbelofte worden gerespecteerd',()=>{
 for(const mode of ['intrekken','eigenaar','trainer','verkoop']){
  const {w,buyer,seller,p}=lastPrecontract42();
  M.finalReview42(w,seller);
  assert.ok(M.preDrop42(w,buyer,p.id));
  if(mode==='eigenaar')w.owner21={active:seller.id,portfolio:{[seller.id]:{pct:65}}};
  if(mode==='trainer')w.club=seller.id;
  if(mode==='verkoop')p.mood17.promise20={kind:'sale'};
  const cash=seller.cash;
  M.resolvePre42(w);
  assert.equal(p.contract>1,mode==='intrekken',mode);
  if(mode!=='intrekken')assert.equal(seller.cash,cash);
  assert.equal(w.closingReview42,undefined);
 }
});

test('Slotdag · een bewuste keuze om te wachten wordt geen automatische verlenging',()=>{
 const {w,seller,buyer,p}=lastPrecontract42(2);
 w.follow28={[p.id]:{c1:172,c2:172,c3:172,c4:172}};
 M.finalReview42(w,seller);
 const paid=[seller.cash,buyer.cash,p.week17];
 const answer=M.resolvePre42(w).get(p.id);
 assert.equal(answer.home,'offer');assert.equal(answer.choice,'wait');
 assert.equal(p.contract,1);
 assert.deepEqual([seller.cash,buyer.cash,p.week17],paid);
 assert.equal(w.closingReview42,undefined);
});

function lastTransfer42(manual,id,pid,role,weekly,short=false){
 const w=structuredClone(sample),buyer=w.teams.c35,seller=w.teams[id];
 const p=seller.roster.find(a=>a.id===pid);
 w.day=171;
 if(!manual)w.unemployed20={year:w.year};
 w.follow28={[pid]:{c20:172,c21:172,c22:172,c23:172,c24:172}};
 const deal=D.negotiate20(w,buyer,p,D.proposal(w,buyer,p,seller,3,role),{});
 // The office uses the price available on the bidding day. Keep the
 // salary, decision date and role fixed across the two desks.
 const fee=short?615:P.askingPrice(w,seller,p,0,buyer);
 assert.ok(Number.isSafeInteger(fee)&&fee>0);
 if(manual)assert.ok(M.offer(w,id,pid,fee,3,0,role,weekly));
 else assert.ok(M.hold28(w,buyer,{seller,p,fee,deal:{...deal,weekly}},true));
 assert.equal((manual?w.offers[0]:w.tenders28[0]).due,172);
 w.day=172;
 const minimum=P.acceptance28(w,seller,p,buyer,{}).min;
 assert.equal(fee<minimum,short);
 assert.equal(!!(manual?M.strongest14(w,p):M.live28(w,p)),!short);
 return {w,buyer,seller,p};
}

test('Slotdag · twee gelijke kooproutes zonder contractwijziging of dubbele premie vóór de verkoop',()=>{
 for(const offer of [['c5','prisvfl-5',0,1.307],['c6','pa7odpg-5',2,1.915]]){
  const results=[];
  for(const manual of [true,false]){
   const {w,buyer,seller,p}=lastTransfer42(manual,...offer);
   const events=p.life20?.events?.length||0;
   M.finalReview42(w,seller);
   assert.equal(p.contract,1);
   if(manual)M.settleOffers(w);else M.resolve28(w,true);
   M.resolvePre42(w);
   assert.ok(buyer.roster.includes(p));
   assert.ok(!p.life20.events.slice(events).some(e=>e[2]==='Verlenging'));
   assert.equal(w.closingReview42,undefined);
   results.push([seller.cash,buyer.cash,p.week17,p.contract,p.role42.day]);
  }
  assert.deepEqual(results[0],results[1]);
 }
});

test('Slotdag · een weggevallen koopvoorstel kan ook zonder voorcontract tot verlenging leiden',()=>{
 for(const manual of [true,false]){
  const {w,buyer,seller,p}=lastTransfer42(manual,'c5','prisvfl-5',0,1.307);
  M.finalReview42(w,seller);assert.equal(p.contract,1);
  buyer.cash=0;
  if(manual)M.settleOffers(w);else M.resolve28(w,true);
  M.resolvePre42(w);
  assert.ok(seller.roster.includes(p)&&p.contract>1);
  assert.equal(buyer.cash,0);
 }
});

test('Slotdag · alleen een uitvoerbaar internationaal bod stelt een eigen bespreking uit',()=>{
 for(const withdraw of [false,true]){
  const w=structuredClone(sample),seller=w.teams.c0,buyer=B.employer42(w,'extESP');
  const p=seller.roster.find(a=>a.id==='pzugq1k-7');
  w.day=171;
  const bid={weekly:5.776,sign:12,role:2,years:3,fee:P.askingPrice(w,seller,p,0,buyer)};
  const offer=B.submit42(w,buyer,seller,p,bid);
  assert.ok(!offer.reason,offer.reason);
  assert.equal(w.crossBids42[0].due,172);
  w.day=172;
  assert.ok(M.activeSale42(w,seller,p));
  M.finalReview42(w,seller);assert.equal(p.contract,1);
  if(withdraw){
   buyer.cash=0;
   assert.ok(!M.activeSale42(w,seller,p));
  }
  B.settle42(w);M.resolvePre42(w);
  assert.equal(buyer.roster.includes(p),!withdraw);
  assert.equal(seller.roster.includes(p),withdraw);
  assert.ok(p.contract>1);
 }
});

test('Slotdag · een te laag bod op aflopend recht blokkeert de eigen bespreking niet',()=>{
 for(const manual of [true,false]){
  const {w,buyer,seller,p}=lastTransfer42(manual,'c5','prisvfl-5',0,1.307,true);
  const balance=buyer.cash;
  assert.equal(!!M.activeSale42(w,seller,p),false);
  M.finalReview42(w,seller);
  assert.ok(p.contract>1);
  if(manual)M.settleOffers(w);else M.resolve28(w,true);
  M.resolvePre42(w);
  assert.ok(seller.roster.includes(p)&&!buyer.roster.includes(p));
  assert.equal(buyer.cash,balance);
 }
});

test('Slotdag · ontoereikende buitenlandse vergoeding is geen concurrerend bod',()=>{
 const w=structuredClone(sample),seller=w.teams.c0,buyer=B.employer42(w,'extESP');
 const p=seller.roster.find(a=>a.id==='pzugq1k-7');
 w.day=171;
 const bid={weekly:5.776,sign:12,role:2,years:3,fee:3969};
 assert.ok(P.acceptance28(w,seller,p,buyer,{}).min>bid.fee);
 const before=buyer.cash;
 assert.match(B.submit42(w,buyer,seller,p,bid).reason,/hogere vergoeding/);
 assert.equal(w.crossBids42?.length||0,0);
 w.day=172;
 assert.ok(!M.activeSale42(w,seller,p));
 M.finalReview42(w,seller);
 assert.ok(p.contract>1&&seller.roster.includes(p));
 assert.equal(buyer.cash,before);
});
