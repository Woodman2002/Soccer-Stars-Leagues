import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,world_licence:V}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld(null,23901);
const money=F.round9;

function fixture(id='c232',owner=false){
 const w=structuredClone(sample),t=w.teams[id];
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price+60,'Eerdere arbeid','c1'));
  assert.match(D.tradeOwner21(w,t,51,price),/Je bezit nu/);
 }
 assert.equal(!!F.human9(w,t),owner);
 t.cash=-1;
 const quote=G.saleTerms11(w,t,'stand');
 assert.ok(quote&&quote.exit44>0);
 assert.ok(G.emergencySale(w,t,'stand'));
 t.cash=10000;
 const exit=G.serviceTerms44(w,t);
 assert.equal(exit.reason,'');
 assert.equal(exit.fee,quote.exit44);
 return {w,t,quote,exit};
}

test('Bij opening kan het bestuur één dienstjaar ineens betalen. Geen besparing op dit slot, wel één vervallen dienst per volgend jaar',()=>{
 for(const id of ['c232','c271','c26']){
  const {w,t,quote,exit}=fixture(id);
  const old=F.settlement(w,t),plan=F.budgetForecast(w,t);
  const before=F.commitment42(w,t);
  const right=quote.sale,opening=t.cash;
  assert.equal(quote.exit44,exit.remaining);
  assert.ok(G.openingService49(w,t));
  assert.equal(money(opening-t.cash),exit.fee);
  assert.equal(t.flows.serviceExit44,exit.fee);
  assert.equal(t.flows.clubEvents,-exit.fee);
  assert.equal(t.site37.right42,right);
  assert.equal(t.site37.rent42,money(.055*right));
  assert.equal(G.seats(t),3000);
  assert.equal(money(old.maintenance-F.settlement(w,t).maintenance),exit.saving);
  assert.equal(F.budgetForecast(w,t).prudent29,plan.prudent29);
  const after=F.commitment42(w,t);
  assert.equal(after.rows[0].cash,before.rows[0].cash);
  assert.equal(money(after.rows[1].cash-before.rows[1].cash),exit.saving);
  assert.equal(G.openingService49(w,t),false);
  const loaded=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(loaded));
  const club=loaded.teams[id];
  assert.equal(G.openingService49(loaded,club),false);
  assert.equal(G.endService44(loaded,club),false);
  assert.equal(club.cash,t.cash);
  assert.equal(club.site37.history.filter(x=>x[2]==='service').length,1);
 }
});

test('De eigenaar kiest zelf, een geldig oud contract zonder afkooprecht blijft ongewijzigd',()=>{
 const {w,t}=fixture('c232',true);
 const cash=t.cash;
 assert.equal(G.openingService49(w,t),false);
 assert.equal(t.cash,cash);
 assert.ok(G.endService44(w,t));
 const old=fixture();
 delete old.t.site37.exit44;
 assert.equal(G.openingService49(old.w,old.t),false);
 assert.equal(old.t.site37.rent42,old.quote.rent42);
 assert.equal(old.t.flows.serviceExit44,undefined);
});

test('Geen afkoop bij loonachterstand, toezicht, eerdere factuur, te weinig reserve of een al verstreken openingsdag',()=>{
 for(const key of ['arrears','ban','bill','cash','passed']){
  const {w,t,quote,exit}=fixture();
  if(key==='arrears')t.playerDue11=.001;
  if(key==='ban')t.watch11={level:5};
  if(key==='bill')w.globe20.bills=[{year:w.year,day:1,to:t.id,from:'c0',name:'Termijn',amount:t.cash}];
  if(key==='cash')t.cash=exit.fee+F.shortTerm42(w,t).total+F.reserved44(w,t)+.001;
  if(key==='passed')w.day=1;
  const opening=t.cash,prior=JSON.stringify(t.site37);
  assert.equal(G.openingService49(w,t),false,key);
  assert.equal(t.cash,opening,key);
  assert.equal(JSON.stringify(t.site37),prior,key);
  assert.equal(t.site37.rent42,quote.rent42,key);
  assert.equal(t.flows.serviceExit44,undefined,key);
 }
});

test('Snelle dagverwerking bespreekt het recht één keer voordat de markt het geld kan besteden',()=>{
 const {w,t,exit}=fixture();
 const run=G.openingService49,rows=[];
 G.openingService49=function(w,c){
  const paid=run.apply(this,arguments);
  if(c===t)rows.push({day:w.day,paid,amount:c.flows.serviceExit44});
  return paid;
 };
 try{
  C.advance(w,{until:0,stop:false});
  assert.equal(w.day,1);
  assert.deepEqual(rows,[{day:0,paid:true,amount:exit.fee}]);
  assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 }finally{G.openingService49=run}
});
