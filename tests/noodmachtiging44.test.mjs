import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_deals:D,world_facilities:G,world_licence:V}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld(null,23901);
function fixture(id='c14',stake=51,opening=sample){
 const w=structuredClone(opening),t=w.teams[id];
 if(stake){
  const price=D.shareQuote22(w,t,stake).ask;
  assert.ok(D.payPrivate21(w,price+60,'Eerdere arbeid','c1'));
  assert.match(D.tradeOwner21(w,t,stake,price),/Je bezit nu/);
 }
 return {w,t};
}
function closing(w,t,cash=1){
 // The ordinary final staff bill is the only debit here. A recurring
 // deficiency is already under review. Until the debit the club is solvent.
 w.day=172;
 t.licence={years:1,year:w.year,shortfall:1,action:'warning'};
 t.cash=cash;
 assert.ok(Object.keys(G.buildings).every(k=>!G.saleTerms11(w,t,k)));
 w.finished=true;
 t.ledger=F.settlement(w,t);
 D.financial20(w,t);
 assert.ok(F.closed11(w,t));
 return t.cash;
}
for(const [id,balance,asset,price] of [['c14',-9,'academy',27],['c133',-12,'scouting',19]])
test('N1. '+id+' krijgt bij een nieuw tekort dezelfde afweging na voorafgaande toestemming',()=>{
 const results=[];
 for(const controlled of [false,true]){
  const {w,t}=fixture(id,controlled?51:0,id==='c133'?oudeBeginstand(23901,null):sample);
  if(controlled){
   t.cash=10000;
   assert.ok(F.budgetForecast(w,t).closing>0);
   assert.ok(G.closingMandate44(w,t,true));
   G.restructure(w,t);
   assert.equal(t.policy21.recovery44,1);
  }
  assert.equal(closing(w,t),balance);
  const own=w.private21.cash;
  G.restructure(w,t);
  assert.equal(w.private21.cash,own);
  assert.equal(t.flows.liquidation,price);
  assert.equal(t.lastSale.kind,asset);
  assert.equal(t.cash,balance+price);
  assert.equal(t.policy21?.recovery44,undefined);
  assert.equal(t.flows.principal20,undefined);
  if(controlled){
   assert.ok(w.news.some(x=>x.msg.includes('noodverkoop')&&x.msg.includes(G.buildings[asset])));
   assert.ok(w.news.some(x=>x.msg.includes('tekort is gedekt')));
  }
  results.push([t.cash,t.site37.history,t.flows]);
 }
 assert.deepEqual(results[0],results[1]);
 console.log(id,balance,asset,price,results[0][0]);
});
test('N2. Zonder toestemming, na intrekken of in een volgend jaar geen vrijwillige verkoop',()=>{
 for(const route of ['geen','ingetrokken','verlopen']){
  const {w,t}=fixture();
  if(route!=='geen')assert.ok(G.closingMandate44(w,t,true));
  if(route==='ingetrokken')assert.ok(G.closingMandate44(w,t,false));
  if(route==='verlopen'){w.year++;w.day=0;F.openBooks(t)}
  assert.equal(closing(w,t),-9);
  G.restructure(w,t);
  assert.equal(t.cash,-9);
  assert.equal(t.lastSale,undefined);
  assert.equal(G.closingMandate44(w,t,true),false);
 }
});
test('N3. Mandaat bij de eigenaar blijft geldig na laden. Andere club, minderheid en ongeldige invoer tellen niet',()=>{
 const {w,t}=fixture();
 assert.equal(G.closingMandate44(w,{...t},true),false);
 assert.equal(G.closingMandate44(w,w.teams.c0,true),false);
 assert.equal(G.closingMandate44(w,t,1),false);
 assert.equal(G.closingMandate44(w,t,true),true);
 const read=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(read));
 const saved=read.teams[t.id];
 for(const year of ['1',false,2,0,-1]){
  saved.policy21.recovery44=year;
  assert.equal(S.validWorld(read),false);
 }
 saved.policy21.recovery44=1;
 assert.ok(S.validWorld(read));
 read.finished=true;
 assert.ok(G.closingMandate44(read,saved,false));
 const small=fixture('c14',49);
 assert.equal(G.closingMandate44(small.w,small.t,true),false);
});
test('N4. Toestemming vervalt ook zonder verkoop wanneer de slotkas toereikend is',()=>{
 const {w,t}=fixture();
 assert.ok(G.closingMandate44(w,t,true));
 assert.equal(closing(w,t,10),0);
 G.restructure(w,t);
 assert.equal(t.policy21.recovery44,undefined);
 assert.equal(t.lastSale,undefined);
 assert.equal(t.cash,0);
 assert.ok(w.news.some(x=>x.msg.includes('niets verkocht')));
});
test('N5. Storting bij loonnood gaat bij beide vormen van zeggenschap ten laste van de werkelijke aandeelhouder',()=>{
 for(const stake of [0,51]){
  const {w,t}=fixture('c14',stake);
  if(!stake)D.owner21(w).investors34={[t.id]:60};
  w.day=7;t.cash=-1;t.playerDue11=5;
  const balance=()=>stake?w.private21.cash:w.owner21.investors34[t.id];
  assert.equal(balance(),60);
  if(stake){
   assert.equal(F.bridge42(w,t),false);
   assert.match(D.ownerFund21(w,t,'inject',6),/eigen vermogen/);
  }else assert.ok(F.bridge42(w,t));
  assert.equal(balance(),54);
  assert.equal(t.flows.ownerCapital21,6);
  assert.equal(t.cash,0);
  assert.equal(t.playerDue11,0);
 }
});
test('N6. Club en eigenaar krijgen dezelfde saneringsafspraak bij gelijk sponsorcontract, loon en schuld',()=>{
 const rows=[];
 for(const stake of [0,51]){
  const {w,t}=fixture('c5',stake,oudeBeginstand(23901,null));
  w.day=3;t.cash=-3;
  F.sponsorAction42(w,t,'search',null,0,!stake);
  assert.match(F.sponsorAction42(w,t,'sign',0,0,!stake),/tekent/);
  const quote=F.agree11(w,t);
  assert.ok(quote.ok);
  if(!stake)assert.equal(V.agree11(w,t).ok,false);
  const actual=stake?V.agree11(w,t,true):F.agree11(w,t,true);
  assert.deepEqual(actual,quote);
  assert.equal(t.cash,0);
  assert.equal(t.flows.principal20,3);
  assert.equal(F.agree11(w,t).ok,false);
  rows.push(actual);
 }
 assert.deepEqual(rows[1],rows[0]);
});
test('N7. Gemeentelijke veldhuur is voor dezelfde club onafhankelijk van de eigenaar',()=>{
 const rows=[];
 for(const stake of [0,51]){
  const {w,t}=fixture('c40',stake);
  delete t.site37.field44;
  F.groundYear42(w);
  const field=F.fieldUse44(w,t);
  assert.ok(field.used>0);
  rows.push(field);
 }
 assert.deepEqual(rows[1],rows[0]);
});
test('N8. Bij twee verkopen na de slotbetaling staan beide voorzieningen en verkoopprijzen in het nieuws',()=>{
 const {w,t}=fixture();
 assert.ok(G.closingMandate44(w,t,true));
 assert.equal(closing(w,t),-9);
 t.cash=-28;
 G.restructure(w,t);
 assert.equal(t.flows.liquidation,49);
 assert.equal(t.cash,21);
 const notices=w.news.filter(x=>x.msg.includes('noodverkoop'));
 assert.equal(notices.length,2);
 for(const [kind,amount] of [['academy','27.000'],['training','22.000']])
  assert.ok(notices.some(x=>x.msg.includes(G.buildings[kind])&&x.msg.includes(amount)));
});

test('N9. Hetzelfde vaste sponsorbedrag dekt de hogere loonlasten van de actuele selectie niet',()=>{
 for(const stake of [0,51]){
  const {w,t}=fixture('c5',stake);
  w.day=3;t.cash=-3;
  F.sponsorAction42(w,t,'search',null,0,!stake);
  assert.match(F.sponsorAction42(w,t,'sign',0,0,!stake),/tekent/);
  assert.equal(F.guaranteedSponsor11(w,t),218);
  const before=structuredClone([t,w.private21,w.owner21]);
  assert.equal(F.agree11(w,t).ok,false);
  const actual=stake?V.agree11(w,t,true):F.agree11(w,t,true);
  assert.equal(actual.ok,false);
  assert.deepEqual([t,w.private21,w.owner21],before);
 }
});
