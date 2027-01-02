import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,core_random:random}=await engine();
const same=(a,b)=>assert.ok(Math.abs(a-b)<.00101,a+' tegenover '+b);

test('Eerste raming volgt kaarten, netto handelsmarge en organisatiekosten van een gewone thuisdag',()=>{
 const w=C.createWorld('c0',23901);
 for(const t of [w.teams.c0,w.teams.c33]){
  const n=w.fixtures.filter(f=>f.h===t.id&&['league','wait'].includes(f.type)).length;
  assert.equal(n,t.division===4?1:7);
  const before=structuredClone(t),day=F.commercial42(w,t)[0],estimate=F.gatePlan41(w,t);
  assert.ok(day.gate>0&&day.expense>0&&day.turnover>0);
  assert.ok(day.hospitality>0&&day.retail>0);
  same(estimate,day.turnover+n*(day.gate+day.hospitality+day.retail-day.expense));
  assert.deepEqual(t,before);
 }
 // Keep exactly one selling date. Match its neutral demand with a real
 // sale, including pass holders, instead of duplicating the price model.
 const t=w.teams.c0,u=Object.values(w.teams).find(x=>x!==t&&!D.rivalry20(w,t.id,x.id));
 u.prestige=t.prestige;
 let key=0;
 while(random.hash('test'+key+'/'+w.seed+'/'+w.year)%27!==13)key++;
 const f={id:'test'+key,h:t.id,a:u.id,type:'league'};
 w.fixtures=[f];w.day=18;F.saleDay9(w);
 const forecast=F.gatePlan41(w,t),s=t.commerce9;
 assert.equal(s.leaguePrice41,F.ref9(t));
 assert.ok(s.members>0&&s.money>0);
 F.gameSales9(w,f,t,u);
 assert.ok(f.sales9.single>0&&f.sales9.released>0);
 same(s.leagueTrade42,f.sales9.hospitality+f.sales9.revenue-f.sales9.cost);
 same(forecast,s.leagueNet41);
 // A promotion must not rewrite the price at which the tickets were sold.
 t.division=3;t.prestige-=10;
 assert.notEqual(s.leaguePrice41,F.ref9(t));
 // An old annual statement did not include any side margin. Its original
 // price comparison must survive the handover until fresh sales open.
 w.year++;
 const admissions=forecast-s.leagueTrade42;
 t.ledger={leagueNet41:admissions,leagueDates41:1,leaguePrice41:s.leaguePrice41};
 same(F.gatePlan41(w,t),admissions*7*F.ref9(t)/s.leaguePrice41);
});

test('Geen speeldatum of inschrijving geeft geen bezoekersraming. Verlies op een thuisdag blijft zichtbaar',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 const home=w.fixtures.find(f=>f.h===t.id&&f.type==='league');
 w.fixtures=[{...home,type:'cup'},{...home,type:'euro'},{...home,withdrawn22:true}];
 assert.equal(F.gatePlan41(w,t),0);
 w.fixtures=[home];
 t.pending22=true;
 assert.equal(F.gatePlan41(w,t),0);
 delete t.pending22;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
 const initial=t.cash;
 // Neither a prohibitive tariff nor free entry covers event costs at a
 // club without a shop or catering. A working concession is tested below.
 t.facilities.commerce=0;t.absent9=['commerce'];
 for(const price of [100000,0]){
  F.prices9(w,t,{partner:'geen',ask:0,ticket:price,pass:price,shirt:30,scarf:10});
  const loss=F.gatePlan41(w,t),day=F.commercial42(w,t)[0];
  assert.ok(loss<0);
  same(loss,-day.expense);
  const b={prudent29:100,instalments:0,merit:0};
  for(const risk of [0,1]){
   t.fiscal42={year:w.year,risk};
   same(F.closingRoom41(w,t,0,0,b),100+loss);
  }
 }
 assert.equal(t.cash,initial);
});

test('Extreem hoge prijzen leveren geen extra loonruimte op. Verkochte passen worden maar één keer geteld',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 t.facilities.commerce=0;t.absent9=['commerce'];
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
 const tariffs=(ticket,pass)=>F.prices9(w,t,{partner:'geen',ask:0,ticket,pass,shirt:40,scarf:15});
 tariffs(11,60);
 const initial=F.gatePlan41(w,t),normal=F.wagePlan10(w,t).capacity,cash=t.cash;
 tariffs(100000,100000);
 assert.ok(F.gatePlan41(w,t)<0);
 assert.ok(F.wagePlan10(w,t).capacity<normal);
 assert.equal(t.cash,cash);
 tariffs(11,60);
 w.day=18;F.saleDay9(w);
 const sold=t.commerce9,paid=sold.money;
 assert.ok(paid>0);
 same(F.gatePlan41(w,t),initial);
 same(t.cash-cash,paid);
 tariffs(100000,100000);
 assert.equal(sold.pass,60);
 assert.equal(sold.money,paid);
 assert.equal(F.commercial42(w,t)[0].gate,0);
 assert.ok(F.gatePlan41(w,t)<paid);
 // The prepaid part is already in cash. Only the cost of the seven
 // home days still needs financing with no remaining matchday sales.
 same(F.closingRoom41(w,t,0,0,{prudent29:1000,instalments:0,merit:0}),
  1000-7*F.commercial42(w,t)[0].expense);
 same(t.cash-cash,paid);
});

test('Bekerpubliek maakt de gewone prognose niet onbetrouwbaar. Prijzengeld en echte afwijkingen tellen wel',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 function close(net,extra=0,cup=40){
  const club=structuredClone(t);
  club.ledger={income:500,merit:80,prizes:cup,gate:200+extra,leagueDates41:7,leagueNet41:net,
   operating:0,maintenance:0,payroll:0,interest:0,transition:0};
  club.outlook42={year:w.year,income:800};
  club.flows={sponsor20:30,event9:-50};
  club.cash=club.opening+500+80+cup+200+extra+30-50;
  F.closeBooks(club,w.year);
  same(club.ledger.other,0);
  return {book:club.ledger,plan:F.wagePlan10(w,club)};
 }
 const regular=close(150),packed=close(150,900),short=close(125),prize=close(150,0,100);
 assert.equal(regular.book.outlook42.actual,800);
 assert.equal(regular.book.outlook42.error,0);
 // The ledger uses fractional thousands. Subtracting two large closing
 // balances can introduce one binary rounding step even for € 900.000.
 const {closing:high}=packed.book,{closing:low}=regular.book;
 assert.ok(Math.abs((high-low)-900)<=Number.EPSILON*Math.max(Math.abs(high),Math.abs(low)));
 assert.equal(Math.round(high*100000)-Math.round(low*100000),90000000);
 assert.equal(packed.book.net-regular.book.net,900);
 assert.deepEqual(packed.plan.outlook,regular.plan.outlook);
 assert.equal(short.book.outlook42.error,-25);
 assert.equal(prize.book.outlook42.error,60);
 assert.ok(short.plan.outlook.confidence<regular.plan.outlook.confidence);
 assert.ok(short.plan.capacity<regular.plan.capacity);
 assert.equal(close(undefined).book.outlook42,undefined);
});

test('Dezelfde prijzen en vraag geven meer loonruimte bij lonende horeca en minder bij verlies',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c170;
 const {ticket,pass,shirt,scarf}=F.preview9(w,t);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
 const money=t.cash;
 function choice(activity,empty=false){
  F.prices9(w,t,{partner:'geen',ask:0,ticket:empty?100000:ticket,pass:empty?100000:pass,shirt,scarf,activity});
  const day=F.commercial42(w,t).find(x=>x.activity===activity);
  const gates=F.gatePlan41(w,t),salary=F.wagePlan10(w,t).capacity;
  same(gates,day.turnover+7*day.net);
  return {day,gates,salary};
 }
 const regular=choice('normal'),shop=choice('shop'),service=choice('service');
 assert.ok(service.day.expense>regular.day.expense&&shop.day.expense>regular.day.expense);
 assert.ok(service.gates>shop.gates&&shop.gates>regular.gates);
 assert.ok(service.salary>shop.salary&&shop.salary>regular.salary);
 const quiet=choice('normal',true),extra=choice('service',true);
 assert.equal(quiet.day.attendance,0);
 assert.ok(extra.gates<quiet.gates&&quiet.gates<0);
 assert.ok(extra.salary<quiet.salary);
 assert.equal(t.cash,money);
});

test('Tijdens het seizoen tellen alleen toekomstige dagen mee. Abonnement, eerdere verkoop en beker blijven uit de resterende ruimte',()=>{
 const w=C.createWorld('c0',238),t=w.teams.c0;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
 const policy={partner:'geen',ask:0,ticket:11,pass:60,shirt:40,scarf:15,activity:'service',risk42:100};
 F.prices9(w,t,policy);
 w.day=18;F.saleDay9(w);
 const s=t.commerce9;
 assert.ok(s.money>0&&s.remaining===7);
 const room=()=>F.closingRoom41(w,t,0,0,{prudent29:100,instalments:0,merit:0});
 const [first,second]=w.fixtures.filter(f=>f.h===t.id&&f.type==='league');
 const sale=f=>F.gameSales9(w,f,t,w.teams[f.a]);
 sale(first);
 const prior=s.leagueNet41,trade=s.leagueTrade42,cash=t.cash;
 assert.ok(trade>0&&s.remaining===6);
 same(trade,first.sales9.hospitality+first.sales9.revenue-first.sales9.cost);
 sale(first);
 assert.equal(s.leagueNet41,prior);
 assert.equal(t.cash,cash);
 for(const type of ['cup','euro']){
  const g={id:type,h:t.id,a:first.a,type};
  sale(g);
  assert.ok(g.sales9.hospitality>0);
  assert.equal(s.leagueNet41,prior);
  assert.equal(s.leagueTrade42,trade);
 }
 const actual=t.cash;
 F.prices9(w,t,{...policy,pass:100000,ticket:100000});
 const extra=F.commercial42(w,t)[2];
 assert.ok(extra.gate===0&&extra.hospitality>0);
 assert.equal(s.pass,policy.pass);
 same(room(),100+6*extra.net);
 assert.equal(t.cash,actual);
 // Simulate an older save just before the second home date. Its sales
 // contain no subtotal for ordinary commercial profit yet.
 delete s.leagueTrade42;s.leagueNet41=F.round9(prior-trade);
 sale(second);
 const x=second.sales9;
 same(s.leagueTrade42,trade+x.hospitality+x.revenue-x.cost);
 same(s.leagueNet41,prior+x.net+x.released+x.hospitality+x.revenue-x.cost-x.organisation);
 same(t.cash,actual+x.net+x.hospitality+x.revenue-x.cost-x.organisation);
 same(room(),100+5*F.commercial42(w,t)[2].net);
 F.endSales9(w,t);
 same(room(),100);
});

test('Een gemeten seizoen reageert op tarieven, eigen vraag en verkoopcapaciteit zonder dubbele boeking',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:100}}};
 const p={partner:'geen',ask:0,ticket:11,pass:60,shirt:40,scarf:15,activity:'shop'};
 w.year++;
 t.ledger={year:w.year-1,division:t.division,leagueNet41:300,leagueTrade42:10,leagueDates41:7,leaguePrice41:12};
 t.site37.markets=[[w.year-1,600,1000,0]];
 F.prices9(w,t,p);
 const before=t.cash,slow=F.gatePlan41(w,t);
 t.site37.markets[0][1]=100000;
 const full=F.gatePlan41(w,t);
 assert.ok(full>slow);
 F.prices9(w,t,{...p,ticket:100000,pass:100000});
 assert.ok(F.gatePlan41(w,t)<0);
 F.prices9(w,t,p);
 same(F.gatePlan41(w,t),full);
 t.site37.seats=3000;
 assert.ok(F.gatePlan41(w,t)<full);
 assert.equal(t.cash,before);
 const s=t.commerce9={year:w.year,leagueTrade42:18};
 const b=t.ledger={income:500,merit:80,prizes:40,gate:200,leagueNet41:168,leagueDates41:7,
  operating:0,maintenance:0,payroll:0,interest:0,transition:0};
 t.outlook42={year:w.year,income:818};
 t.flows={sponsor20:30,event9:-50,merch9:40,goods9:-30,catering37:8};
 t.cash=t.opening+818;
 F.closeBooks(t,w.year);
 assert.equal(b.leagueTrade42,s.leagueTrade42);
 assert.equal(b.outlook42.error,0);
 same(b.other,0);
 same(b.closing-b.opening,818);
});
