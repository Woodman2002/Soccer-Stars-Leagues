import test from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_loans:L}=await engine();
const sample=C.createWorld('c49',23901);
function sign(goal){
 const w=structuredClone(sample),s=w.teams.c218,p=s.roster.find(a=>a.id==='pwmeeum-8');
 assert.equal(p.name,'Jonas Dahl');
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{rights:1,goal}));
 assert.ok(p.loan);
 return w;
}
function trial(start,records,add){
 const w=structuredClone(start),t=w.teams.c49,p=t.roster.find(a=>a.id==='pwmeeum-8');
 const calendar=w.fixtures.filter(f=>f.type==='league'&&(f.h===t.id||f.a===t.id)).sort((a,b)=>a.day-b.day);
 const messages=[];
 let promise;
 let before;
 for(const [i,n] of records.entries()){
  if(i===add){
   assert.ok(L.talk27(w,t,p,2,'commit'));
   promise=p.loan.pact27.pledge;
  }
  const f=calendar[i];
  w.day=f.day;
  const roster=t.roster.filter(v=>v!==p);roster.splice(5,0,p);
  // De zesde speler valt na 90 − n minuten in voor de vijfde. Bij nul blijft hij op de bank.
  const at=n?9000-100*n:0;
  const match={teams:[{roster}],clock:{regular:9000,elapsed:9000},on:[[0,1,2,3,n?5:4]],
   time17:{last:[at],sum:[[at,at,at,at,at,0]]}};
  C.usage14.record(w,f,t,match,0);
  assert.ok(C.usage14.valid(p));
  before=L.progress27(w,t,p);
  assert.equal(before.minutes,records.slice(0,i+1).reduce((a,b)=>a+b));
  w.day++;
  messages.push(...L.review27(w).map(x=>x.msg));
  if(!p.loan)break;
 }
 return {retained:!!p.loan,messages,promise,...before};
}
test('Hetzelfde minutendoel vóór de aftrap herhalen verandert de beoordeling van het tekort niet',()=>{
 const start=sign(75);
 const a=trial(start,[15,15]),b=trial(start,[15,15],0);
 assert.deepEqual(b.promise,[0,0,75]);
 assert.equal(b.missed,b.gap);
 assert.equal(a.available,180);
 assert.equal(b.available,a.available);
 assert.ok(a.retained&&a.messages.length);
 assert.equal(b.retained,a.retained);
 assert.deepEqual(b.messages,a.messages);
});
test('Een latere toezegging kan wél tot terughalen leiden, ook als het eerste doel nog is gehaald',()=>{
 const start=sign(50),rows=[75,75,75,0,0];
 const a=trial(start,rows),b=trial(start,rows,3);
 assert.deepEqual(b.promise,[225,270,92]);
 assert.equal(a.available,450);
 assert.equal(b.available,a.available);
 assert.equal(b.gap,0);
 assert.equal(b.since,180);
 assert.equal(b.follow,0);
 assert.ok(b.missed>0);
 assert.ok(a.retained&&!b.retained);
 assert.match(b.messages.join(' '),/haalt .* terug/);
});
test('Een bevestiging kost de huurder geen nieuw gesprek na de eerste speelminuten, een vervolgafspraak geldt voortaan wel',()=>{
 const w=sign(75),t=w.teams.c49,p=t.roster.find(a=>a.id==='pwmeeum-8');
 assert.ok(L.talk27(w,t,p,2,'commit'));
 const a=p.loan.pact27;
 assert.ok(L.confirmed49(a));
 assert.ok(a.log.some(row=>row[2].includes('bevestigen de afspraak over 75%')));
 assert.ok(!L.talk27(w,t,p,2,'commit'));
 p.usage14={rows:[[w.year,t.id,'*',1,0,0,0,72,90,1,1]],recent:[]};
 const q=L.progress27(w,t,p);
 assert.equal(L.followUp49(q,a),90);
 assert.ok(L.talk27(w,t,p,2,'commit'));
 assert.deepEqual(a.pledge,[72,90,90]);
 assert.ok(!L.confirmed49(a));
 assert.equal(L.followUp49(q,a),null);
});
