// Herbereken de gespeelde varianten uit de proef van huurjaar49.mjs.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_loans:L,core_players:Q}=await engine();
const folder=process.argv[2],site=process.env.SSL_SITE||'dist/site';
const hash=createHash('sha256').update(read(site+'/world/game-worker.js')).digest('hex');
const euros=k=>Math.round(k*1000)+0;
const report={};
let first,expected;
const variants=process.argv.includes('--alternatieven');
for(const name of variants?['eigen','huur','jeugd','passend','koop']:['eigen','huur']){
 const {initial,w,records,offer}=deserialize(read(folder+'/'+name+'.v8'));
 const saved=JSON.parse(read(folder+'/'+name+'.json'));
 assert.equal(initial.hash,hash);
 assert.deepEqual(initial,saved.initial);
 assert.deepEqual(records,saved.records);
 assert.deepEqual(offer,saved.offer);
 assert.deepEqual(initial,first??=initial);
 const id=initial.initial.club,team=w.teams[id];
 assert.ok(w.finished&&w.year===1&&w.fixtures.every(f=>f.sc&&!f.quick13));
 assert.equal(team.cash,records.at(-1).cash);
 const row=team.roster.find(p=>p.name===initial.name);
 assert.equal(!!row,name==='huur');
 const start=records[0].day;
 const receipt=saved.moving.find(r=>r[1]===start&&r[5]===id&&r[7]==='Huur');
 assert.equal(!!receipt,!!row);
 const loan=row?.loan,forecast=initial.forecast;
 const period=52*(1-D.portion11(w,start));
 if(row){
  assert.equal(loan.owner,receipt[4]);assert.equal(loan.fee,receipt[6]);
  assert.equal(initial.weekly,Q.wage(row));
  expected=euros(loan.share*Q.wage(row)*period);
 }
 const usage=row?L.progress27(w,team,row):null;
 const played=saved.matches.reduce((map,m)=>{map[m[1]]=(map[m[1]]||0)+1;return map},{});
 const games=w.fixtures.filter(f=>f.day>=start&&f.type!=='friendly'&&(f.a===id||f.h===id));
 const balance={days:w.day,duels:w.fixtures.length,clubGames:played,calendarMinutes:Math.round(saved.minutes.reduce((s,x)=>s+x[3],0)/5),
   start:euros(records[0].cash),beforeClosing:euros(team.cash),fixtureIncome:euros(team.gateIncome||0),weekCount:period,
   plan:row?{scout:initial.report,actual:Q.overall(row),share:forecast[0],matches:forecast[1],goal:loan.pact27.goal,usage,log:loan.pact27.log}:null};
 assert.equal(games.length,saved.matches.length);
 if(variants){
  const minuteMap={};
  for(const t of Object.values(w.teams))for(const p of t.roster){
   const parts=p.life20?.years?.filter(y=>y[0]===w.year&&y[1]===id)||[];
   if(parts.length)minuteMap[p.id]=parts.reduce((sum,y)=>sum+y[4],0);
  }
  assert.deepEqual(minuteMap,Object.fromEntries(saved.minutes.filter(x=>x[3]>0).map(x=>[x[1],x[3]])));
  assert.ok(Math.abs(Object.values(minuteMap).reduce((a,b)=>a+b,0)-5*balance.calendarMinutes)<1e-6);
  balance.minutes=minuteMap;
  const target=offer&&team.roster.find(p=>p.id===offer.id);
  assert.equal(!!target,name==='jeugd'||name==='passend');
  if(offer){
   balance.offer={...offer,contract:!!target,minutes:minuteMap[offer.id]||0};
   const receipt=saved.moving.find(r=>r[2]===offer.id&&r[5]===id);
   if(target){
    assert.equal(Q.wage(target),offer.weekly);
    balance.offer.wageCost=euros(period*offer.weekly);
    if(offer.price)assert.equal(receipt[6],offer.price);
   }else assert.ok(!receipt);
  }
 }
 assert.ok(C.newSeason(w)&&w.year===2);
 const current=w.teams[id];
 if(variants){
  assert.deepEqual(w.history[0].clubs[id],saved.position);
  assert.deepEqual(current.roster.map(p=>[p.id,p.name,Q.overall(p),p.loan?.owner||null,p.age]),saved.opening.squad);
  balance.next=current.roster.map(p=>p.id);
  if(offer)assert.equal(balance.next.includes(offer.id),balance.offer.contract);
 }
 const book=current.ledger;
 assert.equal(euros(current.cash),euros(saved.opening.cash));
 balance.book=Object.fromEntries(Object.entries(book).filter(([k,v])=>Number.isFinite(v)&&!['year','fieldHours44','division','leagueDates41','leaguePrice41'].includes(k)).map(([k,v])=>[k,euros(v)]));
 balance.season2=euros(current.cash);
 balance.playerAfter=row?Object.values(w.teams).filter(t=>t.roster.some(p=>p.id===row.id)).map(t=>t.name):[];
 if(row)assert.deepEqual(balance.playerAfter,[w.teams[receipt[4]].name]);
 report[name]=balance;
}
const {huur:h,eigen:e}=report;
assert.equal(h.book.payroll-e.book.payroll,expected);
assert.equal(h.book.signings-e.book.signings,euros(first.fee));
assert.equal(e.start-h.start,euros(first.fee));
const keys=new Set([...Object.keys(h.book),...Object.keys(e.book)]);
const difference=Object.fromEntries([...keys].map(k=>[k,(h.book[k]||0)-(e.book[k]||0)]).filter(r=>r[1]));
const activity=['gate','sponsor20','catering37','merch9','goods9','event9'].reduce((sum,k)=>sum+(difference[k]||0),0);
const contract=expected+euros(first.fee);
assert.equal(difference.closing,activity+difference.prizes-contract);
assert.equal(difference.prizes,difference.cup);
assert.equal(h.book.other,e.book.other);
const data={hash,report,difference,extraWages:expected,contract,activity};
if(variants){
 const deltas={};
 for(const [key,r] of Object.entries(report)){
  const fields=new Set([...Object.keys(r.book),...Object.keys(e.book)]);
  deltas[key]=Object.fromEntries([...fields].map(k=>[k,(r.book[k]||0)-(e.book[k]||0)]).filter(x=>x[1]));
  assert.equal(r.season2-e.season2,deltas[key].closing||0);
 }
 for(const name of ['jeugd','passend']){
  const {offer,next}=report[name],diff=deltas[name];
  assert.equal(offer.wageCost,diff.payroll);
  assert.equal(diff.playerPaid11,offer.wageCost);
  assert.equal(diff.fees,euros(offer.fee));
  assert.equal(diff.signings||0,euros(offer.price||0));
  const result=['merit','gate','sponsor20','catering37','merch9','goods9','event9'].reduce((sum,k)=>sum+(diff[k]||0),0);
  assert.equal(diff.closing,result-offer.wageCost-diff.fees-(diff.signings||0));
  assert.deepEqual(next.filter(x=>x!==offer.id),e.next);
 }
 assert.deepEqual(deltas.koop,{});
 assert.deepEqual(report.koop.minutes,e.minutes);
 assert.deepEqual(report.koop.next,e.next);
 data.deltas=deltas;
}
console.log(JSON.stringify(data,null,2));
