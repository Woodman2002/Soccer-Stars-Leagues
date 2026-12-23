import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_jobs:J,world_coach_market:M,hall32:H}=await engine();

test('Loonverleden, vacatures en zoektijd veranderen de afweging, nooit de vakkennis',()=>{
 const w=C.createWorld('c23',731),t=w.teams.c0,rival=w.teams.c1,b=w.globe20.coaches[0];
 const skills=structuredClone(b.craft32);
 b.record22=[{year:1,club:'c2',pay:460}];
 w.year=2;w.day=0;
 w.hall32.spells.push({id:b.id,c:'c2',start:H.stamp({year:1},0),end:H.stamp(w)});
 const now=J.expectations(w,t,b);
 assert.equal(J.yearsFree(w,b),0);
 assert.ok(now.pay>J.expectations(w,t,{...b,record22:[]}).pay);
 assert.deepEqual(now,J.expectations(w,t,{...b,record22:[],lastPay41:460}));
 w.year+=3;
 const later=J.expectations(w,t,b);
 assert.ok(later.pay<now.pay&&later.level<now.level);
 assert.deepEqual(later,J.expectations(JSON.parse(JSON.stringify(w)),t,b));
 const z={id:b.id,c:t.id,stage:3,pay:500};
 w.hall32.watch.push(z);
 assert.deepEqual(J.expectations(w,t,b),later);
 z.c=rival.id;z.stage=1;
 assert.deepEqual(J.expectations(w,t,b),later);
 z.stage=3;
 assert.ok(J.expectations(w,t,b).pay>later.pay);
 assert.equal(J.leaveProfession(w,b),false);
 H.review(w);assert.deepEqual(b.craft32,skills);
});

test('Stoppen na langdurig zoeken blijft persoonlijk, reproduceerbaar en los van het aantal kandidaten',()=>{
 const w=C.createWorld('c23',24109);
 const decisions=new Set();
 const pool=w.globe20.coaches;
 for(const b of pool)assert.equal(J.leaveProfession(w,b),false);
 w.year=5;
 for(const b of pool){
  const before=J.leaveProfession(w,b);
  decisions.add(before);
  w.globe20.coaches=[b];
  assert.equal(J.leaveProfession(w,b),before);
  w.globe20.coaches=pool;
 }
 assert.equal(decisions.size,2);
 w.day=172;w.finished=true;
 w.history=[{year:w.year,clubs:{},board:{trust:50}}];
 const stopped=pool.find(b=>J.leaveProfession(w,b)&&!M.retiring25(w,b,b.age+1));
 assert.ok(stopped);
 D.season20(w,{});H.sync(w);
 assert.equal(H.live(w).has(stopped.id),false);
 assert.equal(w.hall32.names[stopped.id],stopped.name);
 assert.ok(w.hall32.people[stopped.id]);
});

test('Bij een aflopend contract kan een zwakkere competitie de doorslag geven, een doorlopend contract blijft geldig',()=>{
 const w=C.createWorld('c23',147),t=w.teams.c0,b=t.boss20,d=b.deal21;
 const offer={pay:d.pay,years:2,freedom:1};
 Object.assign(b,{values32:{loyalty:0,ambition:100},reputation:90});
 d.until=w.year;
 const level=w.strength[t.country];
 t.division=0;level[0]=80;level[3]=43;
 assert.equal(J.declinesRenewal(w,t,offer),false);
 t.division=3;
 assert.equal(J.declinesRenewal(w,t,offer),true);
 b.values32={loyalty:95,ambition:8};
 assert.equal(J.declinesRenewal(w,t,offer),false);
 b.values32={loyalty:0,ambition:100};
 d.until=w.year+2;
 assert.equal(J.declinesRenewal(w,t,offer),false);
 w.finished=true;w.day=172;
 const before=structuredClone(d);
 assert.equal(M.coachReview(w,t,3,3),null);
 assert.equal(t.boss20,b);assert.deepEqual(d,before);
});

test('Volledige afkoop telt al bij het ontslagbesluit, ook bij een kleine vaste vergoeding',()=>{
 const w=C.createWorld('c23',2741),t=w.teams.c0,b=t.boss20,d=b.deal21;
 w.finished=true;w.day=172;
 Object.assign(d,{years:3,until:w.year+2,fullExit:true,pay:240,exit:10});
 t.cash=350;
 assert.equal(M.coachReview(w,t,8,1),null);
 assert.equal(t.boss20,b);assert.equal(t.cash,350);
});

test('De definitieve voorwaarden tellen na de licentie. Een getekende verlenging blijft geldig',()=>{
 const w=C.createWorld('c23',156),t=w.teams.c0,b=t.boss20,d=b.deal21;
 w.year=2;w.day=0;
 t.coachReviewSeason=d.until=1;
 Object.assign(b,{values32:{loyalty:5,ambition:90,security:95},age:52});
 t.division=3;d.pay=2000;
 const signed=structuredClone(w),other=signed.teams[t.id],c=other.boss20.deal21;
 c.renew22={start:w.year,pay:500,years:2};c.until=3;
 D.init20(w);H.sync(w);
 assert.equal(t.boss20.caretaker21,true);
 assert.equal(t.boss20.deal21.start,w.year);
 assert.equal(w.globe20.coaches.find(a=>a.id===b.id).lastPay41,2000);
 assert.equal(w.hall32.spells.findLast(s=>s.id===b.id).why,'Vrijwillig vertrek');
 D.init20(w);H.sync(w);
 assert.equal(w.globe20.coaches.filter(a=>a.id===b.id).length,1);
 D.init20(signed);H.sync(signed);
 assert.equal(other.boss20.id,b.id);assert.equal(c.pay,500);
});

test('Een offerte voor het nieuwe seizoen gebruikt het nieuwe inkomstenpakket en laat bestaand loon intact',()=>{
 const w=C.createWorld('c23',962),t=w.teams.c0,c=t.boss20.deal21;
 const before=structuredClone(c);
 w.day=44;w.rights41From=w.year+1;
 t.division=3;
 const active=D.draftCoach21(w,t,w.year),next=D.draftCoach21(w,t,w.year+1);
 assert.ok(active.pay>next.pay);
 w.rights41From=w.year;
 assert.equal(D.draftCoach21(w,t,w.year).pay,next.pay);
 assert.deepEqual(c,before);
});
