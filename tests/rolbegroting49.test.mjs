import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:{squadOutlook:G},world_career:C,world_deals:D,
 world_loans:L,world_recruitment:R}=await engine('ui/game.js','ui/career.js');
function desk(goal=95){
 const w=C.createWorld('c0',123),{c0:t,c1:s,c2:r}=w.teams,p=s.roster[7],candidate=r.roster[7];
 const others=t.roster.splice(4);
 p.contract=3;p.available20=w.year;
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal,rights:0}));
 t.roster.push(...others.slice(0,2));R.invalidate14(t);
 for(const x of t.roster)if(x!==p)x.mood17.role=6;
 assert.equal(D.target17[p.mood17.role],.58);
 assert.equal(p.loan.pact27.goal,goal);
 candidate.contract=3;
 return {w,t,p,candidate};
}

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' tegenover '+b);

test('Koopadvies telt de eerdere huurafspraak mee, zonder andere speelminuten te voorspellen',()=>{
 const estimates=[];
 for(const goal of [0,95]){
  const {w,t,p,candidate}=desk(goal);
  const old=structuredClone(p.loan.pact27);
  const offer=D.proposal(w,t,candidate,w.teams.c2,3,2);
  assert.equal(offer.role,2);
  const path=R.minutes42(w,t,R.report9(w,t,candidate),offer.role);
  const text=G.roleAdvice49(path,offer.role);
  // Zes rollen van 69%, de huurling met een rol van 58% en de kandidaat op 19%.
  close(path.otherClaims,6*.69+Math.max(.58,goal/100));
  close(path.claim49,90*.19);
  assert.ok(path.available>0);
  assert.equal(path.overbooked,goal?path.available:0);
  if(goal){
   assert.match(text,/Te veel speeltijd beloofd/);
   assert.match(text,/475 toegezegd/);
   assert.match(G.roles(w,t),/8 minuten meer/);
  }else{
   assert.doesNotMatch(text,/Te veel speeltijd beloofd/);
   assert.match(text,/442 toegezegd/);
  }
  assert.deepEqual(p.loan.pact27,old);
  estimates.push(path.minutes);
 }
 close(...estimates);
});

test('Huuradvies verandert bij het instellen van een nieuw doel. Wissen geeft de oude raming terug',()=>{
 const {w,t,p,candidate}=desk(0);
 const old=structuredClone(t.roster);
 const advice=goal=>G.forecast(w,t,candidate,undefined,'now',undefined,goal);
 const open=advice(0),promised=advice(95);
 assert.doesNotMatch(open,/te veel minuten|hele minuten nodig/i);
 assert.match(open,/442 toegezegd/);
 assert.match(promised,/te veel minuten beloofd/);
 assert.match(promised,/95% speeltijd/);
 assert.match(promised,/86 minuten nodig/);
 // De huurbelofte van de nieuwkomer vervangt zijn lagere rol in de som.
 assert.match(promised,/510 toegezegd/);
 assert.equal(advice(0),open);
 assert.equal(p.loan.pact27.goal,0);
 assert.deepEqual(t.roster,old);
});

test('Aangescherpte huurbelofte telt vanaf het gesprek, ook bij een korter tweede aanbod',()=>{
 const {w,t,p,candidate}=desk(30);
 const end=L.halfLoanEnd42(w);
 candidate.contract=1;
 w.fixtures=[end-14,end-7,end,end+7,end+14].map((day,i)=>({day,h:t.id,a:'c2',type:i?'league':'friendly'}));
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,54,90,1]],recent:[]};
 const advice=()=>G.forecast(w,t,candidate,2,'now',end,0);
 assert.match(advice(),/442 toegezegd/);
 assert.ok(L.talk27(w,t,p,2,'commit'));
 assert.deepEqual(p.loan.pact27.pledge,[54,90,80]);
 assert.ok(D.relations21.pact(w,t,p,'minutes',true));
 assert.match(G.roles(w,t),/Huur · nog 72′ per duel/);
 assert.match(advice(),/462 toegezegd/);
 // Nog een hele partij op de bank. Van de vijf officiële kansen sinds
 // de aanscherping resteren er vier. Het oefenduel levert geen minuten op.
 p.usage14.rows[0][8]=180;
 const route=R.minutes42(w,t,R.report9(w,t,candidate),2,'now',undefined,end,0);
 assert.equal(route.official49.available,1);
 assert.equal(route.overbooked,1);
 close(route.otherClaims,6*.69+1);
 assert.match(advice(),/480 toegezegd/);
 assert.match(G.roles(w,t),/Huur · nog 90′ per duel/);
 // Omgekeerde looptijden. De nieuwe kandidaat is tot de winter geschorst.
 // De eerste huurling keert op die dag terug bij de verhuurder.
 p.contract=1;p.loan.end42=end;
 candidate.contract=3;candidate.suspended20=end;
 const later=R.minutes42(w,t,R.report9(w,t,candidate),2,'now',undefined,undefined,0);
 assert.equal(later.available,3);
 close(later.otherClaims,6*.69);
 assert.equal(later.overbooked,0);
 assert.doesNotMatch(G.forecast(w,t,candidate,2,'now',undefined,0),/te veel minuten beloofd/);
});
