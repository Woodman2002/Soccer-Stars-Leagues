import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_market:M,world_prices:P}=await engine();
const sample=C.createWorld('c0',23901);
const id='p6eu3n-3';
function start(){
 // Alleen de twee betrokken kantoren. Beide selecties en de voorwaarden
 // van de speler komen uit de startwereld. We stappen tussen beslisdagen.
 const w=structuredClone({...sample,day:7,teams:{c0:sample.teams.c0,c1:sample.teams.c1}});
 return speler(w);
}
function speler(w){
 const t=w.teams.c1,p=t.roster.find(a=>a.id===id);
 assert.equal(p.contract,1);
 return {w,t,p};
}
function plaats(action='try-sale'){
 const {w,t,p}=start();
 assert.ok(D.relations21.answer(w,t,p,action));
 assert.equal(p.available20,w.year);
 w.day=8;
 D.relations21.day(w);
 const [e]=p.life20.pacts34;
 assert.equal(e.kind,'sale');
 assert.equal(e.kept,true);
 assert.equal(e.hard,action==='yes-sale');
 assert.equal(p.mood17.promise20,undefined);
 return {w,t,p};
}
function overleg({w,t,p},dag=85){
 w.day=dag;
 const before=t.cash;
 D.planWindow20(w);
 return {kosten:Math.round((before-t.cash)*1000),duur:p.contract,dag:p.role42?.day};
}
test('Na een nagekomen verkoopafspraak mag de club vóór het eerste voorcontractvenster weer in gesprek',()=>{
 const basis=plaats(),datum=plaats('yes-sale');
 // Laat de oude loopbaanhistorie weg in beide kopieën. Het enige
 // verschil tussen de kopieën is de publicatiedatum.
 delete basis.p.life20.pacts34;
 const bron=JSON.stringify(basis.w);
 const met=speler(JSON.parse(bron)),tegen=speler(JSON.parse(bron));
 // Oude stand zonder publicatiedatum. Dezelfde toets op dezelfde dag
 // mag geen wachttijd verzinnen. De slotbespreking blijft mogelijk.
 delete tegen.p.recovery43;
 const uit=overleg(met),oud=overleg(tegen);
 assert.equal(oud.duur,1);
 assert.equal(D.listingAge43(tegen.w,tegen.t,tegen.p),0);
 assert.equal(tegen.p.available20,tegen.w.year);
 assert.equal(uit.duur,3);
 assert.equal(uit.dag,85);
 assert.equal(met.p.recovery43,undefined);
 assert.equal(met.p.available20,undefined);
 assert.equal(uit.kosten-oud.kosten,31000); // De andere verlenging is in beide gevallen gelijk.
 assert.equal(overleg(tegen,171).dag,171);
 assert.deepEqual(datum.p.recovery43,{year:1,day:7,club:'c1'});
 assert.equal(overleg(datum).duur,uit.duur);
});
test('Een tweede afspraak bewaart de eerste publicatiedag en blokkeert verlenging zolang de toezegging loopt',()=>{
 const x=plaats(),{w,t,p}=x;
 const aantal=w.globe20.activity.advertised;
 assert.equal(D.relations21.pact(w,t,p,'sale'),false);
 assert.ok(D.relations21.pact(w,t,p,'leave'));
 assert.equal(w.globe20.activity.advertised,aantal);
 assert.equal(overleg(x).duur,1);
 assert.equal(D.listingAge43(w,t,p),78);
 assert.equal(p.mood17.promise20.kind,'leave');
 assert.equal(p.available20,w.year);
});
test('Een vertrekwens of een werkelijk uitvoerbaar bod kan verlenging nog tegenhouden',()=>{
 const wil=plaats();
 Object.assign(wil.p.mood17,{state:3,request:'Transfer'});
 wil.w.day=85;
 assert.equal(D.retention20(wil.w,wil.t,wil.p).exit,true);
 assert.equal(overleg(wil).duur,1);
 assert.equal(wil.p.mood17.request,'Transfer');
 const bod=plaats(),{w,t,p}=bod,buyer=w.teams.c0;
 w.day=85;
 buyer.cash+=10000; // De vraagprijs is hoger dan de openingskas van PSV.
 const fee=P.acceptance28(w,t,p,buyer,{}).ask;
 assert.ok(M.offer(w,t.id,p.id,fee));
 assert.equal(M.activeSale42(w,t,p),true);
 assert.equal(overleg(bod).duur,1);
 assert.equal(p.available20,w.year);
 assert.equal(w.offers[0].id,id);
});
test('Geen automatische verkoopadvertentie bij huur, een getekende overstap of een eigen kantoor',()=>{
 for(const mode of ['huur','verkocht','eigenaar']){
  const {w,t,p}=start();
  if(mode==='huur')p.loan={owner:'c0',share:.5};
  if(mode==='verkocht')w.forward14=[{id,from:t.id,to:'c0',fee:4,weekly:3,years:2,signing:0,start:164}];
  if(mode==='eigenaar')w.owner21={active:t.id};
  const aantal=w.globe20.activity.advertised;
  D.relations21.pact(w,t,p,'sale');
  assert.equal(p.available20,undefined,mode);
  assert.equal(p.recovery43,undefined,mode);
  assert.equal(w.globe20.activity.advertised,aantal,mode);
 }
});
test('Oude afspraak bewijst beschikbaarheid pas op de dag van nakoming bij deze club en onder dit contract',()=>{
 const oud=plaats();
 delete oud.p.recovery43;
 function laden(wijzig){
  const x=speler(JSON.parse(JSON.stringify(oud.w)));
  wijzig(x.p.life20.pacts34[0],x.p,x.w);
  assert.equal(D.listingAge43(x.w,x.t,x.p),0);
  assert.equal(x.p.recovery43,undefined);
  return x;
 }
 assert.equal(overleg(laden(()=>{})).duur,3);
 for(const wijzig of [
  e=>e.day=85, e=>e.kept=false, e=>e.kind='leave', e=>e.club='c0',
  e=>e.year--, e=>e.season--, e=>delete e.day, e=>e.coach='me', e=>e.cancelled=true,
  e=>e.coach='andere trainer',
  (e,p)=>p.life20.pacts34.unshift({...e,day:e.day+8,kept:false}),
  (e,p,w)=>w.owner21={book:[{id:'c1',year:e.year,day:e.day+1,what:'Verkoop 100%'}]},
  (e,p)=>p.life20.events.push([e.year,e.day+1,'Terug na huur','c1',0,'c0']),
  (e,p)=>p.role42={club:'c1',year:e.year,day:e.day+1}
 ])assert.equal(overleg(laden(wijzig)).duur,1);
});
