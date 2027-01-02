import {voorDuurEnClubs49,voorClubwissels49} from './clubstart49.mjs';
import {voorKasduur49} from './startkas49.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {data_clubs:K,world_career:C,world_finance:F,world_deals:D,world_coach_finance:I,world_recruitment:R}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
// Het bod van € 25.522 aan MVV hoort bij de markt waarop de oorspronkelijke pauzes zijn gemeten.
const sample=oudeBeginstand(23901,null);
const eur=x=>Math.round(x*1000);
function copy(owner=true,funded=true,opening=sample,id='c32'){
 const w=structuredClone(opening),t=w.teams[id];
 if(owner){
  const price=D.shareQuote22(w,t,51).ask;
  assert.ok(D.payPrivate21(w,price,'Opgebouwde spaarrekening','c1'));
  assert.match(D.tradeOwner21(w,t,51,price),/51%/);
  assert.ok(F.human9(w,t));
 }
 if(funded)for(const country of ['België','Frankrijk'])assert.ok(I.direct44(w,country,500));
 w.day=2;
 return {w,t};
}
function run(w,single,stop=true){
 // Isolate the agenda and existing contract prices from unrelated
 // recruitment. Keep the actual day preparation, financing and wages.
 const recruit=R.recruitBetweenSeasons;
 R.recruitBetweenSeasons=()=>[];
 try{C.advance(w,{until:w.day,stop,single})}finally{R.recruitBetweenSeasons=recruit}
}
test('Mgr1. De eigenaar kan tijdig tekenen vóór dezelfde eerste loonronde als het bestuur',()=>{
 const rows=[];
 for(const controlled of [false,true]){
  const {w,t}=copy(controlled);
  F.mediaDay44(w);
  const a=t.media44,key=F.mediaKey44(a),cash=t.cash;
  assert.equal(a.status,'held');
  assert.equal(t.flows.investor,undefined);
  assert.equal(F.decideMedia44(w,t,true,key,controlled),false);
  if(controlled)assert.ok(F.decideMedia44(w,t,true,key));
  w.day=3;
  F.mediaDay44(w);
  assert.equal(a.status,'signed');
  assert.equal(a.day,controlled?2:3);
  assert.equal(t.flows.investor,a.advance);
  assert.equal(F.decideMedia44(w,t,true,key,!controlled),false);
  F.month11(w,1/52);D.payroll21(w,1/52,t);
  assert.equal(t.playerDue11||0,0);
  assert.equal(t.salaryDue22||0,0);
  rows.push({cash:eur(cash),advance:eur(a.advance),rights:eur(a.base),after:eur(t.cash)});
 }
 console.log('MVV Maastricht',rows);
 assert.deepEqual(rows[1],rows[0]);
});
test('Mgr2. Aanvaarden en weigeren op dag 2 blijven geldig na laden, een eerdere ondertekening niet',()=>{
 for(const yes of [true,false]){
  const {w,t}=copy();
  F.mediaDay44(w);
  const a=t.media44,key=F.mediaKey44(a),cash=t.cash,balance=I.funds44(w)[a.country];
  w.day=1;
  assert.equal(F.decideMedia44(w,t,yes,key),false);
  w.day=2;
  assert.ok(F.decideMedia44(w,t,yes,key));
  assert.equal(eur(t.cash-cash),yes?eur(a.advance):0);
  assert.equal(eur(I.funds44(w)[a.country]-balance),yes?0:eur(a.advance));
  const read=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(read));
  const reopened=read.teams[t.id];
  assert.equal(F.decideMedia44(read,reopened,!yes,key),false);
  reopened.media44.day=1;
  assert.equal(S.validWorld(read),false);
 }
});
for(const [d,single] of [[2,false],[10,true]])test('Mgr3. Beslispauze op dag '+d+' gebeurt eenmaal, ook zonder trainerstaak',()=>{
 const {w,t}=copy();
 if(d===10){F.mediaDay44(w);w.day=10}
 run(w,single);
 assert.equal(t.media44?.status,'held');
 assert.equal(w.day,d);
 assert.equal(w.prepared,d);
 assert.ok(w.news.some(x=>x.msg.includes('mediarechten')&&x.msg.includes(t.name)&&x.msg.includes('dag 10')));
 // An unchanged answer may be left open. The next click must proceed.
 run(w,single);
 assert.equal(w.day,d+1);
 if(d===10){
  F.mediaDay44(w);
  assert.equal(t.media44.status,'expired');
  assert.equal(t.flows.investor,undefined);
 }
});
test('Mgr4. Geen pauze zonder aanbieding of zonder verzoek om kalenderstops',()=>{
 for(const funded of [false,true]){
  const {w,t}=copy(true,funded);
  run(w,true,!funded);
  assert.equal(!!t.media44,funded);
  assert.equal(w.day,3);
 }
});
test('Mgr5. Beide bevoegde partijen kunnen op dag 2 tegen dezelfde prijs tekenen',()=>{
 for(const owner of [false,true]){
  const {w,t}=copy(owner);
  F.mediaDay44(w);
  const a=t.media44;
  assert.ok(F.mediaJudgment44(w,t,a).sign);
  assert.ok(F.decideMedia44(w,t,true,F.mediaKey44(a),!owner));
  assert.equal(a.day,2);
  assert.equal(eur(a.advance),25522);
  assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 }
});
test('Mgr6. Ook de autonome club kan vóór de volgende marktdag tekenen, met dezelfde opbrengst en afdracht',()=>{
 const rows=[];
 for(const controlled of [false,true]){
  const {w,t}=copy(controlled);
  const old=t.cash;
  assert.ok(old<0);
  run(w,true,false);
  const a=t.media44;
  if(controlled){
   // Observe the actual pause with identical conditions on a fresh copy.
   assert.equal(a.status,'held');
   const {w:twin,t:u}=copy(true);
   run(twin,true);
   assert.equal(twin.day,2);
   assert.equal(u.media44.advance,a.advance);
   assert.ok(F.decideMedia44(twin,u,true,F.mediaKey44(a)));
   run(twin,true);
   assert.equal(twin.day,3);
   rows.push([u.media44.day,eur(u.flows.investor),eur(u.cash),u.media44.pct]);
  }else{
   assert.equal(w.day,3);
   assert.equal(a.status,'signed');
   assert.equal(a.day,2);
   rows.push([a.day,eur(t.flows.investor),eur(t.cash),a.pct]);
  }
 }
 assert.deepEqual(rows[1],rows[0]);
});

for(const [club,id,create,advance,period,other] of [
 ['Annecy','c191',()=>voorLoonstap49(),63980,'eerdere lonen'],
 ['Sporting CP','c239',()=>voorDuurEnClubs49(C,F,K),165751,'eerdere clubs en oude looptijden'],
 ['Sporting CP','c239',()=>voorKasduur49(C,F),165690,'nieuwe clubs en oude looptijden'],
 ['Sporting CP','c239',()=>voorClubwissels49(C,K,null),382912,'eerdere clubs en werkelijke looptijden',14735],
 ['Sporting CP','c239',()=>C.createWorld(null,23901),382774,'actuele start',14735]
])
test('Mgr7. Beide beheervormen kunnen het echte mediabod aannemen bij '+club+' · '+period,()=>{
 const amounts=[],opening=create();
 for(const controlled of [false,true]){
  const {w,t}=copy(controlled,true,opening,id);
  assert.equal(t.name,club);
  const before=eur(t.cash);
  F.mediaDay44(w);
  const a=t.media44;
  assert.equal(a.status,'held');assert.equal(eur(a.advance),advance);
  const second=structuredClone(w.teams.c191.media44);
  if(id==='c239'){
   if(other==null)assert.equal(second,undefined);
   else assert.deepEqual([second.club,second.status,eur(second.advance)],['c191','held',other]);
  }
  assert.equal(eur(t.cash),before);
  assert.ok(F.mediaJudgment44(w,t,a).sign);
  const k=F.mediaKey44(a);
  assert.equal(F.decideMedia44(w,t,true,k,controlled),false);
  assert.ok(F.decideMedia44(w,t,true,k,!controlled));
  assert.equal(a.day,2);
  assert.equal(eur(t.cash)-before,eur(a.advance));
  if(id==='c239')assert.deepEqual(w.teams.c191.media44,second);
  assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
  amounts.push([a.advance,a.base,a.country]);
 }
 assert.deepEqual(amounts[1],amounts[0]);
});
