import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:{squadOutlook:G},world_career:C,world_deals:D,world_loans:L,
 world_recruitment:R,world_market:M,world_emergency:E,core_players:Q}=await engine('ui/game.js','ui/career.js');
const original=C.createWorld('c34',123);
function set(who,x){
 Object.assign(who,{power:x,mass:x,aim:x,stamina:x,fit:100,contract:3,week17:Q.scale11(x)});
}
function scenario(role=7){
 const w=structuredClone(original),t=w.teams.c34,p=w.free.find(x=>x.id==='p1eg4ofv-0');
 t.roster.splice(8);
 for(const [i,x] of t.roster.entries()){
  set(x,i<4?88:i===4?80:64);
  x.mood17.role=role;
 }
 return {w,t,p};
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);

test('11-09 · Negende ster mag tekenen. Staf toont de botsende rollen en zet geen speler vanzelf op de bank',()=>{
 const {w,t,p}=scenario(),before=structuredClone(t.roster);
 const advise=R.minutes42(w,t,p),chosen=R.minutes42(w,t,p,7);
 assert.ok(advise.share>.9);assert.equal(advise.role,4);
 assert.equal(advise.share,chosen.share);assert.equal(advise.minutes,chosen.minutes);
 assert.equal(chosen.overbooked,chosen.games);
 close(chosen.otherClaims,8*.79);close(chosen.overload,9*.79-5);
 assert.match(G.roleBudget(chosen,7),/71 minuten per wedstrijd.*450 minuten.*640 toegezegd/);
 assert.match(G.roleBudget(chosen,7),/meer dan 450 minuten/);
 assert.match(G.forecast(w,t,p,7),/warning17/);
 assert.ok(chosen.credibility<advise.credibility);
 assert.deepEqual(t.roster,before);
 const quote=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3,7),{today14:true},0);
 const cash=t.cash;
 assert.ok(M.offer(w,'free',p.id,0,3,0,7,quote.weekly,{today14:true}));
 for(let i=0;i<8;i++){w.day=i;M.settleOffers(w)}
 assert.equal(t.cash,cash-quote.fee);
 assert.ok(t.roster.includes(p)&&!w.free.includes(p));
 assert.equal(p.week17,quote.weekly);
 assert.deepEqual(t.roster.map(x=>x.mood17.role),Array(9).fill(7));
 assert.match(G.roles(w,t),/Meer speeltijd gevraagd/);
 const path=R.minutes42(w,t,p,7);
 close(path.otherClaims,8*.79);
 assert.equal(R.registration43(w,t).players.length,9);
 assert.equal(R.registration43(w,t).five.length,5);
});

test('11-09 en 13-13 · Alleen bestaande rolbeloften wijzigen. Advies en loonreactie veranderen, de geprojecteerde minuten blijven gelijk',()=>{
 const {w,t,p}=scenario(1);
 const paths=[];
 for(const locked of [1,7]){
  for(const x of t.roster)x.mood17.role=locked;
  const report=R.report9(w,t,p);
  const own=R.minutes42(w,t,report),specific=R.minutes42(w,t,report,7);
  const offer=D.proposal(w,t,p,null,3,7);
  assert.equal(offer.role,7);assert.equal(offer.willing,true);
  paths.push({own,specific,offer});
 }
 const [quiet,busy]=paths;
 close(quiet.own.minutes,busy.own.minutes);
 assert.ok(quiet.own.role>busy.own.role);
 assert.ok(quiet.specific.credibility>busy.specific.credibility);
 assert.ok(quiet.offer.weekly<busy.offer.weekly);
 assert.doesNotMatch(G.roleBudget(quiet.specific,7),/meer dan 450 minuten/);
 assert.match(G.roleBudget(busy.specific,7),/meer dan 450 minuten/);
 t.roster.length=3;
 const invalid=R.minutes42(w,t,p,7);
 assert.equal(invalid.available,0);
 assert.match(G.roleBudget(invalid,7),/speeltijd nog niet beoordelen/);
});

test('Een dunne selectie geeft ieder 90 minuten. De hiërarchie berust op concurrentie en niet op het aantal sterren',()=>{
 const {w,t}=scenario(1);
 t.roster.splice(5);
 const before=t.roster.map((p,i)=>{set(p,i<2?99:94-2*i);return R.minutes42(w,t,p)});
 const jobs=t.roster.map(p=>R.minutes42(w,t,p));
 for(const x of before.concat(jobs))close(x.share,1);
 assert.ok(jobs[0].role>jobs.at(-1).role);
 assert.equal(jobs[0].role,7);assert.equal(jobs[1].role,7);
 const withCaptain=t.roster.map((p,i)=>{t.captain21=p.id;return R.minutes42(w,t,p)});
 assert.deepEqual(jobs,withCaptain);
 for(const p of t.roster)set(p,86);
 const ties=t.roster.map(p=>R.minutes42(w,t,p).role);
 assert.equal(new Set(ties).size,1);assert.ok(ties[0]<7);
});

test('Twee huurders op dezelfde plek in opeenvolgende periodes tellen nooit tegelijk. Een latere terugkeer of schorsing telt per speeldatum',()=>{
 const {w,t}=scenario(7);
 const owner=w.teams.c0,end=L.halfLoanEnd42(w);
 const [p,borrowed]=t.roster;
 const lent=t.roster.pop();
 borrowed.loan={owner:owner.id,end42:end,year:w.year};
 lent.loan={owner:t.id,end42:end,year:w.year,paused17:{role:7,club:t.id}};
 owner.roster.push(lent);
 const short=R.minutes42(w,t,p,7,'now',undefined,end);
 const full=R.minutes42(w,t,p,7,'now');
 assert.ok(short.games>0&&short.games<full.games);
 close(short.otherClaims,6*.79);close(full.otherClaims,6*.79);
 close(short.overload,.53);close(full.overload,.53);
 lent.suspended20=180;
 const absent=R.minutes42(w,t,p,7,'now');
 assert.equal(absent.available,full.games);
 assert.equal(absent.overbooked,short.games);
 close(absent.otherClaims,(5+short.games/full.games)*.79);
 close(absent.overload,.53*short.games/full.games);
 const early=R.minutes42(w,t,p,7,'now',undefined,end);
 assert.deepEqual(early,short);
});

test('12-36 · Het scenario met vaste basis volgt beschikbaarheid, niet de beloofde speeltijd',()=>{
 const {w,t,p}=scenario(1);
 const players=t.roster.slice();
 // Acht sterkere concurrenten. Bij roulatie krijgt de kandidaat een kans,
 // maar zonder wissel of uitval krijgt hij geen minuten.
 for(const x of players)set(x,84);
 set(p,80);
 const path=R.minutes42(w,t,p,0,'now');
 assert.ok(path.available>1&&path.share>0);
 assert.equal(path.firstFive,0);
 const total=Math.ceil(path.available*90*28/100);
 const risk=G.loanRoute49(path,28);
 assert.ok(risk.includes('bank')&&risk.includes(String(total))&&risk.includes('wissel'),risk);
 assert.ok(!G.loanRoute49(path,0).includes('afspraak'));
 // Vier schorsingen eindigen precies op de tweede wedstrijddag. Alleen
 // in het eerste duel staat de kandidaat vast in de basis.
 const fixtures=w.fixtures.filter(f=>f.h===t.id||f.a===t.id).sort((a,b)=>a.day-b.day);
 const due=fixtures[1].day;
 for(const x of players.slice(4))x.suspended20=due;
 const copy=structuredClone(t.roster);
 const window=R.minutes42(w,t,p,7,'now',undefined,due);
 assert.equal(window.firstFive,1);assert.equal(window.available,1);
 assert.ok(!G.loanRoute49(window,28).includes('bank'));
 const season=R.minutes42(w,t,p,7,'now');
 assert.equal(season.firstFive,1);
 assert.equal(season.available,path.available);
 assert.ok(G.loanRoute49(season,28).includes(String(total-90)));
 assert.deepEqual(t.roster,copy);
 p.injuredUntil=999;
 const out=R.minutes42(w,t,p,7,'now');
 assert.equal(out.available,0);
 assert.equal(out.firstFive,0);
 assert.ok(!G.loanRoute49(out,28).includes('NaN'));
});

test('12-36 · Dezelfde herstelverwachting geeft hetzelfde huuradvies tot de medische vrijgave',()=>{
 const plan=extra=>{
  const {w,t,p}=scenario(1);
  for(const x of t.roster)set(x,84);
  set(p,80);
  const dates=w.fixtures.filter(f=>f.h===t.id||f.a===t.id).map(f=>f.day).sort((a,b)=>a-b);
  const due=dates[1],rivals=t.roster.slice(4);
  for(const x of rivals)C.health21.injury(w,x,{days:due+extra,kind:'Knieblessure'},t);
  const forecast=C.health21.interval14(t,rivals[0],w.day);
  assert.ok(due<forecast.estimate&&forecast.estimate<=dates[2]);
  const before=structuredClone(t.roster);
  const path=R.minutes42(w,t,p,7,'now');
  assert.equal(path.firstFive,2);
  assert.equal(path.firstFive,R.minutes42(w,t,p,0,'now').firstFive);
  assert.equal(path.available,dates.length);
  const remaining=Math.ceil(path.available*90*28/100)-2*90;
  assert.ok(G.loanRoute49(path,28).includes(String(remaining)));
  const advice=G.forecast(w,t,p,7,'now',undefined,28);
  assert.deepEqual(t.roster,before);
  w.day=due;
  for(const x of rivals)assert.equal(E.playable(w,t,x),extra===0);
  return {forecast,path,advice};
 };
 // De staf kan vooraf niet weten of de concurrenten op de tweede
 // speeldag of één dag later medisch vrij zijn.
 assert.deepEqual(plan(0),plan(1));
});

test('De prognose, het detail en de huurbelofte gebruiken dezelfde inzetbare officiële minuten',()=>{
 for(const kind of ['geschorst','oefenduel','alleen oefenen']){
  const {w,t,p}=scenario(1);
  t.roster.splice(4);
  w.fixtures=[28,35].map((day,i)=>({day,h:t.id,a:'c2',
   type:kind==='alleen oefenen'||kind==='oefenduel'&&!i?'friendly':'league'}));
  if(kind==='geschorst')p.suspended20=30;
  const path=R.minutes42(w,t,p,undefined,'now');
  const detail=G.forecast(w,t,p,undefined,'now',undefined,80);
  if(kind==='alleen oefenen'){
   assert.match(detail,/geen officieel duel/i);
   assert.doesNotMatch(detail,/hele minuten|100%|NaN/);
  }else{
   assert.match(detail,/100% van zijn (beschikbare|inzetbare) minuten/);
   assert.match(detail,/1 van de 1 keer/);
   assert.match(detail,/72 hele minuten/);
   assert.doesNotMatch(detail,/144 hele minuten/);
   if(kind==='geschorst')assert.equal(path.share,.5);
  }
 }
});

test('Bij een gemengde kalender wordt een basisplaats in een oefenduel geen officiële basisplaats',()=>{
 const {w,t,p}=scenario(1);
 for(const x of t.roster)set(x,84);
 set(p,80);
 w.fixtures=[{day:28,h:t.id,a:'c2',type:'friendly'},{day:35,h:t.id,a:'c2',type:'league'}];
 for(const x of t.roster.slice(4))x.suspended20=35;
 const path=R.minutes42(w,t,p,undefined,'now');
 assert.equal(path.firstFive,1);assert.equal(path.official49.available,1);
 const route=G.loanRoute49(path,80);
 assert.match(route,/72 hele minuten/);
 assert.doesNotMatch(route,/start hij|basisduels|invaller/);
});

test('Rol, huur en trainer vragen dezelfde minuten. Alleen de zwaarste toezegging telt per speler',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 const other=t.roster.splice(4);
 p.contract=3;p.available20=w.year;
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:95,rights:0}));
 t.roster.push(...other.slice(0,2));R.invalidate14(t);
 for(const x of t.roster)if(x!==p)x.mood17.role=6;
 assert.equal(D.target17[p.mood17.role],.58);
 assert.ok(D.relations21.pact(w,t,p,'minutes',true));
 const personal=p.mood17.promise20;
 assert.equal(personal.goal,141);
 // 6 × 69% + max(58%, 95%, 141/270) vraagt 458,1 minuten.
 const card=G.roles(w,t);
 assert.match(card,/Meer speeltijd gevraagd/);
 assert.match(card,/141′ in 3 duels/);
 assert.match(card,/8 minuten meer/);
 assert.match(card,/33′ per duel/);
 personal.goal=270;
 assert.match(G.roles(w,t),/38′ per duel/);
 assert.match(G.roles(w,t),/13 minuten meer/);
 // De hernieuwde belofte gaat pas in na de eerste 90 minuten.
 // De hele eerste wedstrijd op de bank telt alleen mee voor het oude doel.
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,90,1]],recent:[]};
 p.loan.pact27.goal=30;p.loan.pact27.pledge=[0,90,80];
 personal.goal=141;
 w.fixtures=[{day:28,h:t.id,a:'c2',type:'friendly'},{day:35,h:t.id,a:'c2',type:'league'}];
 assert.match(G.roles(w,t),/Huur · nog 72′ per duel/);
 assert.match(G.roles(w,t),/20′ per duel/);
 p.suspended20=40;
 assert.doesNotMatch(G.roles(w,t),/Huur · nog|141′ in 3 duels/);
});
