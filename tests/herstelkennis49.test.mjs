import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serialize,deserialize} from 'node:v8';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_transfer_terms:{squadOutlook:G},world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_training:{health21:H},world_emergency:E,world_recruitment:R,world_deals:D}=await engine();
const sample=serialize(C.createWorld('c0',23901));
function case49(days,legacy=false){
 const w=deserialize(sample),t=w.teams.c1,b=w.teams.c0;
 const p=R.recruitmentNeed(t,R.view14(w,t)).places[0].p;
 w.day=3;
 if(legacy){p.injuredUntil=w.day+days;S.restoreForecast49?.(w)}
 else H.injury(w,p,{days,kind:'Knieblessure'},t);
 return {w,p,t,b};
}
const forecast=({w,p,t})=>H.interval14(t,p,w.day);
function risk({w,p,t}){
 const q=R.recruitmentNeed(t,R.view14(w,t));
 return {risk:q.places.find(x=>x.p.id===p.id).risk,expected:q.coverPlan?.expected,exposure:q.exposure};
}
test('H-A07 · de duur van een lopende blessure verraadt geen ernst aan een andere club of de eigen staf',()=>{
 const a=case49(19),b=case49(20);
 assert.equal(a.p.name,b.p.name);
 assert.deepEqual(forecast(a),forecast(b));
 for(const team of ['t','b']){
  assert.deepEqual(R.report9(a.w,a[team],a.p),R.report9(b.w,b[team],b.p));
  assert.deepEqual(D.outlook44(a.w,a[team],a.p),D.outlook44(b.w,b[team],b.p));
 }
});
test('H-A07 · een medisch identieke uitgangspositie geeft de AI dezelfde opvolgingsvraag',()=>{
 const a=case49(19),b=case49(20);
 assert.deepEqual(forecast(a),forecast(b));
 const first=risk(a),second=risk(b);
 console.log('Herstel',a.p.name,forecast(a).text,first,second);
 assert.deepEqual(first,second);
 assert.equal(G.recovery(a.w,a.t,a.p,3,33),G.recovery(b.w,b.t,b.p,3,33));
});
for(const legacy of [false,true])test('H-A07 · dezelfde raming elke dag tot een echte vrijgave, '+(legacy?'alleen oude datum':'medisch dossier'),()=>{
 const a=case49(19,legacy),b=case49(20,legacy);
 const stamp=x=>JSON.stringify([x.p.med12,x.p.life20,x.p.health21,x.p.injuredUntil]);
 const before=stamp(b);
 const start=forecast(a);
 for(let d=3;d<22;d++){
  a.w.day=b.w.day=d;
  if(legacy&&d===8){S.restoreForecast49?.(a.w);S.restoreForecast49?.(b.w)}
  assert.deepEqual(forecast(a),forecast(b),'dag '+d);
  assert.equal(d+forecast(a).high,3+start.high);
  assert.deepEqual(R.report9(a.w,a.b,a.p),R.report9(b.w,b.b,b.p));
  assert.deepEqual(risk(a),risk(b));
  assert.equal(E.playable(a.w,a.t,a.p),false);
 }
 assert.equal(stamp(b),before);
 a.w.day=b.w.day=22;
 assert.equal(E.playable(a.w,a.t,a.p),true);
 assert.equal(E.playable(b.w,b.t,b.p),false);
 assert.equal(forecast(a).text,'');
 assert.ok(forecast(b).text);
 b.w.day++;
 assert.ok(E.playable(b.w,b.t,b.p));
 assert.equal(forecast(b).text,'');
 if(!legacy){
  assert.match(D.outlook44(b.w,b.b,b.p).caution,/langdurig/);
  assert.doesNotMatch(D.outlook44(a.w,a.b,a.p).caution,/langdurig/);
  a.w.day=b.w.day;
  assert.ok(risk(b).risk>risk(a).risk);
 }
});
test('H-A07 · ramingen voor dezelfde gepubliceerde wedstrijddagen en handtekening',()=>{
 const result=x=>{
  const {w,t,p}=x;
  const f=w.fixtures.find(f=>f.type==='league'&&[f.h,f.a].includes(t.id));
  f.day=22;
  const {available,minutes}=R.minutes42(w,t,p,undefined,'now');
  return {available,minutes,absent:R.roster42(w,t,'window',null,false,22).unavailable.includes(p)};
 };
 const a=case49(19),b=case49(20);
 assert.deepEqual(forecast(a),forecast(b));
 assert.deepEqual(result(a),result(b));
});
test('H-A07 · bijhouden van aantoonbare langdurige uitval, ook na herladen',async()=>{
 const x=case49(27),{w,t,p}=x;
 w.day=22;
 assert.doesNotMatch(D.outlook44(w,t,p).caution,/langdurig/);
 const earlier=risk(x);
 w.day++;
 assert.match(D.outlook44(w,t,p).caution,/langdurig/);
 assert.ok(risk(x).risk>earlier.risk);
 const copy=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const team=copy.teams[t.id],player=team.roster.find(a=>a.id===p.id);
 assert.deepEqual(H.interval14(team,player,copy.day),forecast(x));
 assert.deepEqual(risk({w:copy,t:team,p:player}),risk(x));
 assert.equal(player.med12.injuries[0].days,27);
 assert.equal(player.injuredUntil,30);
});
test('H-A07 · de eigen staf baseert zelfvertrouwen op de medische raming',()=>{
 const score=days=>{
  const {w,t,p}=case49(days);
  Object.assign(p.life20,{trust:36,form:0});
  p.mood17.state=1;
  p.rel21={...p.rel21,feel:50};
  p.health21[2]=36;
  const n=D.confidence12(w,p,t);
  return {score:n,description:n<40?'Kwetsbaar':n>60?'Sterk':'Stabiel'};
 };
 const a=score(19),b=score(20);
 console.log('Zelfvertrouwen',a,b);
 assert.deepEqual(a,b);
});
test('H-A07 · terugkeer zonder diagnose blijft na opnieuw openen aan dezelfde raming gekoppeld',async()=>{
 const x=case49(19,true),{w,t,p}=x;
 const initial=forecast(x);
 assert.deepEqual(p.med12,{period49:19});
 w.day+=4;
 const saved=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 const copy=saved.w,team=copy.teams[t.id],player=team.roster.find(a=>a.id===p.id);
 S.restoreForecast49(copy);
 S.restoreForecast49(copy);
 assert.equal(player.med12.period49,19);
 assert.equal(player.injuredUntil,p.injuredUntil);
 assert.equal(H.interval14(team,player,copy.day).high,initial.high-4);
 assert.equal(player.med12.injuries,undefined);
 assert.ok(S.validWorld(copy));
 player.med12.period49=-1;
 assert.ok(!S.validWorld(copy));
 player.med12.period49=19;
 copy.day=player.injuredUntil;
 H.injury(copy,player,{days:2,kind:'Voetblessure'},team);
 assert.equal(player.med12.period49,undefined);
 assert.equal(player.med12.injuries.length,1);
});
test('H-A07 · dezelfde vaste medische raming over de zomer heen',()=>{
 const run=days=>{
  const w=deserialize(sample),t=w.teams.c1,p=t.roster[0];
  w.day=171;
  H.injury(w,p,{days,kind:'Knieblessure'},t);
  const initial=H.interval14(t,p,w.day);
  H.summer(w,p,t);w.year++;w.day=0;
  assert.ok(p.injuredUntil>0);
  const now=H.interval14(t,p,w.day);
  assert.equal(now.high,initial.high-(days-p.injuredUntil));
  return {initial,now};
 };
 assert.deepEqual(run(224),run(225));
});
