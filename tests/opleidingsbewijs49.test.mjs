import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_board:B,world_coach_record:R,world_coach_talk:T,world_jobs:J,world_deals:D,world_education:E,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const world=C.createWorld('c0',13);
const load=()=>structuredClone(world);

test('286 · Aanvraag tijdens een echte sollicitatie gebruikt de waarnemer die de taken bij ondertekening weer overneemt.',()=>{
 const w=load(),t=w.teams.c4;
 w.day=40;w.private21.contract.buy=0;J.cover(w,t);H.sync(w);
 const interim=t.boss20;
 assert.ok(T.apply(w,t.id));w.day+=4;J.coachInterest(w);
 const r=T.current(w,t.id);assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,start:w.year,pay:Math.ceil(.78*r.terms.pay),sign:2}),'');
 const q=E.offer(w,'me','tactics',50,true,r);
 assert.ok(q.ok&&q.leave);
 const before=E.assistant(w,t,false,q);
 assert.equal(t.assistant40,undefined);
 assert.ok(E.request(w,r,q).ok);assert.equal(T.sign(w,r),'');
 assert.equal(t.assistant40.id,interim.id);
 const p=E.current(w)[0];
 w.day=p.due;E.day(w);
 assert.equal(p.lessons[0][4],interim.name);
 assert.equal(t.lesson49.name,before.name);
 assert.deepEqual(E.assistant(w,t),before);
 assert.ok(S.validWorld(w));
});

test('286 · Een diploma en de toepassingskennis blijven samen na export. Verlies van één van beide, een verkeerde datum of afwijkende kwaliteit valt op.',async()=>{
 const w=load();
 w.day=8;
 D.payroll21(w,D.portion11(w),w.teams.c0);
 assert.ok(E.enrol(w,E.offer(w,'me','social')).ok);
 const p=E.current(w)[0];
 while(w.day<120&&p.state!=='passed'){
  if(p.state==='resit')assert.ok(E.action(w,'me',p.key,'resit').ok);
  assert.ok(p.due>w.day);w.day=p.due;E.day(w);E.closeDay(w);
 }
 assert.equal(p.state,'passed');
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const copy=(await S.readBackupFile(file)).w;
 assert.ok(S.validWorld(copy));
 for(const damage of [
  x=>delete x.practice49.me.social,
  x=>delete x.education49.people.me,
  x=>x.practice49.me.social.day++,
  x=>x.practice49.me.social.quality/=2,
  x=>x.education49.people.me.plans[0].end[1]++,
  x=>delete x.practice49,
  x=>delete x.education49
 ]){
  const broken=structuredClone(copy);damage(broken);
  assert.equal(S.validWorld(broken),false,String(damage));
 }
});

test('286 · Gewone en eigenaarswedstrijden volgen dezelfde trainer. De rol, wedstrijddag en dienstperiode bepalen welk bewijs meetelt.',()=>{
 const w=load(),t=w.teams.c0,b=t.boss20;
 const list=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(0,6);
 assert.equal(list.length,6);
 const first=list[0];
 w.day=first.day;C.simulateFixture(w,first);
 assert.equal(first.trainers22,undefined);
 assert.equal(first.summary23[0][Number(first.a===t.id)][0],b.id);
 w.day=list.at(-1).day+1;
 const quote=()=>E.offer(w,b.id,'tactics',100,true);
 // Isolate how the board treats equal evidence, independent of which
 // result the real opening match produced.
 for(const f of list){
  f.summary23=[[[w.teams[f.h].boss20.id],[w.teams[f.a].boss20.id]]];
  f.sc=f.a===t.id?[1,0]:[0,1];
 }
 const lost=quote();
 for(const f of list)f.trainers22={[t.id]:b.id};
 assert.deepEqual(quote(),lost);
 for(const f of list){delete f.trainers22;f.sc.reverse()}
 const won=quote();
 assert.ok(won.share>lost.share);
 for(const f of list)f.summary23[0][Number(f.a===t.id)][0]='voorganger';
 const neutral=quote();
 assert.ok(won.share>neutral.share&&neutral.share>lost.share);
 for(const f of list)f.summary23[0][Number(f.a===t.id)][0]=b.id;
 t.coachAppointment={year:w.year,day:w.day};
 assert.deepEqual(quote(),neutral);
 t.coachAppointment.day=first.day;
 assert.deepEqual(quote(),won);
 for(const f of list){f.type='wait';f.pool21=true}
 assert.deepEqual(quote(),won);
 for(const f of list)delete f.pool21;
 assert.deepEqual(quote(),neutral);
});
test('286 · De eigenaar bestuurde de schijven. De club houdt de uitslag, de AI-trainer krijgt geen onterecht krediet of nadeel.',()=>{
 const w=load(),t=w.teams.c4,b=t.boss20;
 const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(0,6);
 w.day=games.at(-1).day+1;
 const offer=()=>E.offer(w,b.id,'tactics',100,true);
 for(const f of games){f.sc=f.a===t.id?[1,0]:[0,1]}
 const before=offer();
 for(const f of games){f.trainers22={[t.id]:b.id};f.human22=t.id}
 assert.deepEqual(offer(),before);
 for(const f of games)delete f.human22;
 assert.ok(offer().share<before.share);
});

test('285 · Actuele vorm beslist over vertrouwen. Dezelfde meetwaarden tellen bij het vaststellen van het loon eenmaal mee.',()=>{
 function negotiate(sign,prior=0,trust=0,legacy=false){
  const w=load(),t=w.teams.c0;
  const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day).slice(0,8);
  w.day=games.at(-1).day+1;
  w.private21.trust[t.id]=trust;
  const form=H.current(w).form.me=games.map((f,i)=>{
   f.sc=[1,1];
   const side=Number(f.a===t.id);
   f.summary23=[[[w.teams[f.h].boss20.id],[w.teams[f.a].boss20.id]]];
   if(legacy===true)f.sc[side]+=(i<4?-1:1)*sign;
   const missing=legacy===true||legacy==='partial'&&i%2;
   return [f.day,t.id,H.key(f),...f.sc,missing?null:(i<4?1:-1)*sign*80,65,0,65,side?f.h:f.a];
  });
  // Independent earlier data in another competition. It must still
  // distinguish two otherwise equal incumbents in the same negotiation.
  if(prior)form.unshift([2,t.id,'cup/Nederland',1,1,prior,65,0,65,'c11']);
  R.invalidate(w);
  const review=B.boardReport(w),record=R.track(w,'me');
  const r=T.invite(w,t);
  if(r.state==='Afgewezen')return {review,record,refused:r.message};
  assert.ok(T.bargain(w,r));
  const terms={...r.terms,pay:Math.round(r.terms.pay*1.3)};
  const reply=D.coachDeal21(w,t.id,terms);
  assert.ok(reply.counter,JSON.stringify(reply));
  return {review,record,pay:reply.counter.pay};
 }
 const fading=negotiate(1),rising=negotiate(-1),neutral=negotiate(0);
 assert.ok(fading.review.trust<neutral.review.trust&&neutral.review.trust<rising.review.trust);
 assert.equal(fading.review.measured,4);
 assert.equal(fading.record,rising.record);
 assert.equal(fading.pay,rising.pay);
 assert.equal(fading.pay,neutral.pay);
 assert.ok(negotiate(0,80).pay>negotiate(0,-80).pay);
 assert.ok(negotiate(0,0,5).pay>negotiate(0,0,-5).pay);
 assert.match(negotiate(0,0,-24).refused,/vertrouwen/);
 assert.match(negotiate(1,0,-16).refused,/vertrouwen/);
 assert.ok(negotiate(-1,0,-16).pay>0);
 const mixed=negotiate(1,0,0,'partial'),opposite=negotiate(-1,0,0,'partial');
 assert.equal(mixed.review.measured,2);
 assert.notEqual(mixed.review.form,opposite.review.form);
 assert.equal(mixed.pay,opposite.pay);
 const won=negotiate(1,0,0,true),lost=negotiate(-1,0,0,true);
 assert.equal(won.review.measured,0);
 assert.equal(won.review.results,lost.review.results);
 assert.equal(won.record,lost.record);
 assert.ok(won.pay>lost.pay);
});
test('285 · Gelijk profiel, club en voorwaarden geven dezelfde loonbasis en feitelijke loonbetaling voor AI en speler.',()=>{
 const w=load(),ai=load(),t=w.teams.c0,u=ai.teams.c0;
 const b=ai.globe20.coaches.shift();
 ai.unemployed20={year:ai.year,day:ai.day,boss:u.boss20,rating:u.manager,rep:u.boss20.reputation};
 u.boss20={...u.boss20,id:b.id,name:b.name,deal21:ai.private21.contract};
 ai.private21.contract=null;
 const candidate={...u.boss20,rating:u.manager};
 for(const target of ['c0','c4','c100']){
  const human=w.teams[target],other=ai.teams[target];
  for(const year of [w.year,w.year+1]){
   const own=D.draftCoach21(w,human,year,D.applicant10(w)),auto=D.draftCoach21(ai,other,year,candidate);
   assert.deepEqual(own,auto);
  }
 }
 const cash=t.cash,old=w.private21.cash,earned=u.boss20.earned21||0;
 for(const day of [8,42,91,91]){
  w.day=ai.day=day;
  D.payroll21(w,D.portion11(w),t);
  D.payroll21(ai,D.portion11(ai),u);
  assert.equal(t.cash,u.cash);
  assert.equal(w.private21.cash-old,u.boss20.earned21-earned);
 }
 assert.ok(t.cash<cash);
});
