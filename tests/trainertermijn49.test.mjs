import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const worker=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_coach_talk:T,world_jobs:J,world_deals:D,world_competitions:L,
 world_finance:{round9:round},world_coach_finance:F,hall32:H}=worker;
const opening=C.createWorld('c0',13);
const receipts=(w,description='Tekengeld')=>w.private21.entries.filter(e=>e[2]===description).map(x=>[x[0],x[1],x[3],x[5]]);
function reopen(w){
 const other=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(other));
 D.init20(other);H.sync(other);T.migrate(other);
 assert.ok(S.validWorld(other));
 return other;
}
function start(years=3){
 const w=structuredClone(opening);
 assert.ok(T.first(w));
 const r=T.current(w,w.club);
 assert.equal(T.propose(w,r,{...r.terms,sign:7,years}),'');
 assert.equal(T.sign(w,r),'');
 assert.equal(w.private21.contract.until,years);
 assert.deepEqual(receipts(w),[[1,0,7,'c0']]);
 return w
}
function close(w){
 // As in the separate season-transition tests, isolate the employment
 // decision from sport. All league fixtures receive the same score.
 w.finished=true;w.day=172;
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,
  Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
}
function invite(w){
 const r=T.invite(w,w.teams.c0);
 assert.equal(r.state,'Uitnodiging');
 assert.ok(T.bargain(w,r));
 return r;
}

test('Geen nieuw tekengeld als de directie de gevraagde verlenging uit het voorstel haalt',()=>{
 let w=start(3);
 close(w);
 const r=invite(w),proposed={...r.terms,sign:9,years:4,fullExit:true};
 assert.equal(T.propose(w,r,proposed),'');
 assert.equal(r.state,'Tegenvoorstel');
 assert.equal(r.terms.start,2);
 assert.equal(r.terms.until,w.private21.contract.until);
 assert.equal(r.terms.sign,0);
 assert.equal(r.sent.sign,9);
 assert.match(r.message,/einddatum/);
 // An unsigned counter from a previous build can still contain the
 // original premium. The act of signing independently checks the term.
 const stale=structuredClone(w),old=T.current(stale,'c0');
 old.terms.sign=9;
 const previous=JSON.stringify(stale);
 assert.match(T.sign(stale,old),/tekengeld/);
 assert.equal(JSON.stringify(stale),previous);
 assert.equal(T.sign(w,r),'');
 assert.equal(w.private21.next.sign,0);
 assert.ok(C.newSeason(w));
 assert.equal(w.private21.contract.until,3);
 assert.deepEqual(receipts(w),[[1,0,7,'c0']]);
});

test('Werkelijke verlengingen met één of twee jaar en het eerste loon na de jaarwisseling',()=>{
 for(const extra of [1,2]){
  let w=start(4);
  close(w);
  const r=invite(w),t=w.teams.c0;
  assert.deepEqual(T.extension49(w,t),{held:3,periods:[3,4,5],until:4});
  const old=w.private21.contract,prior=w.private21.cash;
  const proposal={...r.terms,years:3+extra,sign:8,pay:Math.ceil(.78*r.terms.pay)};
  for(const start of [0,1,3]){
   assert.match(T.propose(w,r,{...proposal,start}),/startseizoen/);
   assert.equal(r.state,'Onderhandeling');
  }
  assert.match(T.propose(w,r,{...proposal,years:2}),/verkorten/);
  assert.match(T.propose(w,r,{...proposal,years:3}),/tekengeld/);
  assert.equal(T.propose(w,r,proposal),'');
  assert.equal(r.terms.until,4+extra);
  assert.equal(r.terms.sign,8);
  assert.ok(T.validate(w));
  assert.equal(T.sign(w,r),'');
  assert.deepEqual(w.private21.contract,old);
  assert.equal(w.private21.cash,prior);
  assert.equal(T.invite(w,t),undefined);
  assert.ok(!D.canTalk21(w,t));
  assert.ok(T.sign(w,r));
  assert.ok(!T.leave(w));
  assert.ok(!T.dismissNow(w,'Ontslag'));
  assert.ok(C.newSeason(w));
  assert.equal(w.year,2);
  assert.equal(w.day,0);
  assert.equal(w.private21.contract.until,4+extra);
  assert.equal(w.private21.contract.pay,r.terms.pay);
  assert.deepEqual(receipts(w),[[2,0,8,'c0'],[1,0,7,'c0']]);
  assert.equal(F.start(w,t,w.private21.contract),false);
  assert.equal(w.private21.contract.paid,0);
  const cash=w.private21.cash;
  w.day=D.payDay11(w,1);
  D.payroll21(w,1/52,t);
  assert.equal(w.private21.cash,round(cash+D.accrual10(r.terms.pay,1/52)));
  assert.equal(receipts(w).length,2);
  assert.equal(reopen(w).private21.contract.until,4+extra);
 }
});

test('Alleen een aflopend contract laat de volledige reeks van één tot vier nieuwe jaren zien',()=>{
 const w=start(1);
 w.day=100;
 const r=invite(w);
 assert.deepEqual(T.extension49(w,w.teams.c0).periods,[1,2,3,4]);
 for(const years of [1,2,3,4]){
  const copy=structuredClone(w),a=T.current(copy,'c0');
  assert.equal(T.propose(copy,a,{...r.terms,years,pay:Math.ceil(.78*r.terms.pay),sign:1}),'');
  assert.equal(a.terms.until,1+years);
  assert.equal(T.sign(copy,a),'');
  assert.equal(copy.private21.next.until,1+years);
 }
 assert.ok(T.propose(w,r,{...r.terms,years:5}));
 const newClub=structuredClone(opening);
 T.first(newClub);
 const first=T.current(newClub,'c0');
 assert.ok(T.propose(newClub,first,{...first.terms,years:5}));
 assert.ok(T.propose(newClub,first,{...first.terms,start:2}));
 assert.equal(first.terms.start,1);
});

test('Terugkeer na ontslag en vrijwillig vertrek. De oude periode levert geen tweede tekengeld op',()=>{
 const original=start(4);
 close(original);
 assert.ok(C.newSeason(original));
 for(const fired of [false,true]){
  const w=structuredClone(original),t=w.teams.c0,a=w.private21,c=a.contract;
  w.day=38;
  const before=a.cash,earned=D.accrual10(c.pay,D.portion11(w));
  if(fired){
   assert.ok(T.dismissNow(w,'Ontslag na tegenvallende resultaten'));
   assert.equal(F.exit(w,t,c),0);
   assert.ok(!T.dismissNow(w,'Ontslag'));
   assert.equal(a.cash,before+earned);
   assert.equal(t.salaryDue22,c.exit);
   assert.equal(T.apply(w,t.id),false);
  }else assert.ok(T.leave(w));
  w.day=fired?162:55;F.tick(w);
  assert.deepEqual(receipts(w,'Ontslagvergoeding'),fired?[[2,162,c.exit,t.id]]:[]);
  assert.equal(a.cash,round(before+earned+(fired?c.exit:0)));
  assert.equal(T.apply(w,t.id),true);
  w.day+=4;J.coachInterest(w);
  const r=T.current(w,t.id);
  assert.ok(T.bargain(w,r));
  const terms={...r.terms,start:fired?3:2,years:2,sign:7,pay:Math.ceil(.78*r.terms.pay)};
  const state=JSON.stringify([a,t.cash,t.salaryDue22,r]);
  assert.match(T.propose(w,r,terms),/tot en met seizoen 4/);
  assert.equal(JSON.stringify([a,t.cash,t.salaryDue22,r]),state);
  const longer={...terms,start:3,years:3};
  const extended=structuredClone(w),offer=T.current(extended,t.id);
  assert.equal(T.propose(extended,offer,longer),'');
  assert.equal(offer.terms.until,5);
  assert.equal(offer.terms.sign,7);
  assert.equal(T.sign(extended,offer),'');
  assert.equal(extended.private21.next.until,5);
  assert.equal(receipts(extended).length,1);
  assert.equal(T.propose(w,r,{...terms,sign:0}),'');
  assert.equal(r.terms.sign,0);
  assert.equal(T.sign(w,r),'');
  assert.equal((fired?a.next:a.contract).until,fired?4:3);
  assert.equal(receipts(w).length,1);
  assert.equal(a.cash,round(before+earned+(fired?c.exit:0)));
  assert.equal(T.signReason49(w,t,longer.start+longer.years-1),'');
  assert.equal(T.signReason49(w,w.teams.c2,3),'');
 }
});

test('Eigendom, overdracht en opnieuw zelf trainen. Geen eigen ontslagvergoeding en geen nieuw tekengeld',()=>{
 const w=start(3),t=w.teams.c0,a=w.private21;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 assert.equal(T.invite(w,t),undefined);
 assert.ok(!D.canTalk21(w,t));
 assert.ok(!T.leave(w));
 assert.ok(!T.dismissNow(w,'Ontslag'));
 const money=a.cash,cash=t.cash;
 const chosen=D.ownerCandidates21(w,t).find(x=>!x.reason);
 assert.ok(chosen);
 D.offerOwner21(w,t,chosen.id,chosen.pay,chosen.freedom);
 assert.ok(w.unemployed20);
 assert.equal(t.boss20.earned21,chosen.sign);
 assert.equal(t.cash,round(cash-chosen.sign));
 assert.equal(a.cash,money);
 assert.deepEqual(receipts(w,'Ontslagvergoeding'),[]);
 const appointment=D.ownerSelf21(w,t,true);
 assert.equal(appointment.proposal.sign,0);
 D.ownerSelf21(w,t);
 assert.ok(!w.unemployed20);
 assert.equal(t.boss20.id,'me');
 assert.equal(a.cash,money);
 assert.equal(receipts(w).length,1);
 assert.equal(a.contract.sign,0);
 assert.equal(T.invite(w,t),undefined);
 const closed=JSON.stringify([t.cash,a.entries,t.coachingHistory]);
 D.ownerSelf21(w,t);
 assert.equal(JSON.stringify([t.cash,a.entries,t.coachingHistory]),closed);
 assert.ok(!D.ownerCandidates21(w,t).some(x=>x.id===chosen.id));
});
