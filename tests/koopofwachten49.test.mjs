import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const api=await engine(undefined,undefined,code=>{
 const anchor='saleGroup49,optionStarter49,roster42,';
 assert.equal(code.split(anchor).length,2);
 return code.replace(anchor,'nextJob49,sameOpening49,'+anchor);
});
const {world_recruitment:R,world_market:M,world_deals:D,world_prices:P}=api;
const sample=oudeBeginstand(23901,'c203');
function setup(){
 const w=structuredClone(sample);
 w.day=97;
 const s=w.teams.c203,t=w.teams.c23,p=s.roster.find(a=>a.id==='pgc49cr-3');
 const need=R.recruitmentNeed(t,R.view14(w,t)),report=R.report9(w,t,p);
 const same=()=>R.sameOpening49(w,t,report);
 const sporting=()=>R.nextJob49(w,t,report,need,same()).sport;
 const candidate=()=>R.preCandidate42(w,t,s,p,report,need);
 return {w,s,t,p,need,report,same,sporting,candidate};
}

test('K1 · een gespeelde wedstrijd, een eerdere speeldag en een interland geven de koop geen voorsprong',()=>{
 const {w,s,t,same,sporting}=setup();
 const transferDay=164,match={h:s.id,a:t.id,day:transferDay};
 assert.ok(M.deferred14(w,t.id));
 w.fixtures=[{...match,day:163},{...match,day:165,sc:[0,0]},
  {...match,type:'intl'},{...match,withdrawn22:true},{...match,day:undefined}];
 const future=sporting();
 assert.equal(same(),true);
 for(const day of [164,165]){
  w.fixtures=[{...match,day}];
  assert.equal(same(),false);
  assert.ok(sporting()<future);
 }
 w.day=166;
 assert.equal(same(),true);
 assert.equal(sporting(),future);
});
test('K2 · alleen een inzetbare aanwinst kan een resterend duel spelen',()=>{
 const {w,s,t,p,report,same}=setup();
 const match={h:t.id,a:s.id,day:165};
 w.fixtures=[match];
 assert.equal(same(),false);
 for(const key of ['injuredUntil','suspended20']){
  report[key]=166;
  assert.equal(same(),true);
  w.fixtures.push({...match,day:166});assert.equal(same(),false);
  w.fixtures.pop();
  delete report[key];
 }
 w.nationalCamp={end:165,members:{[p.id]:true}};
 assert.equal(same(),true);
 w.fixtures.push({...match,day:166});
 assert.equal(same(),false);
});
test('K3 · een vertrekwens verandert de ondergrens van Caen zonder extra sportieve bijdrage voor Roda',()=>{
 const {w,s,t,p,need,sporting}=setup();
 const ask=()=>P.terms28(w,s,p,0,t,P.position(w,s,p));
 const before=ask(),value=sporting();
 p.mood17.request='Transfer';
 const after=ask();
 assert.ok(after.ask<before.ask&&after.floor<before.floor);
 assert.equal(R.nextJob49(w,t,R.report9(w,t,p),need,true).sport,value);
});
test('K4 · een open optie sluit een voorcontract uit en laat de bestaande overdracht bespreekbaar',()=>{
 const {w,s,t,p,candidate,sporting}=setup();
 const {bid}=candidate(),value=sporting();
 assert.ok(M.preCheck42(w,t,s,p,bid).deal);
 p.terms20={extend:true};
 assert.equal(candidate(),undefined);
 assert.match(M.preCheck42(w,t,s,p,bid).reason,/verlengoptie/);
 assert.equal(sporting(),value);
 assert.equal(D.canRelease11(w,s,p),true);
 assert.equal(P.closed17(w,s,p,t),false);
 assert.ok(P.terms28(w,s,p,0,t,P.position(w,s,p)).ask>0);
});
test('K5 · een gelijk sportief perspectief laat koop en voorcontract hun eigen prijs en ingangsdatum houden',()=>{
 const {w,s,t,p,need,report,same,candidate}=setup();
 const {bid,fit}=candidate(),{deal}=M.preCheck42(w,t,s,p,bid);
 const job=R.nextJob49(w,t,report,need,same());
 const grade=offer=>R.strategy42(w,t,report,job.next,job.sport,{deal,...offer});
 const pre=grade({fee:0,start:173,summer42:true});
 const paid=grade({fee:40,start:164});
 assert.equal(pre.score,fit);
 assert.equal(paid.sport,pre.sport);
 assert.ok(paid.score>0&&paid.score<pre.score);
 assert.ok(paid.weeks>pre.weeks);
 assert.ok(Math.abs((paid.cost-pre.cost)-40-(paid.weeks-pre.weeks)*deal.weekly)<1e-8);
});
test('K6 · een speler kan een geldig bod aannemen zonder rivalen en voor dezelfde rol afwachten bij andere belangstelling',()=>{
 for(const rivals of [false,true]){
  const {w,s,t,p}=setup();
  p.mood17.recent=[1];
  for(const q of t.roster.filter(q=>q.contract===1).slice(0,5))q.contract=2;
  for(const q of t.roster)q.mood17.role=7;
  if(rivals)w.follow28={[p.id]:{c12:125,c25:125,c31:130}};
  const bid={years:2,role:5,weekly:.873,sign:9},balance=t.cash;
  const answer=M.preBid42(w,t,s,p,bid);
  assert.ok(answer.deal,answer.reason);
  w.day=answer.due;
  const result=M.resolvePre42(w).get(p.id);
  assert.equal(result.contacts,rivals?3:0);
  assert.equal(result.choice,rivals?'wait':'move');
  assert.equal(M.agreement14(w,p)?.to,rivals?undefined:t.id);
  assert.equal(t.cash,rivals?balance:balance-bid.sign);
  assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 }
});

// Both options pass through the real buyer. The probe reads amounts and
// decisions and always returns the worker's own value, including refusals.
function prices(day,asked=false,caseName='',human=false){
 const {w,s,t,p}=setup();
 w.day=day;
 // The old fixture has the human at Caen. Only the AI seller can
 // communicate a revised demand without the user naming a price.
 if(!human)w.unemployed20={year:w.year};
 assert.equal(D.controls42(w,s),human);
 w.teams={[s.id]:s,[t.id]:t};
 w.globe20.nations={};w.free=[];w.fixtures=[];
 t.cash=10000;t.roster.splice(5);
 p.available20=w.year;
 w.follow28={[p.id]:{[t.id]:172}};
 if(asked)p.mood17.request='Transfer';
 if(caseName==='optie')p.terms20={extend:true};
 if(caseName==='wedstrijd')w.fixtures.push({day:170,type:'league',h:t.id,a:s.id});
 const rows={},original=R.strategy42;
 R.strategy42=function(w,buyer,report,need,sport,offer){
  const grade=original.apply(this,arguments);
  if(buyer===t&&report.id===p.id){
   const key=offer.summer42?'summer':'paid';
   rows[key]??={sport,fee:offer.fee,cost:grade.cost,score:grade.score};
  }
  return grade;
 };
 try{R.recruitBetweenSeasons(w,()=>.001,true)}finally{R.strategy42=original}
 return rows;
}
test('K7 · bij een echte zoekronde wordt de vertrekwens niet dubbel beloond',()=>{
 for(const day of [17,169]){
  const open=prices(day),asking=prices(day,true);
  assert.ok(open.paid.fee>asking.paid.fee&&asking.paid.fee>0);
  assert.equal(open.paid.sport,asking.paid.sport);
  for(const x of [open,asking]){
   if(day===17){assert.ok(!x.summer);continue}
   assert.equal(x.summer.sport,x.paid.sport);
   assert.ok(x.summer.cost<x.paid.cost&&x.summer.score>x.paid.score);
  }
 }
});
test('K8 · voorcontract vervalt door optie, koop kan sportief zwaarder wegen bij een resterend duel',()=>{
 const option=prices(169,false,'optie'),normal=prices(169),game=prices(169,false,'wedstrijd');
 assert.equal(option.summer,undefined);
 assert.ok(option.paid.fee>normal.paid.fee);
 assert.equal(option.paid.sport,normal.paid.sport);
 assert.ok(game.paid.sport>game.summer.sport);
});

test('K9 · de koper verzint geen vraagprijs als de trainer van Caen er geen noemt',()=>{
 for(const day of [17,169]){
  const ordinary=prices(day,false,'',true);
  const leaving=prices(day,true,'',true);
  assert.ok(ordinary.paid.fee>0);
  assert.equal(ordinary.paid.fee,leaving.paid.fee);
  assert.equal(ordinary.paid.sport,leaving.paid.sport);
  assert.notEqual(ordinary.paid.fee,prices(day).paid.fee);
 }
 const option=prices(169,false,'optie',true);
 assert.equal(option.summer,undefined);
 assert.ok(prices(169,false,'',true).summer);
});
