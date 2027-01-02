import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_licence:V,world_market:M,world_abroad:B}=await engine();
const sample=C.createWorld(null,23901);
function case49(){
 const w=structuredClone(sample),t=w.teams.c232;
 w.day=172;w.finished=true;
 t.ledger={payroll:0};t.cash=-1000000;t.playerDue11=10;
 for(const p of t.roster)p.contract=1;
 const retiring=t.roster[0],active=t.roster[1];
 retiring.contract=active.contract=2;
 // Keep the actual seed, traits, fitness and stop decision. Find two
 // different outcomes without changing the model or the cash terms.
 for(const [p,stops]of [[retiring,true],[active,false]]){
  for(let age=27;age<=50;age++){
   p.age=age;
   if(D.stop12(w,t,p,0,true)===stops)break;
  }
  assert.equal(D.stop12(w,t,p,0,true),stops);
  assert.ok(D.canRelease11(w,t,p));
 }
 return {w,t,retiring,active};
}
test('De prognose verraadt geen eindbesluit. Pas op de jaarzitting vervalt de dekking van de stopper',()=>{
 const {w,t,retiring,active}=case49();
 const before=V.report11(w,t).recovery43;
 assert.equal(before.contracts,2);
 const same=structuredClone(w),other=same.teams[t.id];
 other.roster.find(p=>p.id===retiring.id).contract=1;
 const reference=V.report11(same,other).recovery43;
 assert.equal(reference.contracts,1);
 assert.ok(before.players>reference.players&&reference.players>0);
 V.licenceReview(w,{},()=>{});
 assert.equal(t.licence.action,'bankrupt');
 const estate=w.estates22.find(x=>x.id===t.id);
 assert.equal(estate.review43.contracts,1);
 assert.equal(estate.review43.players,reference.players);
 assert.equal(estate.review43.finalCoverage44,reference.players);
 assert.equal(estate.unpaidPlayers11,10);
 assert.ok(estate.released11.includes(active.id));
});
test('Een gestopte speler komt na faillissement eenmaal in het archief en niet op de vrije lijst',()=>{
 const {w,t,retiring,active}=case49();
 const count=w.retired;
 V.licenceReview(w,{},()=>{});
 V.licenceReview(w,{},()=>{});
 const estate=w.estates22.filter(x=>x.id===t.id);
 assert.equal(estate.length,1);
 assert.ok(estate[0].released11.includes(retiring.id));
 assert.equal(w.globe20.retired.filter(x=>x[0]===retiring.id).length,1);
 assert.equal(w.globe20.retired.find(x=>x[0]===retiring.id)[8],t.id);
 assert.equal(w.free.filter(p=>p.id===retiring.id).length,0);
 assert.equal(w.free.filter(p=>p.id===active.id).length,1);
 assert.ok(w.retired>count);
});
function voorcontract49(stopt){
 const w=C.createWorld('c0',23901),s=w.teams.c0,t=w.teams.c35,p=s.roster.find(a=>a.id==='p11iec7e-1');
 p.contract=1;w.day=86;
 const q=B.contract42(w,t,null,p,3);
 assert.ok(q.willing,q.reason);
 const b={role:q.role,years:q.years,weekly:q.weekly,sign:q.fee};
 const reply=M.preBid42(w,t,s,p,b);
 assert.equal(reply.reason,'');
 w.day=reply.due;M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.equal(x.to,t.id);
 assert.ok(x.summer42);
 assert.equal(D.canRelease11(w,s,p),false);
 w.day=172;w.finished=true;
 s.ledger={payroll:0};s.cash=-1e7;
 // Find a genuine retirement and a second case where the new
 // contract changes the player's own decision to continue.
 for(let age=25;age<=50;age++){
  p.age=age;
  if(D.stop12(w,s,p,0,false)&&D.stop12(w,s,p,0,true)===stopt)break;
 }
 assert.equal(D.stop12(w,s,p,0,false),true);
 assert.equal(D.stop12(w,s,p,0,true),stopt);
 const cash=t.cash;
 V.licenceReview(w,{},()=>{});
 assert.ok(s.insolvent22);
 assert.equal(w.free.includes(p),!stopt);
 assert.equal(t.cash,cash);
 w.day=0;w.year++;w.finished=false;
 M.arrivePre42(w);
 assert.equal(t.cash,cash);
 assert.equal(M.agreement14(w,p),null);
 assert.ok(!w.free.includes(p));
 assert.equal(t.roster.includes(p),!stopt);
 return {w,s,t,p};
}
test('Na faillissement van de oude werkgever blijft een getekend voorcontract reden om door te spelen',()=>{
 const {w,p}=voorcontract49(false);
 assert.equal(w.globe20.retired.filter(x=>x[0]===p.id).length,0);
});
test('Stopt de speler ondanks zijn voorcontract dan vervalt het één keer, zonder nieuwe betaling',()=>{
 const {w,p,t}=voorcontract49(true);
 const archive=w.globe20.retired.filter(x=>x[0]===p.id);
 assert.equal(archive.length,1);
 const events=JSON.parse(archive[0][9]).events;
 assert.equal(events.filter(x=>x[2]==='Voorcontract vervallen'&&x[3]===t.id).length,1);
});
