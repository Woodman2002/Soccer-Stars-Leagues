/*
 * Isolated two-calendar licensing example. Scores and closing balances
 * are controlled inputs here only. No career save or audit is modified.
 */
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {world_career:C,world_competitions:K,world_licence:V,world_finance:F,
 world_deals:D,world_season_record:H}=await engine();
const w=C.createWorld('c0',23901),c='Engeland',club=id=>w.teams[id];
const euro=n=>Math.round(n*1000),names=ids=>ids.map(id=>club(id).name);
w.year=3;
for(const land of Object.keys(K.initialCo)){
 const g=w.pyramid[land]=[0,1,2,3,4].map(d=>K.division(w,land,d));
 w.winners[land]=g[0][0];
}
w.entries=K.qualifying28(w);
club('c42').licence={year:w.year,action:'points',points:3};
K.setupSeason(w);
const ids=K.division(w,c,0),second=K.division(w,c,1);
for(const f of w.fixtures){
 if(f.type==='league'){
  const group=K.division(w,club(f.h).country,club(f.h).division);
  f.sc=group.indexOf(f.h)<group.indexOf(f.a)?[2,0]:[0,2];
 }
 if(f.type==='euro')f.sc=[1,1];
 if(f.type==='wait'){
  const group=K.division(w,club(f.h).country,4);
  f.sc=f.h===group[0]?[1,0]:[0,1];
  if(f.stage===1)f.winner=group[0];
 }
}
for(const land of Object.keys(K.initialCo)){
 const groups=w.pyramid[land]=[0,1,2,3,4].map(d=>K.standings(w,land,d).map(row=>row.id));
 w.winners[land]=groups[0][0];
}
const playoff=K.fixture(w,161,ids[6],second[1],'playoff',c,0,true);
playoff.winner=playoff.a;playoff.sc=[0,1];
w.finished=true;w.day=172;
const positions=H.clubSeasonRecords(w);
for(const p of Object.values(positions)){
 if(p.place===1&&p.division>0)p.next--;
 if(p.place===8&&p.division<4)p.next++;
}
positions[playoff.h].next=1;positions[playoff.a].next=0;
for(const t of Object.values(w.teams)){
 t.ledger={...F.settlement(w,t,positions[t.id]),payroll:F.playerCost11(w,t).payroll,leagueNet41:0};
 t.flows.playerCost11=t.ledger.payroll;
 t.bank10={year:w.year,closed:true};
}
const targets=[[ids[0],'refuse',2],[ids[1],'refuse',2],[ids[2],'oversight',1],[second[0],'points',1]];
for(const [id,action,years] of targets){
 const t=club(id);
 t.licence={year:w.year,action,years,shortfall:1,points:action==='points'?3:0};
 t.flows.playerCost11=t.ledger.payroll=Math.ceil(2*t.ledger.income);
 t.cash=-F.round9(V.report11(w,t).expenses*.05);
}
// The fourth active level can fall into a waiting competition with no
// regular table. Conversion must not produce points in both years.
const convert=structuredClone(w),watford=convert.teams[w.pyramid[c][3][7]];
watford.licence={year:w.year,action:'oversight',years:1,shortfall:1,points:0};
watford.flows.playerCost11=watford.ledger.payroll=Math.ceil(2*watford.ledger.income);
watford.cash=-F.round9(V.report11(convert,watford).expenses*.05);
V.licenceReview(convert,structuredClone(positions),()=>{});
assert.equal(watford.division,4);
assert.deepEqual([watford.licence.action,watford.licence.converted42,watford.licence.points],['refuse',3,0]);
const ordinary=K.tickets(w.pyramid[c].flat(),0,w.winners[c]);
const claims=targets.map(([id])=>{
 const t=club(id),q=V.report11(w,t);
 return {club:t.name,cash:euro(t.cash),recurring:euro(q.recurring),expenses:euro(q.expenses),
  recovery:euro(q.recovery43.total),uncovered:euro(q.uncovered)};
});
V.licenceReview(w,positions,()=>{});
console.log('hearings',claims.map((q,j)=>({...q,action:club(targets[j][0]).licence.action,
 points:club(targets[j][0]).licence.points})));
const repeated=JSON.stringify([positions,w.placements11,w.estates22]);
V.licenceReview(w,positions,()=>{});K.reseat11(w,positions);
assert.equal(JSON.stringify([positions,w.placements11,w.estates22]),repeated);
const coef=K.europeContribution(w)[c];
K.updateEurope(w);
console.log('Europe',ordinary.map(names),w.entries.map(g=>names(g.filter(id=>club(id).country===c))),coef);
assert.equal(coef,3.57);assert.equal(w.co.at(-1)[c],coef);
assert.deepEqual(targets.map(([id])=>club(id).licence.action),['drop','drop','points','refuse']);
assert.equal(club(ids[2]).licence.points,3);
assert.equal(positions[second[0]].points42.total,39);
const moves=[],contracts=[];
for(const id of [ids[0],second[0],second[1],second[2]]){
 const p=club(id).roster.find(a=>a.contract>1);
 p.terms20={promotion:1,adjust:true,release:true,dropPrice42:100};
 contracts.push({id,p,week:p.week17});
}
for(const id of w.pyramid[c].flat()){
 const t=club(id),p=positions[id];
 if(p.division===t.division&&p.sport42===p.division)continue;
 const old=t.cash;
 D.movement11(w,t,p);
 const bonus=euro(old-t.cash);
 const amount=F.settlement(w,t,p).transition;
 t.cash+=amount;
 moves.push([t.name,p.place,p.division,p.sport42,t.division,club(p.vacancy)?.name,bonus,euro(amount),euro(t.cash-old)]);
}
console.log('moves',moves);
console.log('contracts',contracts.map(({p,id,week})=>[club(id).name,p.name,p.contract,euro(week),euro(p.week17),p.exit20]));
w.history.unshift({year:w.year,clubs:positions,winners:w.winners});w.year++;
K.setupSeason(w);
for(let d=0;d<5;d++)console.log('field',d,names(K.division(w,c,d)));
console.log('cup',w.fixtures.filter(f=>f.type==='cup'&&f.code===c).map(f=>names([f.h,f.a])));
console.log('opening',w.fixtures.filter(f=>f.type==='league'&&f.code===c+'/0'&&f.stage===0).map(f=>names([f.h,f.a])));
const first=K.division(w,c,0),subject=ids[2];
assert.equal(first[0],subject);
for(let d=0;d<4;d++){
 const g=K.division(w,c,d);
 assert.equal(g.length,8);
 for(const i of g)for(const j of g)if(i!==j)
  assert.equal(w.fixtures.filter(f=>f.type==='league'&&f.h===i&&f.a===j).length,1);
}
assert.equal(new Set(w.entries.flat()).size,32);
assert.equal(w.fixtures.filter(f=>f.type==='wait'&&f.code===c).length,2);
assert.equal(w.fixtures.filter(f=>f.type==='cup'&&f.code===c).length,2);
assert.deepEqual(w.entries.map(g=>g.filter(id=>club(id).country===c)),[['c36','c37','c38'],['c39'],['c40']]);
assert.deepEqual(moves.filter(x=>x[5]).map(x=>[x[0],x[5]]),
 [['Tottenham','Manchester City'],['Newcastle United','Arsenal'],['Brentford','Brighton']]);
assert.deepEqual(moves.filter(x=>x[6]>0).map(x=>x[0]),['Bournemouth','Brentford']);
const branch=structuredClone(w);
branch.day=17;branch.teams[subject].roster.length=4;
K.registration22(branch);
const changed=Object.keys(branch.teams).filter(i=>branch.teams[i].division!==club(i).division);
console.log('registration',names(changed),branch.entries.map(g=>names(g.filter(id=>club(id).country===c))));
assert.ok(branch.teams[subject].pending22&&!branch.entries.flat().includes(subject));
assert.ok(!branch.fixtures.some(f=>f.h===subject||f.a===subject));
assert.equal(new Set(branch.entries.flat()).size,32);
assert.deepEqual(names(changed),['Liverpool','Everton','Fulham','West Brom','Watford']);
assert.deepEqual(branch.entries.map(g=>g.filter(id=>club(id).country===c)),[['c37','c38','c39'],['c40'],['c41']]);
const small=structuredClone(w);
small.day=17;
for(const i of [K.division(small,c,3)[0],...K.division(small,c,4)])small.teams[i].roster.length=4;
K.registration22(small);
assert.equal(K.division(small,c,3).length,7);
assert.equal(small.fixtures.filter(f=>f.type==='league'&&f.code===c+'/3').length,42);
assert.equal(small.fixtures.filter(f=>f.type==='wait'&&f.code===c).length,0);
for(let d=0;d<4;d++)assert.equal(K.division(branch,c,d).length,8);
const read=z=>K.standings(z,c,0).find(r=>r.id===subject);
assert.equal(read(w).pts,-3);
const games=w.fixtures.filter(f=>f.type==='league'&&f.code===c+'/0').sort((a,b)=>a.day-b.day);
const dates=[];
for(const f of games){
 f.sc=first.indexOf(f.h)<first.indexOf(f.a)?[2,0]:[0,2];
 if(![f.h,f.a].includes(subject))continue;
 if(dates.length===1)f.sc=[1,1];
 dates.push([f.day,club(f.h===subject?f.a:f.h).name,read(w).pts]);
 if(dates.length===1)assert.equal(read(w).pts,0);
 if(dates.length===2)assert.equal(read(structuredClone(w)).pts,1);
}
console.log('scores',dates);
const result=K.standings(w,c,0);
console.log('result',result.map(q=>[club(q.id).name,q.w,q.d,q.l,q.gf,q.ga,q.earned42,q.deduction||0,q.pts]));
assert.equal(read(w).pts,37);
w.pyramid[c]=[0,1,2,3,4].map(d=>K.standings(w,c,d).map(t=>t.id));
assert.deepEqual(H.clubSeasonRecords(w)[subject].points42,{earned:40,deducted:3,total:37});
w.year++;assert.equal(read(w).pts,40);
