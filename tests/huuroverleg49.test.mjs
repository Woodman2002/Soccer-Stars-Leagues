import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const initial=C.createWorld('c0',123);
function pair(goal=15,played=0){
 const w=structuredClone(initial),t=w.teams.c0,s=w.teams.c1,p=s.roster[7];
 t.roster.splice(4);
 p.contract=3;p.available20=w.year;
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal,rights:0}));
 D.relations21.ensure(w,t,p);w.day=22;
 p.usage14={rows:[[w.year,t.id,'*',4,0,0,0,played,360,0]],recent:[]};
 return {w,s,t,p,a:p.loan.pact27};
}
test('Dezelfde tweede afspraak bij een eigen aanbod, een verzoek van een verhuurder en een waarschuwing tussen twee AI-clubs',()=>{
 for(const route of ['huurder','verhuurder','waarschuwing']){
  const {w,s,t,p,a}=pair();
  assert.equal(p.name,'Joel Doekhi');
  assert.equal(a.goal,15);
  if(route==='huurder')assert.ok(L.talk27(w,t,p,2,'commit'));
  else if(route==='verhuurder'){
   w.club=s.id;
   assert.ok(L.talk27(w,t,p,1,'request'));
   assert.equal(a.answered,360);
   assert.deepEqual(a.log.map(entry=>entry[1]),[1,2]);
   assert.ok(!L.talk27(w,t,p,1,'request'));
  }else{
   w.unemployed20=true;
   a.warning=360;
   L.review27(w);
  }
  assert.deepEqual(a.pledge,[0,360,50],route);
  assert.equal(a.goal,15);
  assert.equal(a.log.filter(entry=>entry[2].includes('50%')).length,1);
  assert.equal(L.progress27(w,t,p).follow,null);
  const loaded=JSON.parse(JSON.stringify(w)),u=loaded.teams[t.id],x=u.roster.find(y=>y.id===p.id);
  const before=x.loan.pact27.log.length;
  x.usage14.rows[0][7]=45;x.usage14.rows[0][8]=450;
  L.review27(loaded);
  assert.deepEqual(x.loan.pact27.pledge,[0,360,50]);
  assert.equal(x.loan.pact27.log.length,before);
  assert.equal(L.progress27(loaded,u,x).follow,.5);
  assert.equal(L.progress27(loaded,u,x).share,.1);
  assert.equal(L.progress27(loaded,u,x).missed,0);
  assert.ok(!L.talk27(loaded,u,x,2,'commit'));
 }
});
test('Een bestaande hogere afspraak blijft staan, bij volledige inzet is er geen verhoging',()=>{
 for(const [goal,min,offered] of [[85,0,85],[15,216,80],[15,360,null]]){
  const {w,t,p,a}=pair(goal,min);
  assert.equal(L.followUp49(L.progress27(w,t,p)),offered);
  assert.equal(L.talk27(w,t,p,2,'commit'),offered!==null);
  if(offered===null)assert.ok(!a.pledge);
  else assert.deepEqual(a.pledge,[min,360,offered]);
 }
});
test('Als de gebruiker beide clubs bestuurt, doet de ander geen toezegging uit zichzelf',()=>{
 const {w,t,s,p,a}=pair();
 w.owner21={active:s.id};
 assert.ok(D.controls42(w,s)&&D.controls42(w,t));
 assert.ok(L.talk27(w,t,p,1,'request'));
 assert.equal(a.warning,360);
 assert.ok(!a.pledge);
 assert.equal(a.log.length,1);
 L.review27(w);
 assert.ok(!a.pledge);
 assert.ok(L.talk27(w,t,p,2,'honest'));
 assert.ok(!a.pledge);
 assert.equal(a.answered,360);
 assert.equal(a.log.length,2);
 assert.ok(!L.talk27(w,t,p,2,'commit'));
});
test('Geen automatische belofte als er geen extra speeltijd wordt verwacht',()=>{
 const {w,t,s,p,a}=pair(80);
 w.club=s.id;
 p.suspended20=180;
 assert.ok(L.talk27(w,t,p,1,'request'));
 assert.ok(!a.pledge);
 assert.equal(a.answered,360);
 assert.equal(a.goal,80);
 assert.equal(a.log.length,2);
 assert.ok(!L.talk27(w,t,p,1,'request'));
});
