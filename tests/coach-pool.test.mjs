import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_coach_record:R,hall32:H,world_jobs:J,world_finance:B,world_coach_finance:F,world_coach_market:M}=await engine();
const {world_career:ui,world_storage:S,ui_coach_record:screen}=await engine('ui/game.js','ui/career.js');

test('vrije trainers staan vanaf de start in beide bundels, zonder fictieve resultaten of werkgever',()=>{
 const w=C.createWorld('c23',23901),pool=w.globe20.coaches;
 assert.ok(pool.length>0);
 assert.deepEqual(pool,ui.createWorld(null,23901).globe20.coaches);
 const live=H.live(w),free=R.ranking(w).filter(r=>!r.c);
 assert.equal(new Set(pool.map(b=>b.id)).size,pool.length);
 assert.equal(free.length,pool.length);
 assert.ok(new Set(pool.map(b=>b.origin22)).size>1);
 assert.ok(new Set(pool.map(b=>b.rating)).size>1);
 for(const b of pool){
  assert.equal(live.get(b.id).b,b);
  assert.ok(R.code(b.origin22)&&b.name&&b.age>0&&Number.isFinite(b.style));
  assert.ok(b.craft32&&Number.isFinite(b.reputation));
  assert.deepEqual(b.jobs,[]);
  assert.equal(b.deal21,undefined);
  assert.equal(b.record22,undefined);
  assert.ok(!w.hall32.spells.some(s=>s.id===b.id));
  assert.equal(R.track(w,b.id),50);
 }
 assert.ok(screen.ranking(w,{place:'open'}).includes('bio32:'+free[0].id+':Profiel'));
 assert.ok(S.validWorld(w));
 assert.equal(C.createWorld('c0',23901,['c0','c1','c2','c3']).globe20,undefined);
});

test('herladen en een lege markt leiden niet tot nieuwe instroom',()=>{
 const w=C.createWorld('c0',13),initial=structuredClone(w.globe20.coaches);
 const save=JSON.parse(JSON.stringify(w));
 D.init20(save);H.sync(save);
 assert.ok(S.validWorld(save));
 assert.deepEqual(save.globe20.coaches,initial);
 save.globe20.coaches=[];
 D.init20(save);H.sync(save);
 assert.deepEqual(save.globe20.coaches,[]);
 delete save.globe20;
 D.init20(save);
 assert.deepEqual(save.globe20.coaches,[]);
});

test('een vrije trainer kan een interim opvolgen en verdwijnt dan ook bij andere clubs uit de vrije markt',()=>{
 const w=C.createWorld(null,13),pool=new Map(w.globe20.coaches.map(b=>[b.id,b]));
 for(w.day=7;w.day<=35;w.day+=7)J.coachInterest(w);
 const hires=Object.values(w.teams).filter(t=>pool.has(t.boss20.id));
 assert.ok(hires.length);
 for(const t of hires){
  const b=t.boss20;
  assert.equal(b.name,pool.get(b.id).name);
  assert.deepEqual(b.craft32,pool.get(b.id).craft32);
  assert.equal(b.deal21.club,t.id);
  assert.ok(!w.globe20.coaches.some(x=>x.id===b.id));
  assert.equal(H.live(w).get(b.id).c,t.id);
  assert.equal(w.hall32.spells.filter(s=>s.id===b.id&&!s.end).length,1);
 }
 const save=JSON.parse(JSON.stringify(w));
 D.init20(save);H.sync(save);
 assert.ok(S.validWorld(save));
 assert.deepEqual(save.globe20.coaches,w.globe20.coaches);
});

function owner(player='c23'){
 const w=C.createWorld(player,123),t=w.teams.c0;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 if(player!=='c0')w.day=40;
 return {w,t,src:w.teams.c4};
}

test('een eigenaar kan vrijen uit dezelfde markt benaderen en een vrijwillig aanvaarde overeenkomst sluiten',()=>{
 const {w,t}=owner('c0');
 const ids=new Set(w.globe20.coaches.map(b=>b.id));
 const o=D.ownerCandidates21(w,t).find(x=>ids.has(x.id)&&!x.reason);
 assert.ok(o);
 D.offerOwner21(w,t,o.id,o.pay,o.freedom);
 assert.equal(t.boss20.id,o.id);
 assert.ok(!w.globe20.coaches.some(b=>b.id===o.id));
 assert.ok(!D.ownerCandidates21(w,t).some(b=>b.id===o.id));
 assert.equal(H.live(w).get(o.id).c,t.id);
 assert.equal(t.boss20.deal21.pay,o.pay);
});

test('eigenaar betaalt de bronclub, vereffent het oude contract en betaalt het nieuwe vanaf de overstap',()=>{
 const {w,t,src}=owner(),old=t.boss20,next=src.boss20,from=src.cash,to=t.cash;
 const [o]=D.ownerCandidates21(w,t,src.id);
 const due=c=>D.accrual10(c.pay,D.portion11(w));
 const srcSalary=due(next.deal21),exit=F.severance(w,old.deal21)+due(old.deal21);
 assert.equal(o.id,next.id);
 assert.ok(o.buyout>0&&M.acceptsMove(w,t,src,{pay:o.pay,freedom:o.freedom,years:2}));
 assert.match(D.offerOwner21(w,t,o.id,o.pay,o.freedom,2,o),/^Aangesteld/);
 assert.equal(t.cash,B.round9(to-exit-o.buyout-o.sign));
 assert.equal(src.cash,B.round9(from+o.buyout-srcSalary));
 assert.equal(src.boss20.caretaker21,true);
 assert.equal(t.boss20.id,next.id);
 assert.equal(t.boss20.earned21,B.round9(srcSalary+o.sign));
 assert.equal(t.boss20.deal21.startDay34,w.day);
 assert.equal(t.boss20.deal21.paid,due(t.boss20.deal21));
 assert.equal(t.coachAppointment.from,src.id);
 assert.equal(t.coachAppointment.buyout,o.buyout);
 assert.equal(w.hall32.spells.filter(e=>e.c===t.id).length,2);
 assert.equal(w.globe20.coaches.filter(b=>b.id===old.id).length,1);
 assert.equal(w.globe20.coaches.some(b=>b.id===next.id),false);
 const save=JSON.parse(JSON.stringify(w));
 D.init20(save);H.sync(save);D.payroll21(save,D.portion11(save));
 assert.equal(save.teams[t.id].cash,t.cash);
 assert.equal(save.teams[src.id].cash,src.cash);
 assert.equal(H.live(save).get(next.id).c,t.id);
 assert.ok(S.validWorld(save));
});

test('afwijzing, lopende sollicitatie, gewijzigde afkoopsom en onvoldoende ruimte kunnen geen wissel afdwingen',()=>{
 const {w,t,src}=owner(),other=w.teams.c1;
 const before=[t,src,other].map(a=>[a.boss20.id,a.cash]);
 const [o]=D.ownerCandidates21(w,t,src.id),[refusal]=D.ownerCandidates21(w,t,other.id);
 const send=x=>D.offerOwner21(w,t,x.id,x.pay,x.freedom,2,x);
 assert.equal(M.acceptsMove(w,t,other,{pay:refusal.pay,years:2,freedom:refusal.freedom}),false);
 assert.match(send(refusal),/blijf liever/);
 assert.match(send(refusal),/niet meer beschikbaar/);
 assert.deepEqual(D.ownerCandidates21(w,t,w.club),[]);
 w.applications=[{id:src.id,year:w.year,state:'Uitnodiging'}];
 assert.match(send(o),/niet meer beschikbaar/);
 w.applications=[];
 const quote={...o,buyout:o.buyout-1};
 assert.match(send(quote),/gewijzigd/);
 t.cash=1;
 assert.doesNotMatch(send(o),/^Aangesteld/);
 assert.equal(t.cash,1);
 t.cash=before[0][1];
 w.private21.next=D.draftCoach21(w,src,2);
 assert.doesNotMatch(send(o),/^Aangesteld/);
 assert.deepEqual([t,src,other].map(a=>[a.boss20.id,a.cash]),before);
});

test('na de interimperiode blijft de assistent dezelfde persoon, ook bij een volgend contracteinde',()=>{
 const {w,t,src}=owner();
 assert.match(D.ownerDismiss21(w,t),/assistent/);
 const assistant=t.boss20;
 w.day+=7;
 const [o]=D.ownerCandidates21(w,t,src.id);
 assert.match(D.offerOwner21(w,t,o.id,o.pay,o.freedom,2,o),/^Aangesteld/);
 assert.equal(t.assistant40.id,assistant.id);
 assert.ok(!w.globe20.coaches.some(b=>b.id===assistant.id));
 t.boss20.deal21.until=w.year;
 D.ownerYear21(w,t,{division:t.division,next:t.division,place:3});
 assert.equal(t.boss20.id,assistant.id);
 assert.equal(t.boss20.age,assistant.age+1);
 assert.equal(t.boss20.deal21,undefined);
 w.year++;w.day=0;
 D.init20(w);
 assert.equal(t.boss20.deal21.start,w.year);
 assert.equal(t.boss20.deal21.paid,0);
});
