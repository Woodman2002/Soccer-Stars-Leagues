// One separately registered *home date* per club and level. Never feed table
// positions, wins, credit or price money into a subsequent branch.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:K,world_finance:F,world_deals:D,core_players:P,core_ai:A}=await engine();
const sample=C.createWorld(null,23901);
sample.exact=true;sample.perHalf=20;
const euro=v=>Math.round(1000*v);
const rows=[];
for(const name of ['MVV','PSV']){
 const club=Object.values(sample.teams).find(t=>t.name.includes(name));
 for(const division of (name==='MVV'?[4,3,2,1,0]:[0,1,2,3,4])){
  const w=structuredClone(sample),t=w.teams[club.id];
  const other=w.teams[K.division(w,t.country,division)[0]];
  if(division!==t.division){other.division=t.division;t.division=division}
  K.setupSeason(w);
  const a=K.registrationBudget43(w,t);
  assert.equal(a.absent.rights,0);
  w.day=17; K.registration22(w);
  assert.ok(!t.pending22);
  const all=w.fixtures.filter(f=>f.h===t.id&&['league','wait'].includes(f.type));
  const f=all.sort((a,b)=>a.day-b.day)[0];
  const wage=F.playerCost11(w,t).payroll;
  const before=F.commitment42(w,t);
  const credit=F.credit9(w,t);
  w.day=f.day;
  const m=C.matchFor(w,f);
  const starters=m.teams[0].roster.filter((p,i)=>m.on[0].includes(i)).map(p=>p.id);
  const previous=new Map(t.roster.map(p=>[p.id,p.starts||0]));
  const cash=t.cash;
  const simulated=A.simulate(m);
  assert.ok(!simulated.forfeit14&&!simulated.quick13&&simulated.stats);
  assert(C.commitMatch(w,f,simulated.score,simulated.winner,simulated));
  for(const p of t.roster)assert.equal((p.starts||0)-previous.get(p.id),+starters.includes(p.id),p.name);
  const s=f.sales9;
  assert.equal(s.served+s.single,f.attendance);
  const net=euro(s.net+s.released+s.hospitality+s.revenue-s.cost-s.organisation);
  assert.equal(net,euro(t.commerce9.leagueNet41));
  assert.equal(D.controls42(w,t.id),false);
  rows.push({club:t.name,klasse:division===4?'W':'D'+(division+1),thuis:all.length,
   loon:euro(wage),kas:euro(cash),krediet:euro(credit),rechten:euro(a.entered.rights),
   zonder_programma:euro(a.absent.closing),raming:euro(a.entered.closing),
   dag:w.day,tegen:w.teams[f.a].name,sterkte:P.quality(club),ander:P.quality(w.teams[f.a]),
   uitslag:f.sc.join('–'),bezoek:f.attendance,netto:net,verandering:euro(t.cash-cash),
   schoten:f.stats.map(a=>a[2]),basis:starters,spelers:t.roster.length,wissels:simulated.changes,
   reservering:euro(before.free)});
 }
 const clubRows=rows.slice(-5);
 assert.equal(new Set(clubRows.map(q=>q.loon)).size,1);
 assert.equal(new Set(clubRows.map(q=>q.sterkte)).size,1);
}
console.log(JSON.stringify(rows,null,2));
