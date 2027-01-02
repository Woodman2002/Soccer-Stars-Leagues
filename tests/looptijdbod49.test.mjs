import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_recruitment:R,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);
function start(day=0){
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=day;
 return {w,t};
}
function offer({w,t},{id='a',owner='free',fee=0,sign=0,weekly=1,years=2,split=false,due=w.day,adjust=false}={}){
 (w.tenders28??=[]).push({buyer:t.id,owner,id,fee,year:w.year,due,until:due,deal:{weekly,years,fee:sign,options20:{split,adjust}}});
}
function check({w,t},season,cost,{opening=false,division=t.division}={}){
 const before=JSON.stringify([w.tenders28,w.crossBids42,w.preBids42,t.cash,w.globe20.bills]);
 const a=F.liveOffers44(w,t,null,true);
 const ok=cash=>{
  const rows=Array.from({length:Math.max(2,season+1)},(_,i)=>({year:w.year+i,remaining:!i,cash:!opening&&i===season?cash:10000,
   dayOne44:opening&&i===season?cash:10000}));
  const plan={rows,ok:true,years:season,today:10000,outlook:{field49:{division}}};
  return Number.isFinite(R.funding42(w,t,null,{},a.held,a.heldPay,plan,a.futurePay,a.heldLater,a.delayedPay,a.school,a.schedule49));
 };
 assert.equal(ok(cost),true,'Precies dekking op € '+(cost*1000).toFixed(2));
 assert.equal(ok(cost-.001),false,'Eén euro tekort bij € '+(cost*1000).toFixed(2));
 assert.equal(JSON.stringify([w.tenders28,w.crossBids42,w.preBids42,t.cash,w.globe20.bills]),before);
}
test('Bij gelijktijdige aanvaarding koopt hetzelfde geld niet twee seizoenen loon',()=>{
 const x=start();offer(x,{years:3});
 for(const [season,cost] of [[0,52],[1,104],[2,156],[3,156]])check(x,season,cost);
});
test('Een eenjarig bod halverwege het jaar behoudt alleen het loon vanaf ondertekening',()=>{
 const x=start(99);offer(x,{years:1,due:100});
 for(const i of [0,1,2])check(x,i,52*(1-D.portion11(x.w,100)));
});
test('Twee open aanbiedingen met een restanttermijn houden loon en dag 1 uit elkaar',()=>{
 const x=start(23),{w}=x;
 offer(x,{id:'eerste',owner:'c21',fee:154,sign:1,weekly:.496,years:4,split:true});
 offer(x,{id:'tweede',owner:'c29',fee:56,sign:1,weekly:.46,years:2});
 const current=(.496+.46)*52*(1-D.portion11(w));
 check(x,0,135+current);
 check(x,1,212+current,{opening:true});
 check(x,1,212+current+52*(.496+.46));
 check(x,2,212+current+52*(2*.496+.46));
});
test('Uitgesteld bod begint op dag 164. De eerste volledige contractjaren komen daar nog bij',()=>{
 const x=start(100);
 offer(x,{owner:'c29',fee:6,weekly:1,years:1,due:102});
 const first=6+52*(1-D.portion11(x.w,164));
 check(x,0,first);check(x,1,first+52);check(x,2,first+52);
});
test('Alternatieven voor één speler reserveren per betaaldatum maximaal één pakket',()=>{
 const x=start(100),{w,t}=x;
 offer(x,{owner:'c29',fee:80,sign:4,weekly:1,years:2,due:102});
 w.preBids42=[{id:'a',year:w.year,to:t.id,due:102,sign:6,weekly:2,years:3}];
 const first=84+52*(1-D.portion11(w,164));
 check(x,0,first);check(x,1,Math.max(first+52,6+104));
 check(x,2,Math.max(first+104,6+208));check(x,3,6+312);
});
test('Buitenlandse seizoenhuur stopt bij de zomer. De afgesproken loondeling staat al in het bod',()=>{
 const x=start(2),{w,t}=x;
 w.crossBids42=[{id:'b',to:t.id,year:w.year,due:4,fee:6,weekly:.25,sign:0,years:1,loan:true,share:.5}];
 const total=6+.25*52*(1-D.portion11(w,4));
 check(x,0,total);check(x,1,total);check(x,2,total);
});
test('Een waargenomen divisiewissel raakt uitsluitend het aanpasbare deel',()=>{
 const x=start(),{t}=x;
 assert.ok(t.division>0);
 offer(x,{id:'a',years:3,weekly:1,adjust:true});
 offer(x,{id:'b',years:2,weekly:1});
 check(x,1,104+52*2.12,{division:t.division-1});
 check(x,2,104+52*2.76,{division:t.division+1});
 check(x,2,104+52*3);
});
test('Bij een eigen jeugdvoorstel tellen het tekengeld, de beslisdatum en de afgesproken jaren. Het bod van een ander blijft privé',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c95,s=w.teams.c98;
 w.day=1;C.academy14.open(w);
 t.cash=2479;s.cash=1720;w.day=20;
 const p=T.list(w,t).find(a=>a.id==='p1gmrbub-1');
 assert.equal(T.offer(w,s,t,p,5.986,2,true),'');
 assert.equal(T.offer(w,t,t,p,5.75,2,true),'');
 const a=F.liveOffers44(w,t,null,true),own=p.race29.offers.find(x=>x.club===t.id);
 const cost=own.fee+5.75*52*(1-D.portion11(w,p.race29.due));
 check({w,t},0,cost);check({w,t},1,cost+52*5.75);check({w,t},2,cost+52*5.75);
 const other=p.race29.offers.find(x=>x.club===s.id);
 other.weekly=9;other.fee=99;other.years=4;
 assert.deepEqual(F.liveOffers44(w,t,null,true),a);
 assert.equal(F.liveOffers44(w,t,p.id,true).schedule49,undefined);
});
test('Een ingetrokken, afgewezen of verlopen bod en bedragen van een ander kantoor belasten de reservering niet',()=>{
 const {w,t}=start(10);w.club=t.id;w.unemployed20=null;
 w.offers=[
  {id:'a',bid:31,signing:1,week17:1,years:2,due:11,owner:'c8',expires:12,flags:{split:true},state:'open'},
  {id:'b',bid:50,signing:0,week17:2,years:3,due:10,owner:'c9',expires:10,state:'counter'},
  {id:'c',bid:50,signing:0,week17:2,years:3,due:9,owner:'c9',expires:9,state:'open'}
 ];
 w.crossBids42=[{id:'d',to:'c8',year:w.year,due:10,fee:6,weekly:3,sign:1,years:3}];
 const first=17+52*(1-D.portion11(w,11));
 check({w,t},0,first);check({w,t},1,first+15+52);
 w.offers.shift();
 assert.equal(F.liveOffers44(w,t,null,true).schedule49,undefined);
});
function shorter(bill){
 const w=structuredClone(sample),t=w.teams.c31;
 const p={id:'basisspeler',power:74,mass:74,aim:74,stamina:74,age:26,profile:'Anker',fit:100,confidence:90,contract:1,week17:.4,potential:74};
 const terms={willing:true,years:1,weekly:.4,fee:0,role:7,options20:{}},fee=200;
 for(const other of t.roster){other.contract=1;other.week17=.1;delete other.terms20}
 const plan=()=>F.commitment42(w,t,p,{...terms,fee},undefined,2);
 const grade=()=>R.strategy42(w,t,p,R.recruitmentNeed(t,R.view14(w,t)),34,{deal:terms,fee,now:fee,...F.liveOffers44(w,t,null,true)});
 const weekly=20;
 t.cash=10000;
 if(bill){
  w.globe20.bills.push({year:2,day:1,to:t.id,from:'c0',amount:1200});
  t.cash=t.cash-plan().rows[1].dayOne44+52*weekly-100;
 }else t.cash=t.cash-plan().rows[2].cash+156*weekly-100;
 const baseline=grade();
 offer({w,t},{years:1,weekly});
 return {w,t,plan,grade,baseline};
}
test('Na een éénjarig nieuw contract blijft een derde loonjaar van een andere offerte een risico',()=>{
 const {w,t,plan,grade}=shorter(false),before=t.cash;
 assert.equal(plan().rows[2].cash,3020);
 const short=grade();w.tenders28.at(-1).deal.years=3;
 const long=grade();
 assert.equal(short.exposed,0);assert.equal(long.exposed,100);
 assert.ok(Number.isFinite(long.score)&&long.score<short.score);
 assert.equal(long.sport,short.sport);assert.equal(t.cash,before);
});
test('Een open bod zonder termijn kan de dekking voor een eerdere factuur op dag 1 verkleinen',()=>{
 const {w,t,plan,grade,baseline}=shorter(true),before=t.cash;
 const row=plan().rows[1];
 assert.equal(row.dayOne44,940);assert.ok(row.cash>1040);
 const risk=grade();
 assert.equal(risk.exposed,100);assert.ok(Number.isFinite(risk.score)&&risk.score<baseline.score);
 assert.equal(t.cash,before);assert.equal(w.globe20.bills.at(-1).amount,1200);
});
