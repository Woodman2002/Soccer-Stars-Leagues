import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_storage:S,migrate16}=
 await engine('ui/game.js','ui/month.js',src=>
  src.replace('return {database,careerId,','return {validBackupWorld,database,careerId,')+'\nexport {migrate16};');
const original=C.createWorld('c0',123);
const R=D.relations21;
function example(long){
 const w=structuredClone(original),t=w.teams.c0,p=t.roster[6];
 p.contract=1;t.cash=8766.396;
 if(long){
  // Model an imported first season with the old schedule shape.
  delete w.calendar16;
  for(const f of w.fixtures)if(f.type==='league')f.day*=2;
  assert.ok(S.validBackupWorld({format:'ssl-backup-1',w},'ssl-check'));
 }
 migrate16(w);
 assert.equal(!!w.long16,long);
 const days=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).map(f=>f.day).sort((a,b)=>a-b).slice(-3);
 assert.ok(days.every(day=>(day>179)===long));
 const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,t,3,D.fitRole(t,p)),{pact49:'guide'});
 const x=A.snapshot(deal,deal.weekly);
 assert.equal(A.respond(w,t,p,t.id,'offer',x).phase,'agreed');
 assert.ok(M.renew(w,p.id,x.years,x.role,x.weekly,x.flags));
 const mentor=R.mentor(t,p);
 R.answer(w,t,p,'mentor');
 assert.equal(p.rel21.mentor,mentor.id);
 return {w,t,p,days,mentor};
}
for(const long of [false,true])test('Eén afwezigheid en daarna twee begeleide duels · '+(long?'oude lange kalender':'huidige kalender'),()=>{
 const {w,t,p,mentor,days}=example(long);
 const trust=p.life20.trust;
 mentor.injuredUntil=days[0]+1;
 assert.ok(S.validBackupWorld({format:'ssl-backup-1',w},'ssl-check'));
 w.day=days[0];D.track17(w,t,p,0,90);
 assert.equal(p.mood17.promise20.total,0);
 const v=structuredClone(w),club=v.teams[t.id],player=club.roster.find(a=>a.id===p.id);
 for(const day of days.slice(1)){
  v.day=day;D.track17(v,club,player,0,90);
 }
 assert.equal(player.growth12.mentor49[0],2);
 assert.equal(player.rel21.review.kept,true,player.rel21.review.reason);
 assert.ok(player.life20.trust>trust);
});
test('Een gemiste begeleiding blijft gemist. Minuten, basis en gespreksdatum blijven apart',()=>{
 const {w,t,p,mentor,days}=example(true);
 mentor.injuredUntil=days[1]+1;
 const [first,second,third]=t.roster;
 w.day=days[0];
 for(const [x,kind] of [[first,'start'],[second,'minutes'],[third,'pay']])assert.ok(R.pact(w,t,x,kind));
 const due=R.commitment(w,t,third).dueDay;
 assert.equal(due,w.day+21);
 for(const day of days){
  w.day=day;
  D.track17(w,t,p,0,90);
  D.track17(w,t,first,1,90,true);
  D.track17(w,t,second,0,90);
  R.check(w,t,third,'review');
  assert.equal(!!third.mood17.promise20,day<=due);
 }
 assert.equal(p.growth12.mentor49[0],1);
 assert.equal(p.rel21.review.kept,false);
 assert.equal(first.rel21.review.kept,true);
 assert.equal(second.rel21.review.kept,false);
 assert.equal(third.rel21.review.kept,false);
});

// Advance only the dates under review. A full season is not needed to
// test how these local clocks cross the end of one migrated schedule.
function clock(day=184,year=1){
 const w=structuredClone(original);
 w.day=day;w.year=year;
 delete w.calendar16;
 migrate16(w);
 assert.equal(w.long16,true);
 const t=w.teams.c0,p=t.roster[0];
 return {w,t,p};
}
function restart(w){
 const v=JSON.parse(JSON.stringify(w));
 assert.ok(S.validBackupWorld({format:'ssl-backup-1',w:v},'ssl-check'));
 return {w:v,t:v.teams.c0,p:v.teams.c0.roster[0]};
}
test('Na hervatting gelden vier dagen voor het team, zeven voor terugkomen op het gesprek en 21 voor een nieuwe vraag',()=>{
 const a=clock(),r=a.p.rel21;
 R.request(a.w,a.t,a.p,'minutes');
 assert.ok(R.answer(a.w,a.t,a.p,'plain'));assert.ok(!r.ask);
 const all=a.t.roster.length;
 const speech=(x,key)=>R.speak(x.w,x.t,'praise',1,key).positive.length;
 assert.equal(speech(a,'eerste'),all);
 const early=restart(a.w),later=restart(a.w),{w,t,p}=restart(a.w);
 early.w.day+=3;assert.equal(speech(early,'nog te vroeg'),0);
 later.w.day+=4;assert.equal(speech(later,'nieuw'),all);
 w.day+=7;D.track17(w,t,p,.5,90);assert.ok(p.rel21.due);
 w.day++;D.track17(w,t,p,.5,90);assert.equal(p.rel21.due,undefined);
 w.day+=12;R.request(w,t,p,'trust');assert.ok(!p.rel21.ask);
 w.day++;R.request(w,t,p,'trust');assert.equal(p.rel21.ask,'trust');
});
test('Wie na een zege het volgende duel mist, krijgt de winst van de ploeg niet opnieuw toegerekend',()=>{
 const {w,t,p}=clock();
 D.track17(w,t,p,1,90,true);
 R.after(w,{id:'eerste',h:t.id,a:'c1',sc:[1,0],type:'league'});
 const link=p.rel21.link;
 assert.ok(link>0);
 w.day+=7;
 R.after(w,{id:'volgende',h:t.id,a:'c1',sc:[1,0],type:'league'});
 assert.equal(p.rel21.link,link);
});
test('Dag 320 gaat over in een kort jaar met veertien of vijftien echte tussenliggende dagen',()=>{
 for(const year of [1,2]){
  const {w,t,p}=clock(320,year);
  R.request(w,t,p,'happy');R.answer(w,t,p,'listen');
  const previous=p.rel21.spoke;
  assert.equal(previous,R.stamp(w));
  const gap=(Date.UTC(2026+year,6,5)-Date.UTC(2025+year,7,5))/86400000-320;
  assert.equal(gap,year===1?14:15);
  w.lastAug16=w.year;w.aug16=w.long16=false;w.day=0;w.year++;
  R.request(w,t,p,'trust');assert.ok(!p.rel21.ask);
  w.day=20-gap;R.request(w,t,p,'trust');assert.ok(!p.rel21.ask);
  w.day++;R.request(w,t,p,'trust');assert.equal(p.rel21.ask,'trust');
  R.answer(w,t,p,'trust');assert.equal(p.rel21.spoke,R.stamp(w));
  assert.equal(p.rel21.spokeDate49,undefined);
 }
});
test('Oud dossier met alleen de daggrens blijft leesbaar. Een trainerswissel leegt de nieuwe klok',()=>{
 const a=clock(199);a.p.rel21.spoke=R.stamp(a.w);
 const {w,t,p}=restart(a.w);
 R.request(w,t,p,'happy');assert.ok(!p.rel21.ask);
 w.day++;R.request(w,t,p,'happy');assert.equal(p.rel21.ask,'happy');
 R.answer(w,t,p,'listen');
 assert.equal(p.rel21.spoke,R.stamp(w));
 assert.equal(p.rel21.spokeDate49,Date.UTC(2026,7,5)/86400000+w.day);
 t.boss20.id='ander';R.ensure(w,t,p);
 assert.equal(p.rel21.spoke,undefined);
 assert.equal(p.rel21.spokeDate49,undefined);
});


test('Niet eerder dan de zevende dag kan een andere reactie weer vertrouwen winnen',()=>{
 const {w,t,p}=clock();
 R.request(w,t,p,'happy');R.answer(w,t,p,'listen');
 for(const days of [6,7]){
  const trial=restart(w),q=trial.p,trust=q.life20.trust;
  trial.w.day+=days;
  R.answer(trial.w,trial.t,q,'plain');
  assert.equal(q.life20.trust>trust,days===7);
 }
});
test('Een aanvaarde nieuwe gespreksdatum krijgt op de nieuwe laatste dag één herinnering',()=>{
 const {w,t,p}=clock();
 assert.ok(R.pact(w,t,p,'pay'));
 w.day+=21;
 const before=w.news[0];R.check(w,t,p,'review');
 assert.notEqual(w.news[0],before);
 p.injuredUntil=w.day+8;R.answer(w,t,p,'renegotiate');
 assert.equal(p.mood17.promise20.extra14,14);
 assert.equal(R.commitment(w,t,p).dueDay,219);
 const a=restart(w),initial=a.w.news[0];
 a.w.day=218;R.check(a.w,a.t,a.p,'review');
 assert.equal(a.w.news[0],initial);
 a.w.day++;R.check(a.w,a.t,a.p,'review');
 const last=a.w.news[0];assert.notEqual(last,initial);
 R.check(a.w,a.t,a.p,'review');assert.equal(a.w.news[0],last);
 a.w.day++;R.check(a.w,a.t,a.p,'review');
 assert.equal(a.p.life20.pacts34.length,1);
 assert.equal(a.p.life20.pacts34[0].day,220);
});
test('De gewone kalender behoudt de oorspronkelijke velden en termijnen',()=>{
 const w=structuredClone(original),t=w.teams.c0,p=t.roster[0];
 w.day=130;R.request(w,t,p,'minutes');R.answer(w,t,p,'plain');
 R.speak(w,t,'praise',1,'eerste');D.track17(w,t,p,.5,90);
 assert.equal(p.rel21.spoke,310);assert.equal(p.rel21.due,317);
 assert.equal(p.mood17.seen21,310);assert.deepEqual(t.meeting21,{at:310,key:'eerste',id:'praise'});
 assert.ok(!('dueDate49' in p.rel21)&&!('spokeDate49' in p.rel21)&&!('seenDate49' in p.mood17));
 w.day=150;R.request(w,t,p,'trust');assert.ok(!p.rel21.ask);
 w.day++;R.request(w,t,p,'trust');assert.equal(p.rel21.ask,'trust');
});
test('Een gesprek van vóór de afkapdag is bij het volgende korte seizoen al lang voorbij',()=>{
 const {w,t,p}=clock(178);
 R.request(w,t,p,'minutes');R.answer(w,t,p,'plain');
 assert.ok(p.rel21.due);
 w.lastAug16=w.year;w.aug16=w.long16=false;w.day=0;w.year++;
 D.track17(w,t,p,0,90);
 assert.equal(p.rel21.due,undefined);
 assert.equal(p.rel21.dueDate49,undefined);
 assert.equal(p.mood17.seenDate49,undefined);
 R.request(w,t,p,'trust');assert.equal(p.rel21.ask,'trust');
});

