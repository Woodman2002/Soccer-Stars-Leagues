import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_recruitment:R,world_emergency:E}=await engine();
const sample=C.createWorld('c0',23901);
function field(count=2){
 const w=structuredClone(sample),t=w.teams.c32,s=w.teams.c33;
 for(const club of [t,s])for(const x of club.roster)x.contract=3;
 if(count===1)s.pending22=true;
 for(let i=2;i<count;i++){
  const id='extra'+i;
  w.teams[id]={id,country:t.country,division:4,roster:[]};
 }
 return {w,t,s,p:t.roster[0]};
}
const path=(w,t,p,scenario='next')=>R.minutes42(w,t,p,7,scenario);
test('Bij twee ingeschreven deelnemers tellen alleen de twee bekende speeldagen voor de volgende wachtcompetitie',()=>{
 const {w,t,p}=field();
 const before=structuredClone(w.fixtures),seq=w.seq;
 assert.deepEqual(w.fixtures.filter(f=>f.type==='wait'&&f.code===t.country).map(f=>f.day),[153,157]);
 assert.equal(path(w,t,p,'now').games,3); // Includes the actual cup fixture.
 const minutes=R.withViews14(w,()=>t.roster.map(x=>path(w,t,x)));
 assert.ok(minutes.every(x=>x.games===2&&x.minutes>0&&x.minutes<=180));
 assert.ok(Math.abs(minutes.reduce((n,x)=>n+x.minutes,0)-900)<1e-6);
 assert.equal(R.opening14(w,t).meetings,2);
 assert.ok(minutes[0].role>2);
 assert.deepEqual(w.fixtures,before);assert.equal(w.seq,seq);
 w.day=164;
 assert.equal(path(w,t,p,'now').minutes,0);
 assert.deepEqual(R.minutes42(w,t,p,7),minutes[0]);
});
test('Herstel tussen de twee duels geeft alleen minuten voor de return, zonder onhaalbare belofte',()=>{
 const H=C.health21;
 function plan(day,extra=0){
  const {w,t,p}=field();
  t.roster.splice(5);
  const offset=R.squad42(w,t,1).day;
  // Dezelfde diagnose rond twaalf maanden, gesteld op verschillende
  // dagen. Alleen de gepubliceerde prognose bepaalt de planning.
  w.day=offset+day-360;
  H.injury(w,p,{days:360+extra,kind:'Knieblessure'},t);
  const forecast=H.interval14(t,p,w.day);
  assert.equal(w.day+forecast.estimate,offset+day);
  const result=path(w,t,p);
  assert.equal(result.games,2);
  assert.equal(result.minutes,90*result.available);
  if(day===154){
   p.suspended20=offset+158;
   assert.equal(path(w,t,p).minutes,0);
  }
  // Op de wedstrijddag geldt de werkelijke medische vrijgave.
  H.summer({...w,day:172},p,t);
  if(day===154){
   assert.equal(p.suspended20,158);
   delete p.suspended20;
  }
  for(const date of [153,157])
   assert.equal(E.playable({...w,year:w.year+1,day:date},t,p),date>=day+extra);
  return {forecast,result};
 }
 const {result:ready}=plan(153);
 assert.equal(ready.minutes,180);
 const {result:back}=plan(154);
 assert.equal(back.minutes,90);
 assert.equal(back.share,.5);assert.ok(back.credibility<ready.credibility);
 assert.equal(plan(157).result.minutes,90);
 assert.equal(plan(158).result.minutes,0);
 // Eén dag vóór of na de heenwedstrijd geeft vooraf hetzelfde advies.
 assert.deepEqual(plan(153,-1),plan(153,1));
 const {w,t,p}=field();
 t.roster.splice(4);
 assert.equal(path(w,t,p).minutes,0);
});
test('Bij een voorcontract telt de speler precies eenmaal bij de nieuwe club en blijft hij tot de zomer beschikbaar',()=>{
 for(const control of ['bestuur','trainer','eigenaar']){
  const {w,t,s,p}=field();
  if(control==='trainer')w.club=s.id;
  if(control==='eigenaar')w.owner21={active:s.id,portfolio:{[s.id]:{pct:51}}};
  w.day=115;p.contract=1;s.roster.splice(4);
  w.summer42=[{year:w.year,day:w.day,start:173,summer42:true,from:t.id,to:s.id,id:p.id,name:p.name,role:7,years:2,weekly:p.week17,signing:0,fee:0}];
  assert.ok(path(w,t,p,'now').minutes>0);
  assert.equal(path(w,t,p).minutes,0);
  assert.equal(R.squad42(w,s,1).players.filter(x=>x.id===p.id).length,1);
  assert.equal(path(w,s,p).minutes,180);
  const old=structuredClone(w);
  assert.deepEqual(path(old,old.teams[s.id],old.teams[t.id].roster[0]),path(w,s,p));
 }
});
test('Geen invulling bij één deelnemer of een geweigerde inschrijving. Een gewijzigde indeling telt bij de volgende beoordeling',()=>{
 const {w,t,s,p}=field(1);
 assert.equal(path(w,t,p).games,0);
 assert.equal(path(w,s,s.roster[0]).games,0);
 delete s.pending22;
 assert.equal(R.withViews14(w,()=>path(w,t,p)).games,2);
 s.pending22=true;
 assert.equal(R.withViews14(w,()=>path(w,t,p)).games,0);
 t.division=3;
 assert.equal(path(w,t,p).games,14);
});
test('Een grotere wachtcompetitie gebruikt de echte speeldata per club, inclusief vrije ronden en eenmalige ontmoetingen',()=>{
 // De laatste dubbele competitie telt 58 clubs. Bij 59 levert de
 // oneven groep meer ronden op dan er vrije speeldagen zijn.
 for(const [count,legs] of [[3,2],[4,2],[9,2],[13,2],[58,2],[59,1],[64,1],[95,1],[96,1]]){
  const {w,t,p}=field(count);
  const next={...w,year:w.year+1,seq:0,fixtures:[]};
  K.waitSetup21(next,t.country);
  const dates=next.fixtures.filter(f=>f.type==='wait'&&(f.h===t.id||f.a===t.id)).map(f=>f.day);
  assert.equal(dates.length,(count-1)*legs);
  assert.equal(new Set(dates).size,dates.length);
  assert.equal(path(w,t,p).games,dates.length);
  const split=Math.floor(dates.length/2);
  t.roster.splice(5);
  const offset=R.squad42(w,t,1).day;
  // Een schorsing is op de einddatum voorbij. Controleer ook een vrije
  // ronde en het einde van het programma aan de hand van het wedstrijdschema.
  for(const d of [dates[0],dates[split],dates.at(-1)])for(const extra of [0,1]){
   p.suspended20=offset+d+extra;
   const available=dates.filter(day=>day>=d+extra).length;
   const actual=path(w,t,p);
   assert.equal(actual.available,available);
   assert.equal(actual.minutes,90*available);
  }
  delete p.suspended20;
  // Bij een oude blessure zonder dossier kent de staf alleen de raming.
  p.injuredUntil=offset+dates[split];
  const estimate=w.day+C.health21.interval14(t,p,w.day).estimate;
  const predicted=dates.filter(day=>offset+day>=estimate).length;
  assert.equal(path(w,t,p).minutes,90*predicted);
 }
});
