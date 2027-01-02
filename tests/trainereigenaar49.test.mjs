import {voorDuurEnClubs49} from './clubstart49.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {data_clubs:Clubs,world_career:C,world_deals:D,world_coach_finance:F,world_finance:M,world_coach_market:H,
 world_jobs:J,world_coach_record:R,hall32:B,world_competitions:L}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const sample=C.createWorld('c23',123);
function game(source=sample){
 const w=structuredClone(source),t=w.teams.c0;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 return {w,t}
}
function advance(w){
 w.finished=true;w.day=172;
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,
  Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
 assert.ok(C.newSeason(w));
}
const candidate=(w,t,id)=>D.ownerCandidates21(w,t).find(o=>o.id===id);
const first=(w,t)=>candidate(w,t,'F123-ITA-1');

for(const current of [false,true])test(current?
 'Gabriele Coppola tekent na ontslag bij PSV bij Real Betis. Zijn tekengeld komt van zijn nieuwe club':
 'Gabriele Coppola keert na ontslag bij PSV terug. Alleen een nieuwe einddatum biedt ruimte voor tekengeld',()=>{
 const {w,t}=game(current?sample:voorDuurEnClubs49(C,M,Clubs,'c23',123)),o=first(w,t),privateCash=w.private21.cash;
 assert.equal(o.name,'Gabriele Coppola');
 const hire=D.offerOwner21(w,t,o.id,o.pay,o.freedom,4);
 assert.match(hire,/Aangesteld/);
 const c=t.boss20.deal21;
 assert.equal(c.until,4);
 assert.equal(t.boss20.earned21,o.sign);
 w.day=38;
 const cash=t.cash,earned=D.accrual10(o.pay,D.portion11(w));
 assert.match(D.ownerDismiss21(w,t),/beëindigd/);
 assert.equal(M.round9(cash-t.cash),M.round9(earned+c.exit));
 assert.equal(F.exit(w,t,c,false),0);
 assert.equal(first(w,t),undefined);
 assert.equal(privateCash,w.private21.cash);
 const expected=M.round9(o.sign+earned+c.exit);
 assert.equal(B.live(w).get(o.id).b.earned21,expected);
 advance(w);
 if(current){
  const hired=w.teams.c105;
  assert.equal(hired.name,'Real Betis');
  assert.equal(hired.boss20.id,o.id);
  assert.equal(first(w,t),undefined);
  assert.equal(hired.boss20.deal21.sign,23);
  assert.equal(hired.boss20.earned21,M.round9(expected+23));
  assert.equal(B.live(w).get(o.id).b.earned21,hired.boss20.earned21);
  const old=w.hall32.spells.filter(x=>x.id===o.id);
  assert.deepEqual(old.map(x=>x.c),[t.id,hired.id]);
  assert.equal(old[0].contractUntil49,4);
  assert.ok(S.validWorld(w));
  return;
 }
 assert.equal(B.live(w).get(o.id).b.earned21,expected);
 assert.equal(first(w,t).sign,0);
 const old=JSON.parse(JSON.stringify(w));
 for(const r of old.hall32.spells)delete r.contractUntil49;
 assert.ok(S.validWorld(old));
 assert.equal(B.live(old).get(o.id).b.earned21,expected);
 for(const years of [2,3,4]){
  const copy=JSON.parse(JSON.stringify(w)),u=copy.teams.c0;
  assert.ok(S.validWorld(copy));
  const offer=first(copy,u);
  const quote=F.hire49(copy,u,offer,offer.pay,years);
  const prior=u.cash,extra=years===4?Math.round(.04*offer.pay):0;
  assert.equal(quote.sign,extra);
  assert.match(D.offerOwner21(copy,u,o.id,offer.pay,offer.freedom,years),/Aangesteld/);
  assert.equal(M.round9(prior-u.cash),quote.cost);
  assert.equal(u.boss20.earned21,M.round9(expected+extra));
  assert.equal(u.boss20.deal21.until,1+years);
  assert.equal(u.coachAppointment.fee,extra);
  assert.equal(u.boss20.deal21.sign,extra);
 }
});

test('Dezelfde opslag op het overeengekomen jaarloon voor een vrije en een bezette trainer',()=>{
 for(const source of [null,'c4']){
  const {w,t}=game();
  w.day=40;
  const o=source?D.ownerCandidates21(w,t,source)[0]:first(w,t);
  assert.equal(o.sign,Math.round(o.pay*.04));
  const pay=o.pay+50,prior=t.cash;
  const q=F.hire49(w,t,o,pay,2);
  assert.equal(q.sign,Math.round(pay*.04));
  assert.equal(q.cost,M.round9(q.due+q.exit+q.sign+o.buyout));
  const before=source?M.round9((o.person.earned21||0)+D.dueSalary10(w,o.person.deal21,D.portion11(w))):o.person.earned21||0;
  assert.match(D.offerOwner21(w,t,o.id,pay,o.freedom,2,source?o:null),/Aangesteld/);
  assert.equal(t.boss20.earned21,M.round9(before+q.sign));
  assert.equal(M.round9(prior-t.cash),q.cost);
  assert.equal(t.boss20.deal21.sign,q.sign);
  assert.equal(t.coachAppointment.fee,q.sign);
 }
});

test('Verlenging en loon van een andere trainer bij een eigenaar. De oorspronkelijke overeenkomst loopt tot de zomer',()=>{
 for(const held of [0,1,3,4]){
  for(const years of held?[1,2]:[1,2,3,4]){
   const {w,t}=game(),c=t.boss20.deal21,prior=t.cash,old=c.pay,exit=c.exit;
   Object.assign(c,{until:w.year+held,years:1+held});
   const pay=Math.ceil(c.pay*1.6);
   const answer=D.extendCoach22(w,t,pay,years);
   if(held+years>5){
    assert.doesNotMatch(answer,/Verlengd/);
    assert.ok(!c.renew22);
    continue
   }
   assert.match(answer,/Verlengd/);
   assert.equal(c.until,w.year+held+years);
   assert.equal(c.pay,old);
   assert.equal(F.remaining(w,c),old+(held+years)*pay);
   assert.equal(F.severance(w,c),exit);
   assert.equal(t.cash,prior);
   assert.equal(c.renew22.years,held+years);
   assert.doesNotMatch(D.extendCoach22(w,t,pay,years),/Verlengd/);
   if(held===1&&years===2){
    assert.ok(S.validWorld(w));
    advance(w);
    const renewal=t.boss20.deal21;
    assert.equal(renewal.start,2);
    assert.equal(renewal.until,4);
    assert.equal(renewal.pay,pay);
    assert.equal(renewal.sign,0);
    assert.equal(F.severance(w,renewal),Math.ceil(pay*.25));
    assert.equal(F.remaining(w,renewal),3*pay);
    w.day=D.payDay11(w,1);
    const cash=t.cash;
    D.payroll21(w,1/52,t);
    assert.equal(M.round9(cash-t.cash),D.accrual10(pay,1/52));
    assert.ok(S.validWorld(w));
   }
  }
 }
});

test('Een verouderd clubobject, een losgelaten contract en een club zonder mandaat kunnen geen nieuwe termijn aangaan',()=>{
 for(const alter of [(w,t)=>structuredClone(t),(w,t)=>{t.boss20.deal21.released=true;return t},
  (w,t)=>{t.boss20.deal21.club='c1';return t},(w,t)=>{w.owner21.active=null;return t},
  (w,t)=>{t.boss20.id='me';return t},(w,t)=>{t.boss20.caretaker21=true;return t},
  (w,t)=>{t.watch11={level:5};return t}]){
  const {w,t}=game();
  t.boss20.deal21.until=w.year;
  const other=alter(w,t),state=JSON.stringify(other.boss20);
  assert.doesNotMatch(D.extendCoach22(w,other,550,2),/Verlengd/);
  assert.equal(JSON.stringify(other.boss20),state);
 }
});

test('Een zelfstandig bestuur toetst dezelfde terugkeer bij de voordracht, bij afkoop en bij betaling',()=>{
 // Controlled vacancy as in coach-switch.test.mjs. Only the prior
 // employment record differs. No candidate or interview is guaranteed.
 const initial=C.createWorld('c23',13),t=initial.teams.c0,src=initial.teams.c13,b=src.boss20;
 initial.day=63;J.cover(initial,t);B.sync(initial);
 t.board20.patience=1;t.clubStyle=src.style;
 Object.assign(b.deal21,{until:3,years:3});
 b.record22=[{year:1,club:src.id,w:6,d:0,l:0,opposition:378,base:360}];
 B.current(initial).form[b.id]=Array.from({length:6},(_,i)=>[14+i*7,src.id,'league/Nederland/1',2,0,90,63,0,60]);
 for(const past of [false,true]){
  const w=structuredClone(initial),target=w.teams.c0,other=w.teams.c13,coach=other.boss20;
  if(past){
   const day=B.stamp(w,0);
   (coach.jobs??=[]).push(target.id);
   w.hall32.spells.unshift({id:coach.id,c:target.id,start:day-365,end:day-180,contractUntil49:4});
  }
  R.invalidate(w);
  for(;w.day<=84;w.day+=7)J.coachInterest(w);
  const shortlist=w.hall32.watch.find(x=>x.c===target.id&&x.id===coach.id);
  assert.equal(shortlist?.at,other.id);
  const prior=target.cash,owner=other.cash,contract=coach.deal21;
  const interim=D.dueSalary10(w,target.boss20.deal21,D.portion11(w));
  const owed=D.dueSalary10(w,contract,D.portion11(w));
  const earned=coach.earned21||0;
  J.coachInterest(w);
  const record=target.coachAppointment,appointment=target.boss20.deal21;
  assert.equal(target.boss20.id,coach.id);
  const sign=past?0:Math.round(appointment.pay*.04);
  assert.equal(record.fee,sign);
  assert.equal(record.buyout,contract.buy);
  assert.equal(M.round9(prior-target.cash),M.round9(interim+record.buyout+sign));
  assert.equal(M.round9(other.cash-owner),M.round9(record.buyout-owed));
  assert.equal(target.boss20.earned21,M.round9(earned+owed+sign));
  assert.equal(F.start(w,target,appointment),false);
  assert.equal(target.boss20.earned21,M.round9(earned+owed+sign));
 }
});
