import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,core_players:Q}=await engine();
const sample=C.createWorld('c0',123);
function pair(){
 const w=structuredClone(sample),{c1:s,c0:t}=w.teams,p=s.roster[7];
 p.contract=3;p.available20=w.year;
 t.roster.splice(4);
 const review=L.review42(w,s,t,p);
 const ask=(changes,side=0)=>L.offer27(w,s,t,p,.75,false,{rights:1,goal:40,...changes},side,review);
 return {w,s,t,p,review,ask};
}
test('Geen terughaalrecht zonder bijpassende afspraak. Een bestaande clausule blijft leesbaar',()=>{
 const {ask}=pair();
 for(const side of [0,1,2]){
  for(const settings of [{cause42:'minutes',goal:0},{cause42:'minutes',rights:2},
    {cause42:'injuries',rights:2},{cause42:'poor',rights:1},{rights:0,penalty42:2}]){
   const q=ask(settings,side);
   assert.equal(q.ok,false,JSON.stringify(settings));
   assert.match(q.reason,/terughalen|terugsturen|opzegvergoeding|speelbelofte/i);
   assert.ok(L.valid42({pact27:{goal:40,rights:1,...settings}}));
  }
 }
});
test('Een gemiste speelbelofte is geen vrije reserve bij blessures. Bescherming werkt per partij',()=>{
 const {ask,review,s,p}=pair();
 review.pathway.needNow=1;
 const free=ask({}),restricted=ask({cause42:'minutes'}),no=ask({rights:0});
 assert.ok(free.standby<restricted.standby);
 assert.equal(no.standby,restricted.standby);
 assert.ok(restricted.tenantValue>free.tenantValue);
 const send=ask({rights:2}),poor=ask({rights:2,cause42:'poor'});
 assert.ok(poor.tenantValue<send.tenantValue);
 assert.ok(poor.ownerValue>send.ownerValue);
 assert.equal(ask({rights:3,cause42:'poor'}).standby,free.standby);
 for(const q of s.roster)q.injuredUntil=0;
 assert.equal(ask({cause42:'injuries'}).standby,no.standby);
 s.roster.find(q=>q!==p).injuredUntil=8;
 assert.equal(ask({cause42:'injuries'}).standby,free.standby);
});
test('De verhuurder loopt bij terugsturen geen restitutierisico met de standaardclausule',()=>{
 const {ask}=pair();
 const cost=(rights,refund42,fee28=100)=>ask({rights,refund42,fee28}).ownerValue;
 assert.equal(cost(2,'legacy'),cost(2,'none'));
 assert.ok(cost(2,'rest')<cost(2,'half')&&cost(2,'half')<cost(2,'none'));
 assert.equal(cost(1,'rest'),cost(1,'legacy'));
 assert.equal(cost(1,'full',0),cost(1,'none',0));
 assert.equal(cost(0,'full'),cost(0,'none'));
});
test('Dezelfde clubgegevens geven dezelfde onderhandelingsinzet bij een speler of AI',()=>{
 const {s,t,p,w,review}=pair(),seen=new Set(),modes=new Set();
 for(const shortage of [0,1])for(const confidence of [15,90])for(const risk of [.1,.9])for(const share of [0,1]){
  const r={...review,report:{...review.report,confidence},pathway:{...review.pathway,shortage,benchRisk:0},
   a:{...review.a,youth:.8,patience:.4,finance:.3},b:{...review.b,finance:.9,risk}};
  const offer=side=>L.offer27(w,s,t,p,share,false,null,side,r).proposed;
  const q=offer(0);
  assert.deepEqual(q,offer(1));assert.deepEqual(q,offer(2));
  seen.add(q.cause42);modes.add(q.refund42);
  if(q.penalty42>0)assert.ok(q.rights&&q.penalty42<=Math.ceil(Q.wage(p)));
  if(q.cause42==='minutes')assert.ok(q.goal>0&&(q.rights&1));
  if(q.cause42==='injuries')assert.ok(q.rights&1);
  if(q.cause42==='poor')assert.ok(q.rights&2);
 }
 assert.ok(seen.size>1);
 assert.ok(modes.has('full'));
});
