// Uitvoering vanuit projectmap: node tools/tekening44.mjs [map-met-voorstanden]
// Lees uitsluitend de eigen, vertrouwde v8-voorstanden uit de afgebroken proef.
// Geen carrièrestart, dagsimulatie, markttransactie of on-disc wijziging.
// Een getoonde offerte is geen garantie van een latere handtekening.
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const src=resolve(process.argv[2]||'../Onderzoek-2.44/poging4/sim-23901-20');
const site=resolve(process.env.SSL_SITE||'dist/site');
const {engine}=await import(pathToFileURL(resolve(site,'../../tests/bundle.mjs')));
const {world_deals:D,world_market:M,world_finance:F,world_loans:L,world_recruitment:R,core_players:P,talent29:T}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:UI,world_finance:View}=await engine('ui/game.js','world/lineups.js');
const check=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
let source;
const days=new Map();
function read(d){
 if(!days.has(d)){
  const file=src+'/before-1-'+d+'.v8.gz';
  assert.ok(existsSync(file),file);
  const {w,build}=deserialize(gunzipSync(readFileSync(file)));
  source??=build;
  assert.equal(build,source);
  assert(w.seed===23901&&w.year===1&&w.day===d&&w.unemployed20&&!w.owner21?.active);
  days.set(d,w);
 }
 return days.get(d);
}
const player=(t,id)=>t.roster.find(a=>a.id===id);
const round=x=>Number.isFinite(x)?+x.toFixed(5):null;
const priority=(w,t,p,terms)=>F.payPressure44?F.payPressure44(w,t,p,terms,{held:0,heldPay:0}):'niet beschikbaar in deze versie';
const compact=q=>!q?null:{weekly:q.weekly,fee:q.fee,role:q.role,years:q.years};
function calendar(w,t,p=null,terms={}){
 const plan=F.commitment42(w,t,p,terms);
 const events=F.paymentCalendar43(w,t,p,terms,plan)[0].events.filter(x=>x.day<=17);
 return {allowed:plan.ok,reason:plan.reason,warning:plan.warning,annual:plan.rows[0].cash,
  pressure:p?priority(w,t,p,terms):undefined,events:events.map(({day,kind,cash,without})=>({day,kind,without,cash}))};
}
function recorded(c,d){
 const t=read(d+1).teams[c];
 return {day:d,cash:round(t.cash),playersDue:t.playerDue11||0,coachDue:t.salaryDue22||0,
  debt:t.debt20||0,missions:t.flows.missions29||0,fees:t.flows.fees||0};
}
function scout(day){
 const w=read(day),t=w.teams.c133,mission=read(day+1).teams.c133.mission29;
 assert.equal(mission[3],day);
 const [id,until,club,,price]=mission;
 const ag=calendar(w,t);
 const cash=t.cash,fees=t.flows.missions29;
 const q=T.quote(w,t,w.teams[club]?.country,true);
 assert.equal(q.price,price);
 assert(!q.reason&&q.afterPay43>0&&q.afterClose43>0);
 const mirror=View.payPressure44(w,t,null,{fee:q.price});
 assert.deepEqual(q.payday44,mirror);
 const message=UI.payText44(mirror);
 assert.equal(t.cash,cash);assert.equal(t.flows.missions29,fees);
 if(day===8)assert.equal(message,'');
 if(day===11){
  assert.equal(q.payday44.day,17);
  assert.equal(q.payday44.extra,.094);
  assert.match(message,/dag 17.*94.*tekort/);
  const covered={...t,cash:t.cash+.094};
  assert.equal(T.quote(w,covered,w.teams[club]?.country,true).payday44,null);
 }

 return {day,cash:t.cash,id,club,until,price,warning:message,afterNext:q.afterPay43,afterYear:q.afterClose43,at17:ag.events.at(-1).cash,
  afterAt17:round(ag.events.at(-1).cash-price)};
}
const mir=read(13).teams.c133,after=read(14).teams.c133;
const yot=player(after,'p117cyjp-6'),loan=yot.loan;
assert(loan.owner==='c121'&&loan.start===13&&loan.fee===0&&loan.share===.75&&loan.option==null);
function rental(risk){
 // Reprice exactly the agreed loan with the same target, rights, salary
 // and parent club. Separately record the live AI's terms for this one
 // known player. The isolated shortlist has no invented competitors.
 const w=structuredClone(read(13)),t=w.teams.c133,s=w.teams[loan.owner],p=player(s,yot.id);
 if(risk!=null)t.board20.risk=risk;
 const r=R.report9(w,t,p),depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const build=R.building42(w,t,need,0,0),search=D.loanSearch42(w);
 const reviewed=L.review42(w,s,t,p,r);
 const fixed=L.budget42(loan);
 const pact=L.offer27(w,s,t,p,loan.share,false,loan.pact27,0,reviewed);
 const grade=L.tenant42(w,t,p,pact,fixed,reviewed);
 const seen=new Set([p.id]);
 const proposals=search.shortlist(t,depth,need,{seen,pledged:new Set(),choices:[],weeks:build?.weeks??0,
   held:build?.committed??0,heldPay:0,heldBids:0});
 const picked=proposals[0];
 const alternatives=[0,.5,.75,1].map(share=>{
  const fee=L.loanFee12(w,p,share,false,s,t,reviewed);
  const terms={fee,share},q=L.offer27(w,s,t,p,share,false,null,0,reviewed);
  const consent=L.loanPermit11(w,t,p,terms);
  return {share,fee,goal:q.goal,agreement:q.ok,permit:consent.ok,reason:consent.reason||q.reason||'',
   at17:calendar(w,t,p,L.budget42(terms)).events.at(-1).cash};
 });
 return {risk:t.board20.risk,finance:t.board20.finance,known:R.known42(w,t,p,s),
  offered:search.offers.some(x=>x.p.id===p.id),scoutRating:P.overall(r),confidence:r.confidence,
  assessedPlace:L.interest42(t,r,0,need).place,players:t.roster.length,held:build?.committed??0,
  weeks:build?.weeks??0,wageRoom:round(depth.wageRoom),fixedGoal:loan.pact27.goal,consent:pact.ok,
  fixedScore:round(grade.score),fixedPressure:priority(w,t,p,fixed),
  chosenIfOnlyCandidate:picked?{fee:picked.fee,share:picked.share,option:picked.option??null,
   goal:picked.pact.goal,score:round(picked.score)}:null,alternatives:risk==null?alternatives:undefined};
}
function mirandes(){
 const w=read(13),t=w.teams.c133,s=w.teams[loan.owner],p=player(s,yot.id);
 const pay=F.shortTerm42(w,t);
 return {name:t.name,id:t.id,day:w.day,cash:t.cash,cover:F.payCoverage42(w,t,pay),pay,
  scouts:[scout(8),scout(11)],actual:[3,8,11,13,17,18].map(d=>recorded(t.id,d)),
  player:{name:p.name,id:p.id,from:s.name,rating:P.overall(p),weekly:p.week17,share:loan.share,
   fee:loan.fee,option:loan.option,goal:loan.pact27.goal},calendar:calendar(w,t,p,L.budget42(loan)),
  comparisons:[null,.1,.5,.9].map(rental)};
}
function dijon(){
 const w=structuredClone(read(5)),t=w.teams.c196,post=read(6).teams.c196;
 const sec=player(t,'prezk24-7'),first=player(t,'pqv0co6-1'),signed=player(post,sec.id),leader=player(post,first.id);
 const premium=round((post.flows.fees||0)-(t.flows.fees||0));
 assert.equal(premium,1);
 for(const a of [leader,signed])assert(a.life20.events.some(e=>e[0]===1&&e[1]===5&&e[2]==='Verlenging'));
 assert.equal(leader.terms20.sign28,0);
 const situation={club:t.name,id:t.id,day:w.day,risk:t.board20.risk,finance:t.board20.finance,cash:t.cash,
  actual:[3,5,7,10,13,17,18].map(d=>recorded(t.id,d)),before:calendar(w,t),
  first:{name:first.name,id:first.id,was:first.week17,weekly:leader.week17,fee:0,years:leader.contract,
    calendar:calendar(w,t,first,{weekly:leader.week17,role:leader.mood17.role,fee:0,years:leader.contract,renew:true,priority:true})}};
 // Reconstruct the second negotiation at the same desk. Copy only the
 // recorded terms of the first contract and the elapsed payroll accrual.
 // No day-six sporting, financial or scouting information enters day five.
 F.splitPastWages(w,t,first.week17,t,leader.week17);
 Object.assign(first,{week17:leader.week17,contract:leader.contract,terms20:leader.terms20,role42:leader.role42});
 first.mood17.role=leader.mood17.role;
 R.invalidate14(t);
 const decision=D.retention20(w,t,sec);
 const proposed=D.renewPlan20(w,t,sec,decision);
 const agreed={id:sec.id,name:sec.name,was:sec.week17,role:signed.mood17.role,years:signed.contract,weekly:signed.week17,fee:premium};
 const choices=[premium,0].map(amount=>{
  const flags={...signed.terms20,sign28:amount};
  const q=M.renewalTerms({...w,club:t.id},sec.id,agreed.years,agreed.role,amount?agreed.weekly:undefined,flags);
  assert(q);
  const avatar={...q,weekly:q.offer,renew:true,priority:decision.starter};
  const ai=D.bid42(w,t,sec,q,sec,{urgency:Number(sec.contract===1&&decision.starter),renew:true,owner:t.id});
  return {fee:amount,weekly:q.offer,years:q.years,role:q.role,accept:q.accept,affordable:q.affordable,reason:q.reason,
   aiQuote:compact(ai),margin:round(D.continuity42(w,t,sec,decision,avatar).margin),calendar:calendar(w,t,sec,avatar)};
 });
 return {...situation,second:agreed,chosenOffer:compact(proposed),
  chosenCalendar:proposed?calendar(w,t,sec,{...proposed,renew:true,priority:decision.starter}):null,
  marginCurrent:proposed?round(D.continuity42(w,t,sec,decision,proposed).margin):null,choices};
}
const a=mirandes(),b=dijon();
assert.equal(b.choices[0].calendar.pressure.first,10);
// Day 5 is midway between paydays 1 and 2. Both wage changes took
// effect then. Round the total only once, including exact half euros.
const arr=b.choices[0].calendar;
const sourceTeam=read(6).teams.c196;
assert.equal(Math.round(sourceTeam.payAdjustment*1e6),46500);
assert.equal(Math.round(sourceTeam.roster.reduce((s,p)=>s+p.week17,0)*1000),12013);
const cash=b.actual.slice(1,6).map(x=>round(x.cash-x.coachDue-x.playersDue));
assert.deepEqual(cash,[.212,.016,-.162,-.342,-.522]);
const current=cash.map((v,i)=>{
 if(!i)return v;
 const before=read([0,8,11,14,18][i]).teams.c196;
 const wages=Math.round((12013*(i+1)*2+93)/2);
 assert.equal(Math.round(before.flows.playerCost11*1000),wages-Number(i===2));
 assert.equal(F.playerCost11(read(6),sourceTeam,(i+1)/52).payroll,wages/1000);
 return round(v+before.flows.playerCost11-wages/1000);
});
assert.deepEqual(arr.events.map(x=>x.cash),current);
assert.equal(arr.pressure.extra,-cash.at(-1));
assert.equal(b.choices[1].calendar.pressure,null);
assert.equal(a.comparisons[0].fixedPressure.extra,1.675);
assert.equal(a.comparisons[0].fixedPressure.without,.094);
assert.equal(a.comparisons[0].fixedPressure.peak,1.769);
assert.match(UI.payText44(a.comparisons[0].fixedPressure),/1.769.*1.675/);

console.log(JSON.stringify({snapshotBuild:source,observedBuild:check,pressureAvailable:!!F.payPressure44,
 units:'k€',notes:[
 'S1 poging 4. De werkelijke standen na een dag zijn de volgende opgeslagen voorstanden.',
 'De kalender voegt beide loonwijzigingen vóór afronding samen. Op dag 10 rondde de oude boeking van € 36.085,50 naar beneden af. De huidige raming rondt af op € 36.086.',
 'De risicoproef wijzigt alleen de voorkeur van Mirandés op een geïsoleerde kopie. De oorspronkelijke huur blijft gelijk. De aparte shortlist laat een nieuw voorstel voor alleen die speler zien.',
 'Bij Dijon is de eerste loonswijziging afzonderlijk verwerkt. De tweede offerte zonder premie is een vergelijking bij gelijkblijvende overige clausules. Er is niets uitgevoerd.'
 ],mirandes:a,dijon:b},null,2));
