import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Count conversations before the player's first answer, including refusals
// that never get as far as a price. Keep the actual order and all decisions.
const calls=[];
globalThis.huurcontact49=(buyer,p)=>{if(buyer.id==='c26')calls.push(p.id)};
const {world_career:C,world_competitions:K,world_recruitment:R,world_licence:V,
 world_finance:F,world_deals:D,world_loans:L,core_random:r}=await engine('world/game-worker.js',undefined,src=>{
 const marker="const answer=proposal(w,buyer,p,t,2,undefined,'loan');";
 assert.equal(src.split(marker).length,2);
 return src.replace(marker,'globalThis.huurcontact49(buyer,p);'+marker);
});
const first=C.createWorld('c0',23901);
// Restrict this market to eight AI clubs and the user's club. Keep the
// original players, scouting reports, facilities and match schedule.
const ids=['c0','c26','c229','c223','c194','c163','c152','c154','c54'];
first.teams=Object.fromEntries(ids.map(id=>[id,first.teams[id]]));
first.globe20.nations={};first.free=[];
function start(){
 const w=structuredClone(first),t=w.teams.c26,o=w.teams.c229;
 const p=o.roster.find(q=>q.name==='Youssouf Legrand');
 w.day=17;t.roster.splice(4);t.cash=100;t.watch11={level:1};
 w.globe20.bills.push({year:w.year,day:125,amount:300,to:t.id,from:'c0'});
 assert.ok(p&&R.mandate14(w,t));
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(F.dueNow42(w,t),0);
 assert.ok(V.permit11(w,t,'loan',1,0).ok&&V.permit11(w,t,'loan',0,.001).ok);
 assert.equal(L.supportedOnly49(w,t),false);
 return {w,t,o,p,reach:2+Math.floor(D.staff20(t).market/34)};
}
const forecast=({w,t,p})=>F.commitment42(w,t,R.report9(w,t,p),{loan:true,share:0,fee:0}).rows[0];
function ask({w,t},{seen,pledged=[],entries=[],reverse=false,preview=false}={}){
 const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const build=R.building42(w,t,need),desk=D.loanSearch42(w);
 if(reverse)desk.offers.reverse();
 const available=new Map(desk.offers.map(x=>[x.p.id,x.p]));
 const options={seen:new Set(seen??available.keys()),pledged:new Set(pledged),choices:[],
  heldBids:0,heldPay:0,held:build?.committed||0,weeks:build?.weeks||0};
 const history={entries:structuredClone(entries)};
 const recall=[];
 if(!preview)options.recall49=supported=>{
  recall.push(supported);
  // These prior calls were made when this club needed full support.
  if(!supported)history.entries=[];
  return history;
 };
 const publicPrices=[],observed=[],budget=F.commitment42,quote=L.loanFee12,review=L.review42;
 calls.length=0;
 F.commitment42=function(world,club,player,terms){
  if(club===t&&!calls.length&&terms?.loan){
   const actual=available.get(player.id);
   assert.ok(actual&&options.seen.has(player.id)&&!options.pledged.has(player.id));
   assert.notEqual(player,actual);
   assert.deepEqual(player,R.report9(w,t,actual));
   assert.deepEqual(terms,{loan:true,share:0,fee:0});
   observed.push(player.id);
  }
  return budget.apply(this,arguments);
 };
 L.loanFee12=function(world,player,share,option,owner,club){
  if(club===t&&!calls.includes(player.id)){
   assert.equal(available.get(player.id),player,'privéprijs voor het gesprek');
   assert.ok(options.seen.has(player.id)&&!options.pledged.has(player.id));
   assert.ok(owner.roster.includes(player)&&D.listedLoan49(world,owner,player));
   assert.equal(share,1);
   assert.equal(option,false);
   assert.equal(quote.apply(this,arguments),quote(world,player,1,false,owner,t));
   publicPrices.push(player.id);
  }
  return quote.apply(this,arguments);
 };
 L.review42=function(world,owner,club,player){
  if(club===t)assert.ok(calls.includes(player.id),'inhoudelijke beoordeling voor het gesprek');
  return review.apply(this,arguments);
 };
 let bids;
 try{bids=desk.shortlist(t,depth,need,options)}
 finally{F.commitment42=budget;L.loanFee12=quote;L.review42=review}
 assert.ok(calls.every(id=>options.seen.has(id)&&!options.pledged.has(id)));
 return {bids,publicPrices,observed,recall,history:history.entries,called:[...calls]};
}

test('De latere transfertermijn verandert de zoekvolgorde bij dezelfde positieve kas en licentie',()=>{
 const a=start(),{w,t,p,reach}=a;
 const plan=forecast(a);
 assert.ok(plan.remaining&&plan.instalments===300&&plan.upside<0);
 assert.ok(L.loanPermit11(w,t,p,{fee:0,share:0}).ok);
 assert.match(L.loanPermit11(w,t,p,{fee:1,share:0}).reason,/jaarafrekening/);
 const poor=ask(a);
 assert.deepEqual(poor.recall,[true]);
 assert.deepEqual(poor.publicPrices,[]);
 assert.equal(poor.called.length,reach);
 assert.equal(poor.bids.length,0);
 assert.deepEqual(poor.history.map(row=>row[0]),poor.called);
 const reconsidered=ask(a,{entries:poor.history});
 assert.equal(reconsidered.called.length,reach);
 assert.ok(reconsidered.called.every(id=>!poor.called.includes(id)));
 w.globe20.bills.pop();
 assert.ok(forecast(a).cash>0);
 const open=ask(a,{entries:poor.history});
 assert.deepEqual(open.recall,[false]);
 assert.ok(open.publicPrices.length>reach);
 assert.equal(new Set(open.publicPrices).size,open.publicPrices.length);
 assert.equal(open.called.length,reach);
 assert.notDeepEqual(open.called,poor.called);
 assert.equal(t.cash,100);
 assert.equal(t.loanCalls49,undefined);
});

test('Een ander beschikbaar rapport, omgekeerde lijst en de vergoeding bij nul loon veranderen de drie gesprekken bij volledige steun niet',()=>{
 const a=start(),{w,t,p,o,reach}=a;
 const initial=ask(a),reverse=ask(a,{reverse:true});
 assert.equal(initial.observed.length,1);
 assert.equal(reverse.observed.length,1);
 assert.notEqual(initial.observed[0],reverse.observed[0]);
 assert.deepEqual(reverse.called,initial.called);
 assert.equal(initial.called.length,reach);
 const report=R.report9(w,t,p);
 assert.ok(!initial.called.includes(p.id));
 assert.equal(L.loanFee12(w,p,0,false,o,t),0);
 p.week17*=17;
 assert.ok(L.loanFee12(w,p,0,false,o,t)>0);
 assert.deepEqual(R.report9(w,t,p),report);
 const changed=ask(a);
 assert.deepEqual(changed.called,initial.called);
 assert.deepEqual(changed.observed,initial.observed);
 const omitted=ask(a,{pledged:[p.id]});
 assert.ok(!omitted.observed.includes(p.id));
 assert.deepEqual(omitted.called,initial.called);
});

test('Een kosteloos voorstel kan slagen na een mislukte poging, de voorspelling garandeert geen akkoord',()=>{
 const a=start(),{w,t,o,p}=a;
 const failed=[[p.id,o.id,w.day-1]];
 const seen=[p.id];
 const positive=ask(a,{seen,entries:failed});
 assert.deepEqual(positive.called,seen);
 assert.deepEqual(positive.history,failed);
 assert.equal(positive.bids.length,1);
 const [bid]=positive.bids;
 assert.ok(bid.p===p&&bid.fee===0&&bid.share===0&&!bid.option);
 p.week17*=17;
 const negative=ask(a,{seen,entries:failed});
 assert.deepEqual(negative.called,seen);
 assert.equal(negative.bids.length,0);
 assert.deepEqual(negative.history,[[p.id,o.id,w.day]]);
 const preview=ask(a,{seen,preview:true});
 assert.equal(preview.bids.length,0);
 assert.deepEqual(preview.history,[]);
 assert.deepEqual(preview.recall,[]);
 assert.equal(t.loanCalls49,undefined);
 t.watch11={level:6,ban:true};
 assert.deepEqual(ask(a,{seen}).called,[]);
 assert.ok(o.roster.includes(p)&&!t.roster.includes(p)&&!p.loan);
});

test('Een gunstige uitkomst laat betaalde huur open, ook bij een negatieve gewone prognose',()=>{
 const a=start(),{t,p,w}=a;
 t.cash=300;
 const plan=forecast(a);
 assert.ok(plan.cash<0&&plan.upside>0);
 assert.ok(L.loanPermit11(w,t,p,{fee:1,share:0}).ok);
 const search=ask(a);
 assert.equal(search.observed.length,1);
 assert.deepEqual(search.recall,[false]);
 assert.deepEqual(search.history.map(row=>row[0]),search.called.filter(id=>!search.bids.some(x=>x.p.id===id)));
});

test('De vijfde speler kan bij een wachtende club de inschrijving en daarmee de betaalruimte herstellen',()=>{
 const a=start(),{w,t,p}=a;
 t.pending22=true;t.division=4;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 assert.ok(K.registrationOpen42(w,t));
 const seen=[p.id];
 assert.ok(forecast(a).upside<0);
 assert.deepEqual(ask(a,{seen}).recall,[true]);
 t.cash=450;
 const without=F.commitment42(w,t).rows[0],withPlayer=forecast(a);
 assert.ok(without.upside<0&&withPlayer.cash>0);
 assert.ok(withPlayer.registration42.completes);
 assert.equal(Math.round((withPlayer.cash-without.cash)*1000),Math.round(withPlayer.registration42.loss*1000));
 assert.ok(L.loanPermit11(w,t,p,{fee:1,share:0}).ok);
 const possible=ask(a,{seen});
 assert.deepEqual(possible.observed,seen);
 assert.deepEqual(possible.recall,[false]);
 t.roster.pop();
 assert.equal(K.registrationGap42(w,t),2);
 const short=ask(a,{seen});
 assert.deepEqual(short.observed,[]);
 assert.deepEqual(short.recall,[false]);
 assert.ok(t.pending22&&t.cash===450);
});

test('Geen onbevestigde dekking uit een afwezige of kort gehuurde speler, noch na inschrijving',()=>{
 const a=start(),{w,t,p}=a;
 const seen=[p.id];
 const short=D.loanSearch42(w).offers.find(x=>x.p.contract===1);
 assert.ok(short);
 assert.deepEqual(ask(a,{seen:[short.p.id]}).observed,[]);
 p.suspended20=w.day+1;
 assert.deepEqual(ask(a,{seen}).observed,[]);
 delete p.suspended20;
 assert.deepEqual(ask(a,{seen,pledged:seen}).observed,[]);
 assert.deepEqual(ask(a,{seen}).observed,seen);
 w.registered42=w.year;
 assert.deepEqual(ask(a,{seen}).observed,[]);
 assert.equal(t.cash,100);
});

test('De echte marktronde onthoudt mislukte gesprekken en geeft na kasherstel de volgorde vrij',()=>{
 const a=start(),{w,t,reach}=a;
 function market(day){
  w.day=day;calls.length=0;
  const orders=R.recruitBetweenSeasons(w,r.random(r.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
  assert.equal(calls.length,reach);
  return {called:[...calls],ordered:orders.has(t)};
 }
 const firstDay=market(14);
 assert.equal(firstDay.ordered,false);
 assert.deepEqual(t.loanCalls49?.entries.map(x=>x[0]),firstDay.called);
 const second=market(15);
 assert.equal(second.ordered,false);
 assert.ok(second.called.every(id=>!firstDay.called.includes(id)));
 assert.deepEqual(t.loanCalls49.entries.map(([id,,day])=>[id,day]),
  [...firstDay.called.map(id=>[id,14]),...second.called.map(id=>[id,15])]);
 assert.equal(K.registrationGap42(w,t),1);
 t.cash+=600;
 assert.ok(forecast(a).cash>0);
 const fresh=market(16);
 assert.equal(t.loanCalls49?.supported,false);
 assert.ok(t.loanCalls49.entries.every(([id,,day])=>fresh.called.includes(id)&&day===16));
 assert.ok(t.loanCalls49.entries.length>0);
});
