import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_prices:P,world_deals:D,world_competitions:K,world_licence:V}=await engine();
const sample=C.createWorld(null,23901);
function world(d=2){
 const w=structuredClone(sample),country='Nederland';
 const tabs=[0,1,2,3,4].map(tier=>K.division(w,country,tier));
 assert.deepEqual(tabs.map(a=>a.length),[8,8,8,8,2]);
 const ids=tabs[d],teams=ids.map(id=>w.teams[id]),code=country+'/'+d;
 const ff=K.rounds(ids).flatMap((a,i)=>a.map(([h,a])=>({
   h,a,id:h+'-'+a,type:'league',code,stage:i,day:K.leagueDays[i],
   sc:ids.indexOf(h)<ids.indexOf(a)?[1,0]:[0,1]})));
 assert.equal(ff.length,56);
 w.day=153;w.registered42=w.year;w.fixtures=ff;
 return {w,country,tabs,ids,teams,ff,code};
}
const level=(w,t)=>F.wagePlan10(w,t).outlook.field49?.division;

test('Onherroepelijke rechtstreekse wissels en blijvers vóór de publicatie op dag 157',()=>{
 for(let d=0;d<4;d++){
  const {w,tabs,teams,country}=world(d),[winner,second,,mid,,,seventh,last]=teams;
  assert.equal(w.pyramid[country],undefined);
  const old=JSON.stringify(w);
  const early=F.wagePlan10(w,last);
  assert.equal(early.outlook.field49?.division,d+1);
  assert.equal(level(w,winner),Math.max(0,d-1));
  assert.equal(level(w,second),d?undefined:0);
  assert.equal(level(w,seventh),undefined);
  assert.equal(level(w,mid),d);
  if(d){assert.equal(P.promotionView42(w,winner),1);assert.equal(P.promotionView42(w,last),0)}
  assert.equal(JSON.stringify(w),old);
  const loaded=JSON.parse(old);
  assert.deepEqual(F.wagePlan10(loaded,loaded.teams[last.id]),early);
  w.pyramid[country]=tabs;
  assert.deepEqual(F.wagePlan10(w,last),early);
  assert.equal(last.division,d);
 }
});

test('Geen uitlezen van een toekomstige score. Nieuwe uitsluiting, puntenstraf of gespeelde uitslag telt op hetzelfde moment',()=>{
 const {w,ids,teams,ff}=world(),last=teams[7],seventh=teams[6];
 const reverse=ff.find(f=>f.h===last.id&&f.a===seventh.id);
 w.day=V.lastHearing45;
 assert.equal(level(w,last),undefined);
 w.day=153;
 assert.equal(level(w,last),3);
 delete reverse.sc;
 assert.equal(level(w,last),undefined);
 reverse.sc=[0,1];assert.equal(level(w,last),3);
 seventh.licence={points:7,year:w.year};
 assert.equal(level(w,last),undefined);
 assert.equal(level(w,seventh),3);
 seventh.licence.year++;
 assert.equal(level(w,last),3);
 for(const f of ff)if(f.h===ids[4]||f.a===ids[4])f.withdrawn22=true;
 teams[4].pending22=true;
 assert.equal(level(w,last),undefined);
 assert.equal(level(w,teams[4]),undefined);
 assert.equal(K.standings(w,last.country,last.division).length,7);
 for(const f of ff)delete f.withdrawn22;
 delete teams[4].pending22;
 assert.equal(level(w,last),3);
 w.reseated42=w.year;
 assert.equal(level(w,last),2);
});

test('Zelfde sportieve stand blijft onzeker tot de laatste beslissingswedstrijd',()=>{
 const {w,teams,ff,code}=world(),last=teams[7],seventh=teams[6];
 const tie=ff.find(f=>f.h===last.id&&f.a===seventh.id);
 tie.sc=[1,0];
 w.day=146;
 const key='league:'+code;
 K.resolve21(w,key,K.table(teams.map(t=>t.id),ff,w.teams,true,w.year),
  [1,2,3,4,5,6,7],[148,153,157],{type:'decider',source:'league',code},ff);
 assert.ok(w.tie21[key].frontier.length);
 w.day=148;
 assert.equal(level(w,last),undefined);
 assert.equal(level(w,seventh),undefined);
 const game=w.fixtures.find(f=>f.tie21===key);
 assert.ok(game);
 game.winner=last.id;game.sc=game.h===last.id?[2,1]:[1,2];
 K.settle21(w);
 assert.equal(level(w,last),undefined);
 assert.equal(level(w,seventh),3);
 assert.equal(K.standings(w,last.country,2)[7].id,seventh.id);
});

test('Volledige zekerheid na laatste zitting mag ook met een nog open duel elders',()=>{
 const {w,teams,ff}=world(),last=teams[7];
 w.day=V.lastHearing45+1;
 const game=ff.find(f=>f.day===146&&f.h!==last.id&&f.a!==last.id);
 delete game.sc;
 assert.equal(level(w,last),3);
 w.day=V.lastHearing45;
 assert.equal(level(w,last),undefined);
});

test('De wachtcompetitie vereist twee deelnemers en een besliste eindrang',()=>{
 const {w,tabs,teams,country}=world(3),last=teams[7];
 const [a,b]=tabs[4].map(id=>w.teams[id]);
 assert.equal(level(w,last),4);
 b.pending22=true;
 assert.equal(level(w,last),3);assert.equal(level(w,a),4);
 assert.equal(P.promotionView42(w,a),0);
 delete b.pending22;
 const first={id:'w0',day:153,type:'wait',code:country,stage:0,h:a.id,a:b.id,sc:[5,0]};
 const second={id:'w1',day:157,type:'wait',code:country,stage:1,h:b.id,a:a.id,leg:'w0'};
 w.fixtures.push(first,second);
 assert.equal(level(w,a),undefined);
 assert.equal(level(w,b),undefined);
 w.day=157;second.sc=[1,0];second.winner=a.id;
 assert.equal(level(w,a),3);
 assert.equal(P.promotionView42(w,a),1);
 assert.equal(level(w,b),undefined);
 second.withdrawn22=true;
 assert.equal(level(w,a),undefined);
});

test('Geen verwisseling van poulewinst en winnen van één wachtwedstrijd',()=>{
 const {w,tabs,teams,country}=world(3);
 const [a,b]=tabs[4].map(id=>w.teams[id]),c=teams[0];c.division=4;
 const ids=[a.id,b.id,c.id];
 const ff=K.rounds(ids).flatMap((r,i)=>r.map(([h,a])=>({
  type:'wait',code:country,stage:i,pool21:true,day:K.leagueDays[i],h,a,
  sc:ids.indexOf(h)<ids.indexOf(a)?[1,0]:[0,1]})));
 w.fixtures=ff;
 assert.equal(level(w,a),3);assert.equal(level(w,b),undefined);assert.equal(level(w,c),4);
 for(const f of ff)f.sc=[0,0];
 assert.equal(level(w,a),undefined);
});

test('Bank, loonclausule en verkoop gebruiken de klasse die zonder play-off al vaststaat',()=>{
 const {w,tabs,country,teams}=world(2),winner=teams[0],last=teams[7];
 const p=last.roster.find(p=>p.contract>1);
 assert.ok(p);
 p.terms20={...p.terms20,adjust:true};
 last.cash=winner.cash=50000;
 const annual=F.commitment42(w,last),loan=F.credit9(w,last),up=F.credit9(w,winner);
 assert.equal(annual.outlook.field49?.division,3);
 assert.equal(D.saleWeek49(w,last,p,annual.outlook.field49.division),F.levelPay49(p.week17,2,3));
 assert.ok(annual.rows[1].level49.count>0);
 w.pyramid[country]=tabs;
 assert.deepEqual(F.commitment42(w,last),annual);
 assert.deepEqual(F.credit9(w,last),loan);
 assert.deepEqual(F.credit9(w,winner),up);
});

test('De late begroting gebruikt dezelfde wedstrijdindex, wisselende standen worden niet gecachet',()=>{
 const {w,teams,ff}=world(),last=teams[7];
 let all=0;
 w.fixtures=new Proxy(ff,{get(target,key,receiver){
  if(key===Symbol.iterator)all++;
  return Reflect.get(target,key,receiver);
 }});
 for(let i=0;i<30;i++)assert.equal(F.sportingLevel49(w,last),3);
 assert.equal(all,1);
 teams[6].licence={year:w.year,points:7};
 assert.equal(F.sportingLevel49(w,last),null);
 assert.equal(all,1);
});

test('Een dunbezette degradant taxeert dezelfde loonbesparing vóór en na publicatie',()=>{
 const {w,tabs,country,teams}=world(3),t=teams[7],p=t.roster[1],buyer=w.teams.c10;
 t.cash=100;t.roster=t.roster.slice(0,5);
 for(const q of t.roster){
  q.contract=2;delete q.available20;delete q.exit20;delete q.terms20;delete q.joined17;
  if(q!==p)q.joined17=w.year;
  q.power=q.aim=q.stamina=q.mass=q===p?58:32;
 }
 Object.assign(t.board20,{ambition:0,patience:.1,risk:0,finance:.3});
 p.week17=50;
 t.flows.playerCost11=F.signedPayroll43(w,t,w.day,D.portion11(w));
 const report={};
 D.listForRecovery11(w,t,report);
 assert.ok(report.shortfall>0);assert.equal(p.available20,w.year);
 const view=P.position(w,t,p);
 assert.ok(view.listed&&view.starter);
 const estimate=()=>P.terms28(w,t,p,0,buyer,view).ask;
 const fee=estimate();
 const slots=new Map([[p.id,{buyer,best:{p,fee,deal:{options20:{}}}}]]);
 assert.equal(D.releaseRisk42(w,t,p).available,4);
 assert.equal(D.combinedSale42(w,t,p,slots),true);
 w.pyramid[country]=tabs;
 assert.equal(estimate(),fee);
 assert.equal(D.combinedSale42(w,t,p,slots),true);
 // The other four players already start. None can count as a replacement.
 assert.equal(P.terms28(w,t,p,0,buyer,{...view,shortfall49:0}).ask,fee);
});

test('Geen begroting op basis van een vervallen nacompetitieduel of oude licentie',()=>{
 const {w,tabs,country,teams}=world();
 const host=teams[6],runner=w.teams[tabs[3][1]];
 assert.equal(level(w,host),undefined);
 host.licence={year:w.year-1,action:'drop',points:6};
 assert.equal(level(w,host),undefined);
 w.pyramid[country]=tabs;
 const game={type:'playoff',code:country,stage:2,h:host.id,a:runner.id,day:161};
 w.fixtures.push(game);
 assert.equal(level(w,host),undefined);assert.equal(level(w,runner),undefined);
 game.winner=runner.id;
 assert.equal(level(w,host),3);assert.equal(level(w,runner),2);
 assert.equal(P.promotionView42(w,runner),1);
 game.withdrawn22=true;
 assert.equal(P.promotionView42(w,runner),0);
 assert.equal(level(w,host),2);assert.equal(level(w,runner),3);
 host.withdrawn22=w.year;
 assert.equal(level(w,host),undefined);
});

test('Met een inzetbare reserve telt het ongedekte deel van het loon al mee vóór de trekking',()=>{
 const {w,tabs,country,teams}=world(3),t=teams[7],p=t.roster[1],buyer=w.teams.c10;
 assert.ok(t.roster.length>=6);
 for(const q of t.roster){
  q.contract=2;delete q.available20;delete q.exit20;delete q.terms20;delete q.joined17;
  q.power=q.aim=q.stamina=q.mass=q===p?58:32;
 }
 t.cash=100;p.week17=50;p.available20=w.year;
 const view=P.position(w,t,p);
 assert.ok(view.listed&&view.starter);
 const estimate=()=>P.terms28(w,t,p,0,buyer,view).ask;
 const early=estimate();
 assert.ok(F.commitment42(w,t).rows[1].cash<0);
 assert.ok(P.terms28(w,t,p,0,buyer,{...view,shortfall49:0}).ask>early);
 w.pyramid[country]=tabs;
 assert.equal(estimate(),early);
});

test('Een dreigende degradatie-play-off laat alleen behoud of terugval toe',()=>{
 const {w,tabs,teams,country,ff}=world(2),challenger=teams[1],host=teams[6];
 const seller=teams[3],p=seller.roster[0];
 delete p.exit20;delete p.terms20;
 const fee=(t,extra)=>P.acceptance28(w,seller,p,t,{flags:{extra}},{floor:100,ask:125}).min;
 w.day=V.lastHearing45;
 const final=ff.filter(f=>f.day>w.day).map(f=>[f,f.sc]);
 for(const [f] of final)delete f.sc;
 assert.ok(P.promotionView42(w,host)>0);
 for(const [f,sc] of final)f.sc=sc;
 w.day=153;
 assert.equal(level(w,host),undefined);
 assert.equal(P.promotionView42(w,host),0);
 assert.equal(fee(host,500),fee(host,0));
 assert.ok(fee(challenger,500)<fee(challenger,0));
 const chance=P.promotionView42(w,challenger);
 assert.ok(chance>0&&chance<1);
 w.pyramid[country]=tabs;
 const game={type:'playoff',code:country,stage:1,h:tabs[1][6],a:challenger.id,day:161};
 w.fixtures.push(game);
 assert.equal(P.promotionView42(w,host),0);
 assert.equal(P.promotionView42(w,challenger),chance);
 game.winner=game.a;
 assert.equal(P.promotionView42(w,challenger),1);
});
