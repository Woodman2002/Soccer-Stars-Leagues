// Gecontroleerde tegenproef. Eén afgewezen inschrijving zonder opvolger,
// een schorsing ná inschrijving, en exact dezelfde vrije ronden in beide takken.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {observeLineups} from '../tools/lineup-audit.mjs';
const lib=await engine();
const {world_career:C,world_competitions:K,world_finance:F,world_deals:D}=lib;
const {rows}=observeLineups({players:lib.core_players,tactics:lib.world_tactics,
 deals:D,duty:lib.world_international_duty});
const eur=n=>Math.round((n||0)*1000);
const amount=(items,field)=>items.reduce((sum,item)=>sum+eur(item[field]),0);
const plays=(id,f)=>[f.h,f.a].includes(id);
test('H-K04 · zeven clubs, veertien vrije plaatsen en wel of geen verstek bij de eerste aftrap',()=>{
 const w=C.createWorld(null,23901);
 w.perHalf=6;
 const code='Nederland/0',removed=w.teams.c1;
 const games=world=>world.fixtures.filter(f=>f.type==='league'&&f.code===code).sort((a,b)=>a.day-b.day);
 assert.equal(games(w).length,56);
 assert.ok(!w.history.length);
 w.day=1;F.saleDay9(w);
 for(const p of removed.roster.slice(4))p.injuredUntil=18;
 w.day=17;K.registration22(w);w.registered42=w.year;
 assert.ok(removed.pending22);
 const clubs=K.division(w,'Nederland',0);
 assert.equal(clubs.length,7);
 assert.ok(!clubs.includes(removed.id));
 assert.equal(games(w).length,42);
 w.day=18;F.saleDay9(w);
 const rounds=Object.values(Object.groupBy(games(w),f=>f.stage));
 assert.equal(rounds.length,14);
 for(const id of clubs){
  assert.equal(rounds.filter(g=>g.every(f=>!plays(id,f))).length,2);
  assert.equal(games(w).filter(f=>f.h===id).length,6);
  assert.equal(games(w).filter(f=>f.a===id).length,6);
  for(const other of clubs)if(other!==id)assert.equal(games(w).filter(f=>f.h===id&&f.a===other).length,1);
 }
 const cut=games(w)[0];
 // De wedstrijd telt alleen spelers die daadwerkelijk op het veld beginnen.
 function trial(miss){
  rows.clear();
  const copy=structuredClone(w),fixtures=games(copy);
  const home=copy.teams[cut.h];
  if(miss)for(const p of home.roster.slice(4))p.suspended20=cut.day+1;
  let starters=0,minutes=0;
  for(const f of fixtures){
   copy.day=f.day;
   C.simulateFixture(copy,f,true);
   const detail=rows.get(f.id);
   if(miss&&cut.id===f.id){
    assert.ok(!detail&&!f.stats&&!f.sales9&&!f.attendance&&!f.gate);
    assert.deepEqual(f.sc,[0,3]);
    assert.equal(f.forfeit14.available[0],4);
    continue;
   }
   assert.ok(f.stats&&f.sales9&&!f.forfeit14&&detail);
   assert.equal(eur(f.gate),f.sales9.single*f.sales9.price);
   for(const side of detail.teams){
    const first=side.entries.filter(p=>p.start);
    assert.equal(new Set(first.map(p=>p.id)).size,5);
    assert.ok(first.every(p=>p.minutes>0));
    const time=side.entries.reduce((n,p)=>n+p.minutes,0);
    assert.ok(time>0&&time<=450+1e-8);
    minutes+=time;
    starters+=first.length;
   }
  }
  assert.equal(starters,miss?410:420);
  assert.equal(rows.size,miss?41:42);
  copy.day=172;
  let proceeds=0,refunds=0;
  for(const id of clubs){
   const t=copy.teams[id],notPlayed=miss&&id===cut.h;
   const sales=fixtures.filter(f=>f.h===id&&f.sales9).map(f=>f.sales9);
   assert.equal(sales.length,notPlayed?5:6);
   const q=t.commerce9,paid=eur(q.money),left=eur(q.deferred);
   assert.equal(amount(sales,'released')+left,paid);
   assert.equal(left>0,notPlayed);
   const before=eur(t.cash);
   F.endSales9(copy,t);
   assert.equal(eur(q.refund),left);
   assert.equal(eur(t.cash),before-left);
   assert.equal(eur(q.deferred),0);
   const net=amount(sales,'net')+amount(sales,'released');
   // Seizoenkaarten staan sinds de verkoop op de kas. Alleen de nog
   // uitgestelde omzet mag bij de afrekening teruggaan naar de houders.
   assert.equal(eur(t.gateIncome),net);
   F.endSales9(copy,t);
   assert.equal(eur(t.cash),before-left);
   assert.equal(eur(t.gateIncome),net);
   refunds+=left;proceeds+=net;
  }
  return {starters,refunds,proceeds,minutes:Math.round(minutes*4800)/4800};
 }
 const ordinary=trial(false),late=trial(true);
 console.log({club:w.teams[cut.h].name,day:cut.day,ordinary,late,
  missing:(560-late.starters)/10,reduced:56-games(w).length,forfeit:(ordinary.starters-late.starters)/10});
});
