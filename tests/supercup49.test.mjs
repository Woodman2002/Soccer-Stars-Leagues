import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_competitions:K,world_finance:F,world_emergency:E,world_season_record:Y,world_licence:V}=await engine();
const {world_storage:S,ui_tournament_panels:U}=await engine('ui/game.js','ui/career.js');
const base=C.createWorld('c0',23901),countries=Object.keys(K.initialCo);
const games=w=>w.fixtures.filter(f=>f.type==='supercup');
function proof(){
 const w=structuredClone(base),clubs={},champions={},winners={};
 const h={year:1,clubs,champions,winners};
 for(const c of countries){
  const upper=K.division(w,c,0),lower=K.division(w,c,2);
  champions[c]=upper[0];winners[c]=lower[2];
  for(let d=0;d<5;d++)K.division(w,c,d).forEach((id,i)=>clubs[id]={division:d,next:d,place:i+1});
 }
 winners[K.euros[0]]=champions.Nederland;winners[K.euros[1]]=champions.Duitsland;
 w.year=2;w.history=[h];w.day=17;
 return w;
}
test('384, 403 · geen verzonnen historische titelhouder en geen toernooi bij ontbrekende tegenstander',()=>{
 const w=structuredClone(base);
 w.day=17;K.registration22(w);
 assert.deepEqual(games(w),[]);
 const b=proof(),h=b.history[0];
 delete h.winners.België;delete h.winners[K.euros[1]];
 b.teams[h.winners.Portugal].roster.length=4;
 h.clubs[h.champions.Italië].withdrawn11=50;
 K.registration22(b);
 assert.equal(games(b).length,5);
 for(const code of ['Europese Supercup','Supercup België','Supercup Portugal','Supercup Italië'])
  assert.ok(!games(b).some(f=>f.code===code));
});
test('384, 403 · dubbelwinnaar, kampioen tegen lagere bekerwinnaar en twee Europese titelhouders, gelijktijdig',()=>{
 const w=proof(),h=w.history[0],country='Nederland';
 h.winners[country]=h.champions[country];
 const runner=K.division(w,country,0)[1];
 const before=structuredClone(w.winners);
 K.registration22(w);
 const schedule=games(w);
 assert.equal(schedule.length,9);
 assert.equal(new Set(schedule.map(f=>f.code)).size,9);
 for(const f of schedule){
  const c=f.code.replace(/^Supercup /,'');
  const expected=f.code==='Europese Supercup'?K.euros.slice(0,2).map(key=>h.winners[key]):[h.champions[c],c===country?runner:h.winners[c]];
  assert.deepEqual(new Set([f.h,f.a]),new Set(expected));
  assert.ok(f.ko&&f.day>20&&f.day<37);
  assert.ok(!w.fixtures.some(other=>other!==f&&[other.h,other.a].some(id=>id===f.h||id===f.a)&&Math.abs(other.day-f.day)<3));
  assert.equal(C.fixtureName(f),f.code);
 }
 assert.deepEqual(w.winners,before);
 K.registration22(w);
 assert.deepEqual(games(w),schedule);
 console.log('Finales',schedule.map(f=>[f.day,f.code,f.h,f.a]));
});
test('384, 403 · geen dubbele titel bij herhaling en geen Europees geld of coëfficiënt voor een extra finale',()=>{
 const w=proof();K.registration22(w);
 const e=games(w).find(f=>f.code==='Europese Supercup');
 const home=w.teams[e.h],away=w.teams[e.a],contrib=K.europeContribution(w);
 w.day=18;F.saleDay9(w);w.day=e.day;
 const before=home.commerce9.remaining;
 const m=C.matchFor(w,e);
 assert.equal(m.occasion,e.code);assert.ok(m.ko);
 const ticket=F.matchCrowd(w,e,home,away);
 assert.equal(ticket.holders,0);
 assert.ok(C.commitMatch(w,e,[0,1],1));
 assert.equal(w.winners[e.code],e.a);assert.ok(!e.prizes);
 assert.equal(home.commerce9.remaining,before);
 assert.equal(e.attendance,ticket.attendance);
 const saved=JSON.stringify(e),balance=home.cash;
 assert.equal(C.commitMatch(w,e,[2,0],0),false);
 assert.equal(JSON.stringify(e),saved);assert.equal(home.cash,balance);
 assert.deepEqual(K.europeContribution(w),contrib);
 const finals={year:w.year,winners:w.winners,scores:[Y.compactResult(e)]};
 const row=U.final33(finals,e.code);
 assert.ok(row);assert.equal(row.f.winner,e.a);
 assert.equal(row.action,'archscore:2:0');
});
test('384 · dubbel en enkel verstek volgen het bestaande knock-outreglement zonder fantoombetalingen',()=>{
 for(const both of [true,false]){
  const w=proof();K.registration22(w);
  const f=games(w).find(x=>x.code==='Supercup Nederland');
  w.day=f.day;
  w.teams[f.a].roster.length=3;
  if(both)w.teams[f.h].roster.length=4;
  const verdict=E.shortage14(w,f);
  assert.ok(verdict&&verdict.winner===0);
  C.commitMatch(w,f,verdict.score,verdict.winner);
  assert.equal(w.winners[f.code],f.h);assert.equal(f.forfeit14.double,both);
  assert.ok(!f.sales9&&!f.attendance&&!f.stats&&!f.prizes);
 }
});
