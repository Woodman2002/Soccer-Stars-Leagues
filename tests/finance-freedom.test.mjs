import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {core_players:Q,world_career:C,world_deals:D,world_market:M,world_prices:P,world_recruitment:R,world_finance:F,world_loans:L}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A,world_storage:S}=await engine('ui/game.js','ui/month.js');
const same=(e,a)=>assert.ok(Math.abs(e-a)<.00101,e+' tegenover '+a);
const world=()=>C.createWorld('c0',123);
function hire(terms={},buy=true){
 const w=world(),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396; // Reserve from the funded buyout scenario, before opening cash changed.
 p.contract=3;p.available20=w.year;
 if(terms.trigger42==='promotion')t.division=1;
 const agreement={rights:0,goal:0,must28:buy,...terms};
 const [opening,seller]=[t.cash,s.cash];
 const full=L.pathway42(w,s,t,p);
 assert.ok(full.minutesAway<full.minutesHome&&!full.willing);
 const rejected=L.offer27(w,s,t,p,.75,buy,agreement,2);
 assert.ok(rejected.preference<0&&!rejected.ok);
 assert.equal(L.borrow(w,s.id,p.id,.75,buy,agreement),false);
 assert.equal(t.cash,opening);assert.equal(s.cash,seller);
 assert.ok(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
 // Dezelfde speler en afspraken, nu met een echte vacature.
 t.roster.splice(4);
 const open=L.pathway42(w,s,t,p);
 assert.equal(open.minutesHome,full.minutesHome);
 assert.ok(open.minutesAway>open.minutesHome&&open.willing);
 const ok=L.borrow(w,s.id,p.id,.75,buy,agreement);
 assert.ok(ok,JSON.stringify(terms));
 return {w,t,s,p,opening,seller,l:p.loan};
}
test('Eigenaar mag na waarschuwing doorzetten. Opeisbaar geld, licentie en delegatie blijven afzonderlijke toetsen',()=>{
 const w=world(),t=w.teams.c0,p=w.free[0];
 const terms={fee:10,years:4,weekly:170};
 t.cash=1000;
 const manager=F.commitment42(w,t,p,terms);
 assert.ok(!manager.ok&&!manager.hard&&manager.reason);
 w.owner21={active:t.id};
 const owner=F.commitment42(w,t,p,terms);
 assert.ok(owner.ok&&owner.warning);
 assert.equal(F.commitment42(w,t,p,{...terms,delegated:true}).ok,false);
 assert.equal(F.commitment42(w,t,p,{...terms,fee:1001}).ok,false);
 let calls=0;
 window.confirm=text=>{
  calls++;
  assert.match(text,/faillissement/);
  assert.match(text,/niet meer kunt betalen en herstel onhaalbaar is/);
  assert.match(text,/Saldo direct na betaling €\s990.000/);
  return false
 };
 assert.equal(A.confirm42(w,t,p,terms),false);
 window.confirm=()=>true;
 assert.equal(A.confirm42(w,t,p,terms),true);
 assert.equal(calls,1);
 w.globe20.bills.push({year:w.year,day:84,to:t.id,from:'c1',amount:995});
 assert.ok(M.permitBid11(w,t,900,0,2).ok);
 assert.ok(M.permitBid11(w,t,1200,0,2,false,false,600).ok);
 w.day=84;
 assert.equal(F.dueNow42(w,t),995);
 assert.equal(M.permitBid11(w,t,10,0,2).ok,false);
 assert.equal(F.commitment42(w,t,p,terms).ok,false);
 t.watch11={ban:true};assert.equal(M.permitBid11(w,t,0,0,0).ok,false);
});
test('Alleen bij tegenvallers rood. De eigenaar ziet het risico zonder onterechte faillissementswaarschuwing',()=>{
 const w=world(),t=w.teams.c0,p=w.free[0];
 w.owner21={active:t.id};t.cash=2000;
 const terms={fee:10,years:4,weekly:1},plan=F.commitment42(w,t,p,terms);
 assert.ok(plan.ok&&plan.rows.every(r=>r.cash>0));
 assert.ok(plan.rows.some(r=>r.downside-r.conditional<0));
 let calls=0;
 window.confirm=text=>{
  calls++;
  assert.match(text,/Bij tegenvallers/);
  assert.doesNotMatch(text,/faillissement/);
  return false;
 };
 const before=JSON.stringify(w);
 assert.equal(A.confirm42(w,t,p,terms),false);
 assert.equal(calls,1);
 assert.equal(JSON.stringify(w),before);
});
test('Europees geld wordt eenmaal verdiend. Herhaling blijft onzeker. Andere begroting verandert geen wedstrijd',()=>{
 const w=world(),t=w.teams.c0;
 const f={type:'euro',code:'0',stage:0,day:10,h:t.id,a:'c1'};
 w.fixtures.push(f);
 const initial=t.cash,old=F.wagePlan10(w,t);
 assert.equal(old.outlook.entry,4300);
 assert.equal(old.outlook.received,0);
 assert.equal(t.cash,initial);
 f.sc=[1,0];F.creditPrize(t,f,0);F.creditPrize(t,f,0);
 const now=F.wagePlan10(w,t);
 assert.equal(now.outlook.entry,0);
 assert.equal(now.outlook.received,4850);
 assert.equal(t.cash,initial+4850);
 const snapshot=JSON.stringify(w.fixtures);
 const expected=now.outlook.normal;
 w.nextEntries41=[[],[],[]];
 const missed=F.wagePlan10(w,t);
 assert.ok(expected>missed.outlook.normal);
 w.nextEntries41=[[t.id],[],[]];
 const placed=F.wagePlan10(w,t);
 same(placed.outlook.normal-missed.outlook.normal,4300);
 assert.equal(placed.outlook.known,4300);
 assert.equal(JSON.stringify(w.fixtures),snapshot);
 assert.equal(t.cash,initial+4850);
 assert.doesNotMatch(A.commitment42(w,t),/undefined|NaN|Infinity/);
});
test('Koopafspraken – vier manieren van zekerheid en ongedekt krediet, termijnen, bewaren en eenmalige afwikkeling',()=>{
 const source=hire({security42:'none'});
 for(const security42 of Object.keys(L.security42)){
  const {w,t,s,p,opening,seller,l}=security42==='none'?source:hire({security42,split42:true});
  const {deposit,advance,later}=l.purchase42;
  same(opening-t.cash,l.fee+deposit+advance);same(s.cash-seller,l.fee+advance);
  assert.equal(F.balance9(w,t).due,l.option-deposit-advance);
  assert.equal(F.budgetForecast(w,t).purchases,l.option-deposit-advance-later);
  assert.equal(F.commitment42(w,t).rows[1].instalments,later);
  const loaded=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(loaded));
  loaded.teams.c0.roster.find(x=>x.id===p.id).loan.purchase42.deposit++;
  assert.equal(S.validWorld(loaded),false);
  if(security42==='none')t.cash=0;
  w.day=L.optionDay14(w);L.reviewLoanOptions(w);L.reviewLoanOptions(w);
  assert.ok(!p.loan&&t.roster.includes(p));
  same(t.cash,security42==='none'?-l.option:opening-l.fee-l.option+later);
  same(s.cash,seller+l.fee+l.option-later);
  assert.equal(D.due20(w,t),later);
  assert.equal(t.flows.depot14||0,0);
  assert.equal(t.flows.term20||0,later);
  same(s.flows.term20||0,-later);
 }
});
test('Voorwaardelijke koop – officiële deelnames, licentie-uitkomst en vrijgave bij gemiste prestatie',()=>{
 for(const trigger42 of ['games','promotion','europe','title'])for(const reaches of [false,true]){
  const {w,t,s,p,opening,seller,l}=hire({trigger42,games42:2,security42:'part'});
  assert.equal(l.must28,undefined);assert.equal(F.balance9(w,t).due,0);
  assert.equal(F.balance9(w,t).optional,L.due42(l));
  assert.equal(L.end27(w,t,p,1),false);
  w.day=L.optionDay14(w);
  if(trigger42==='games')p.usage14={rows:[[w.year,t.id,'*',2,1,0,0,90,90,2,reaches?2:1]]};
  L.reviewLoanOptions(w);L.returnLoans(w);
  w.finished=true;w.nextEntries41=[[...(reaches?[t.id]:[])],[],[]];
  const positions={[t.id]:{division:t.division+Number(reaches),place:reaches?1:2}};
  L.resolve42(w,positions);L.resolve42(w,positions);
  assert.equal(t.roster.includes(p),reaches);assert.equal(s.roster.includes(p),!reaches);
  assert.equal(p.loan,undefined);
  same(t.cash,opening-l.fee-(reaches?l.option:0));same(s.cash,seller+l.fee+(reaches?l.option:0));
 }
});
test('Opzegging – overeengekomen oorzaak, schadevergoeding, wederzijds overleg en behoud van medische toestand',()=>{
 const {w,s,t,l,p,opening,seller}=hire({rights:1,goal:55,refund42:'half',penalty42:2,cause42:'minutes'},false);
 w.day=60;
 assert.equal(L.end27(w,t,p,1),false);
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,9,90,1,1]]};
 p.suspended20=65;p.injuredUntil=69;
 const expected=l.fee/2+2;
 assert.equal(L.settlement42(w,l,1).net,expected);
 assert.ok(L.end27(w,t,p,1));
 same(t.cash,opening-l.fee+expected);same(s.cash,seller+l.fee-expected);
 assert.equal(p.suspended20,65);assert.equal(p.injuredUntil,69);
 // A new penalty needs a unilateral right. The tenant has none.
 // The same old clause with no rights remains valid on an existing loan.
 for(const legacy of [false,true]){
  const m=hire({rights:1,refund42:'full',penalty42:5},false);
  if(legacy)m.p.loan.pact27.rights=0;
  assert.equal(L.settlement42(m.w,m.p.loan,2,true).penalty,0);
  m.p.injuredUntil=100;
  assert.equal(L.end27(m.w,m.t,m.p,2),false);
  assert.ok(L.mutual42(m.w,m.t,m.p,2));
  assert.ok(L.end27(m.w,m.t,m.p,2,false,true));
  same(m.t.cash,m.opening);same(m.s.cash,m.seller);
 }
});
test('Bewezen personeelskosten kunnen vertrek zonder transfersom rechtvaardigen. Speler, loon en club blijven beslissend',()=>{
 const w=world(),{c0:t,c1:s}=w.teams,p=s.roster.at(-1);
 assert.ok(P.terms28(w,s,p,0,t).floor>0);
 s.cash=-5000;p.available20=w.year;p.week17=170;t.cash=1000000;
 assert.equal(P.terms28(w,s,p,0,t).floor,0);
 assert.ok(M.offer(w,s.id,p.id,0,3,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(s.cash,-5000);
 assert.ok(p.week17>0&&p.contract>0);
});
test('Koper weegt ruimte en geobserveerde alternatieven, zonder de werkelijke kwaliteiten te kopiëren',()=>{
 const w=world(),t=w.teams.c0,p=w.teams.c1.roster[0],x=w.teams.c2.roster[0];
 t.cash=300000;
 const depth=R.view14(w,t),report=R.report9(w,t,p);
 for(const k of ['power','aim','mass','stamina'])report[k]=84;
 const price=room=>P.ceiling28(w,t,report,{...depth,wageRoom:room},R.recruitmentNeed(t,depth));
 const high=price(500),tight=price(10);
 assert.ok(high>tight);
 t.search28={[x.id]:['c2',10]};
 assert.ok(P.alternatives42(w,t,report,depth.plan).supply>0);
 assert.ok(price(500)<high);
 x.loan={owner:'c3'};
 assert.equal(price(500),high);
});
function own(){
 const w=C.createWorld('c0',23714),t=w.teams.c0;
 D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
 D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
 assert.equal(w.owner21.active,t.id);
 return {w,t};
}
test('Eigenaar onderhandelt zelf. Een sponsor betaalt vast en voor de werkelijke Europese opkomst, één keer uit de clubboeken',()=>{
 const {w,t}=own();
 const initial=t.cash,privateCash=w.private21.cash;
 assert.equal(F.guaranteedSponsor11(w,t),0);
 F.sponsorAction42(w,t,'search');
 const offers=F.sponsors42(w,t);
 assert.equal(offers.length,3);
 assert.deepEqual(F.sponsors42(structuredClone(w),structuredClone(t)),offers);
 const original=offers[2].deal,support=t.support20;
 t.support20=10;
 assert.equal(F.sponsors42(w,t)[2].deal,original);
 t.support20=support;
 F.sponsorAction42(w,t,'ask',0,100);
 assert.equal(F.sponsors42(w,t)[0].reply,null);
 F.sponsorAction42(w,t,'search');
 F.sponsorAction42(w,t,'sign',0);
 assert.equal(t.sponsor42.signed,undefined);
 F.sponsorAction42(w,t,'sign',2);
 F.sponsorAction42(w,t,'sign',1);
 const deal=t.sponsor42.signed;
 assert.equal(deal.id,2);assert.equal(F.guaranteedSponsor11(w,t),original);
 assert.equal(t.cash,initial);assert.equal(F.paidSponsor11(w,t),0);
 w.day=18;F.saleDay9(w);
 assert.equal(t.commerce9.deal,original);
 assert.equal(w.teams.c1.sponsor42.signed.day,18);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 const f={id:'proof',type:'euro',code:'0',stage:0,h:t.id,a:'c1'};
 F.gameSales9(w,f,t,w.teams.c1);
 assert.ok(f.sales9.sponsor42>0);
 same(f.sales9.sponsor42,F.round9(deal.variable*f.attendance/f.capacity));
 const before=t.cash;
 F.gameSales9(w,f,t,w.teams.c1);
 F.settleSponsor11(w,t,1,true);F.settleSponsor11(w,t,1,true);
 same(F.paidSponsor11(w,t),deal.deal+f.sales9.sponsor42);
 same(t.cash-before,F.paidSponsor11(w,t));
 assert.equal(w.private21.cash,privateCash);
 const wrong=structuredClone(w);
 wrong.teams.c0.sponsor42.signed.variable=-1;
 assert.equal(S.validWorld(wrong),false);
});
test('Geen automatische keuze voor de eigenaar. Prijs, risico en extra kosten van verkoop hebben afzonderlijke gevolgen',()=>{
 const {w,t}=own();
 const policy={ticket:10,pass:42,shirt:55,scarf:15,ask:0,partner:'geen',activity:'service',risk42:0};
 const [ordinary,shop,service]=F.commercial42(w,t,policy);
 assert.ok(shop.expense>ordinary.expense&&service.expense>ordinary.expense);
 assert.ok(service.hospitality>ordinary.hospitality);
 const [quiet,,extra]=F.commercial42(w,t,{...policy,pass:10000,ticket:10000});
 assert.ok(extra.net<quiet.net);
 const old=t.cash;
 F.prices9(w,t,policy);
 const cautious=F.wagePlan10(w,t);
 F.prices9(w,t,{...policy,risk42:100});
 const bold=F.wagePlan10(w,t);
 assert.ok(bold.income>cautious.income);
 assert.equal(t.cash,old);
 w.day=18;F.saleDay9(w);
 assert.equal(F.sponsor9(w,t),0);
 assert.equal(t.commerce9.activity,'service');
 assert.equal(F.guaranteedSponsor11(w,t),0);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 const wrong=structuredClone(w);
 wrong.teams.c0.fiscal42.risk=1.1;
 assert.equal(S.validWorld(wrong),false);
});
