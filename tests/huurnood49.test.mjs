import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_finance:F,world_emergency:E,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
function case49(available=4){
 const w=structuredClone(sample),{c1:parent,c0:tenant,c2:other}=w.teams;
 const f=w.fixtures.find(x=>x.type==='league'&&[x.h,x.a].includes(parent.id));
 assert.ok(f&&f.day>=27);
 w.day=f.day;w.prepared=w.day-1;w.registered42=w.year;
 for(const t of Object.values(w.teams))t.licenceYear9=w.year;
 parent.cash=20000;
 const [p,r]=parent.roster.splice(6,2);
 for(const x of parent.roster.slice(available))x.injuredUntil=w.day+56;
 function loan(x,t){
  x.contract=3;x.week17=.801;
  x.loan={owner:parent.id,year:w.year,start:4,option:null,fee:12,share:.5,paused17:x.mood17,
   pact27:{goal:66,rights:1,refund42:'half',penalty42:2,cause42:'injuries',start:Q.overall(x),home:0}};
  D.reset17(x,2,t.id,w.year);
  t.roster.push(x);L.loanChange22(w);
 }
 loan(p,tenant);
 return {w,f,p,r,parent,tenant,other,loan};
}
test('Bij een eigen blessuregolf kan de verhuurder zijn speler voor de aftrap terughalen, ook zonder eerdere huurminuten',()=>{
 const {w,f,p,parent,tenant}=case49();
 assert.ok(E.shortage14(w,f));
 assert.equal(L.eligible27(w,tenant,p,1),'');
 assert.equal(L.progress27(w,tenant,p).available,0);
 const move=L.settlement42(w,p.loan,1).net;
 assert.equal(move,8);
 C.advance(w,{until:w.day,arrive:w.day,stop:false});
 assert.ok(parent.roster.includes(p)&&!tenant.roster.includes(p)&&!p.loan);
 assert.equal(E.shortage14(w,f),null);
 assert.equal(p.life20.events.at(-1)[6][4],'recall');
 assert.ok(w.news.some(x=>x.msg?.includes(p.name)&&x.msg?.includes('bezetting')));
 // The selected league match still uses the ordinary match engine.
 // Avoid replaying an unrelated round on the other seven calendars.
 w.fixtures=w.fixtures.filter(x=>x===f||x.day!==w.day);
 const day=w.day;
 C.advance(w,{until:day,stop:false});
 assert.ok(f.sc&&!f.forfeit14);
});
test('Na 100% speeltijd is het eigen blessurebeding nog bruikbaar. De verrekening en het loon tellen maar één keer',()=>{
 const {w,p,parent,tenant}=case49();
 const row=[w.year,tenant.id,'*',0,0,0,0,450,450];
 p.usage14={rows:[row]};
 assert.equal(L.progress27(w,tenant,p).share,1);
 const bill=()=>[parent,tenant].map(x=>F.playerCost11(w,x,1,true).payroll);
 const before=bill(),balances=[parent.cash,tenant.cash],weeks=52*L.remaining42(w,p);
 const fee=L.settlement42(w,p.loan,1).net;
 const pay=Math.round(1000*weeks*Q.wage(p)*p.loan.share);
 const notice=L.recallFixture49(w);
 assert.equal(notice.length,1);
 assert.equal(notice[0].office32,tenant.id);
 assert.deepEqual([parent.cash,tenant.cash],[balances[0]-fee,balances[1]+fee]);
 assert.deepEqual(bill().map((n,i)=>Math.round(1000*(n-before[i]))),[pay,-pay]);
 const once=JSON.stringify([parent,tenant]);
 assert.deepEqual(L.recallFixture49(w),[]);
 assert.equal(JSON.stringify([parent,tenant]),once);
});
test('Geen terugkeer zonder geldig recht, eigen besluit, dekking, inzetbaarheid of officiële wedstrijd',()=>{
 const cases={
  'geen terughaalrecht':({p})=>p.loan.pact27.rights=2,
  'nog geen minuten':({p})=>p.loan.pact27.cause42='minutes',
  'koopverplichting':({p})=>p.loan.must28=true,
  'eigen gebruiker':({w,parent})=>{w.club=parent.id;w.unemployed20=false},
  'geen kas':({parent})=>parent.cash=0,
  'zelf geblesseerd':({w,p})=>p.injuredUntil=w.day+8,
  'geschorst':({w,p})=>p.suspended20=w.day+8,
  'nog niet verhuurd bij dagbegin':({w,p})=>p.loan.start=w.day,
  'oefenduel':({f})=>f.type='friendly',
  'geen wedstrijd':({f})=>f.sc=[3,0],
  'voor inschrijving':({w})=>delete w.registered42,
  'te weinig terugkeerders':({w,parent})=>parent.roster[0].injuredUntil=w.day+1,
  'alleen schorsingen':({w,parent})=>{for(const x of parent.roster.slice(4)){x.injuredUntil=0;x.suspended20=w.day+1}}
 };
 for(const [label,change] of Object.entries(cases)){
  const c=case49();change(c);
  const {w,p,parent,tenant}=c,before=JSON.stringify([p,parent,tenant]);
  assert.deepEqual(L.recallFixture49(w),[],label);
  assert.equal(JSON.stringify([p,parent,tenant])===before,true,label);
 }
});
test('Een herstelde ploeg kan de huur laten doorlopen, ook met een onvoorwaardelijk recht en veel geld',()=>{
 const {w,p,parent,tenant}=case49(6);
 p.loan.pact27.cause42='any';
 assert.equal(L.eligible27(w,tenant,p,1),'');
 assert.deepEqual(L.recallFixture49(w),[]);
 assert.ok(p.loan&&!parent.roster.includes(p));
});
test('Twee geblesseerde basisplaatsen, twee verschillende huurclubs. Een onhaalbare combinatie kost geen huursom',()=>{
 for(const both of [false,true]){
  const {w,parent,p,r,other,loan}=case49(3);
  loan(r,other);if(!both)r.loan.pact27.rights=0;
  const before=parent.cash;
  L.recallFixture49(w);
  assert.equal(!p.loan,both);
  assert.equal(!r.loan,both);
  assert.equal(before-parent.cash,both?16:0);
 }
});
test('Ook bij een gemiste speelbelofte beschermt de AI het loonbudget. Het afgesproken recht blijft juridisch geldig',()=>{
 for(const mode of ['vrij','loon','toezicht','kas']){
  const {w,parent,p,tenant}=case49();
  p.usage14={rows:[[w.year,tenant.id,'*',0,0,0,0,0,540]]};
  if(mode==='loon')parent.playerDue11=10;
  if(mode==='toezicht')parent.watch11={level:4};
  if(mode==='kas')parent.cash=0;
  const old=parent.cash;
  const selected=structuredClone(w),t=selected.teams[tenant.id],x=t.roster.find(a=>a.id===p.id);
  assert.equal(L.eligible27(selected,t,x,1),'');
  assert.ok(L.end27(selected,t,x,1));
  assert.equal(selected.teams[parent.id].cash,old-8);
  L.review27(w);
  assert.equal(!p.loan,mode==='vrij',mode);
  assert.equal(parent.cash,mode==='vrij'?old-8:old,mode);
 }
});
