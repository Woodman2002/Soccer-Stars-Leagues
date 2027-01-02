import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_jobs:J,world_coach_market:M,world_coach_record:R,
 world_coach_talk:T,world_education:E,world_finance:F,hall32:H}=await engine();
const {world_storage:S,world_jobs:browser}=await engine('ui/game.js','ui/desk.js');

// Isolate a vacancy at a club on target. The candidate performed well at
// a smaller club but is still under contract for two more seasons.
function vacancy(){
 const w=C.createWorld('c23',13),t=w.teams.c0,src=w.teams.c13,b=src.boss20;
 w.day=63;J.cover(w,t);H.sync(w);
 t.board20.patience=1;t.clubStyle=src.style;
 Object.assign(b.deal21,{until:3,years:3});
 b.record22=[{year:1,club:src.id,w:6,d:0,l:0,opposition:378,base:360}];
 H.current(w).form[b.id]=Array.from({length:6},(_,i)=>[14+i*7,src.id,'league/Nederland/1',2,0,90,63,0,60]);
 R.invalidate(w);
 return w
}
function reload(w){
 const x=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(x));
 D.init20(x);H.sync(x);T.migrate(x);
 assert.ok(S.validWorld(x));return x
}
function follow(w){
 const t=w.teams.c0,b=w.teams.c13.boss20,assistant=t.boss20;
 for(;w.day<=84;w.day+=7){
  J.coachInterest(w);
  assert.equal(t.boss20,assistant);
  const row=w.hall32.watch.find(x=>x.c===t.id&&x.id===b.id);
  assert.equal(row?.at,'c13');
  assert.ok(row.stage>=Math.min(3,1+(w.day-63)/7));
 }
}
test('Vacature bij een club op schema, lopend contract afgekocht en beide loonperiodes sluiten aan',()=>{
 const first=vacancy();
 follow(first);
 const w=reload(first),src=w.teams.c13,t=w.teams.c0,b=src.boss20,c=b.deal21,assistant=t.boss20;
 const portion=D.portion11(w),due=D.accrual10(c.pay,portion);
 const interim=assistant.deal21,interimDue=F.round9(D.accrual10(interim.pay,portion)-interim.paid);
 const before=[src.cash,t.cash];
 assert.ok(c.buy>0&&c.until>w.year);
 assert.ok(M.acceptsMove(w,t,src,D.draftCoach21(w,t,w.year,{...b,rating:src.manager})));
 assert.equal(M.acceptsMove(w,t,src,{pay:1,years:1,freedom:0}),false);
 browser.coachInterest(w);
 J.coachInterest(first);
 assert.deepEqual(t.coachAppointment,first.teams.c0.coachAppointment);
 const deal=t.boss20.deal21,job=t.coachAppointment;
 assert.equal(job.from,src.id);assert.equal(job.buyout,c.buy);
 assert.equal(deal.startDay34,w.day);assert.equal(deal.club,t.id);
 assert.equal(c.released,true);assert.equal(c.paid,due);
 assert.equal(F.round9(src.cash-before[0]),F.round9(c.buy-due));
 assert.equal(F.round9(t.cash-before[1]),F.round9(-interimDue-job.fee-c.buy));
 assert.equal(t.boss20.earned21,F.round9(due+job.fee));
 assert.equal(src.boss20.caretaker21,true);assert.equal(src.boss20.cover11,true);
 assert.equal(t.assistant40.id,assistant.id);
 assert.equal(t.boss20.jobs.at(-1),src.id);
 assert.equal(t.boss20.record22.at(-1).end34,w.day);
 assert.equal(t.boss20.record22.at(-1).shared,true);
 assert.deepEqual(t.boss20.craft32,b.craft32);
 assert.ok(w.hall32.offers.some(o=>o[1]===t.id&&o[2]===b.id&&o[4]));
 assert.equal(w.hall32.spells.find(x=>x.c===src.id&&x.id===b.id).why,'Overstap');
 assert.deepEqual(w.hall32.spells.filter(x=>x.id===b.id&&!x.end).map(x=>x.c),[t.id]);
 assert.equal(M.canApproach(w,t,true),false);
 assert.ok(!w.globe20.coaches.some(x=>x.id===b.id));
 const again=reload(w),a=again.teams.c0,s=again.teams.c13;
 M.interimSearch(again);D.payroll21(again,portion,a);D.payroll21(again,portion,s);
 assert.deepEqual([a.cash,s.cash],[t.cash,src.cash]);
 assert.equal(a.boss20.id,b.id);assert.equal(s.boss20.id,src.boss20.id);
 D.payroll21(again,1,a);
 assert.equal(a.boss20.earned21,F.round9(due+job.fee+deal.pay-deal.paid));
});

test('Een shortlist geeft geen vrijbrief bij een gewijzigd contract, gebruiker, eigenaar of insolventie',()=>{
 const base=vacancy();follow(base);
 assert.ok(!M.canApproach(base,base.teams.c23,true));
 for(const change of [
  (w,s)=>s.boss20.deal21.renew22={start:w.year+1},
  (w,s)=>s.policy21={},
  (w,s)=>w.owner21={active:s.id},
  (w,s)=>s.pending22=true,
  (w,s)=>s.insolvent22=true,
  (w,s)=>w.jobOffer={id:s.id,signed:true},
  (w,s)=>w.private21.next={club:s.id}
 ]){
  const w=structuredClone(base),t=w.teams.c0,s=w.teams.c13,b=s.boss20;
  change(w,s);
  assert.ok(!M.canApproach(w,s,true));
  M.coachReview(w,t,1,1,true);
  assert.equal(s.boss20,b);assert.notEqual(t.boss20.id,b.id);
 }
 const t=base.teams.c0,s=base.teams.c13,b=s.boss20;
 b.deal21.buy=t.cash+1;
 M.coachReview(base,t,1,1,true);
 assert.equal(s.boss20,b);assert.notEqual(t.boss20.id,b.id);
});

test('Zonder financiële ruimte blijft de assistent, ook bij serieuze belangstelling',()=>{
 const w=vacancy();follow(w);
 const t=w.teams.c0,b=t.boss20,s=w.teams.c13,other=s.boss20;
 t.watch11={level:5};const balance=[s.cash,t.cash];
 M.interimSearch(w);
 assert.equal(t.boss20,b);assert.equal(s.boss20,other);
 assert.deepEqual([s.cash,t.cash],balance);
});

test('Dezelfde lokale trainer wordt niet opnieuw gemaakt na vertrek of een nieuwe aanstelling',()=>{
 const w=vacancy(),t=w.teams.c0,b=t.boss20;
 w.day=91;
 const [departed,hired,retired,other]=Array.from({length:4},(_,i)=>M.local25(w,t,i));
 departed.jobs=[t.id];
 departed.record22=[{year:w.year,club:t.id,w:3,d:0,l:0,end34:63}];
 w.globe20.coaches=[departed,retired];
 w.teams.c1.boss20=hired;w.teams.c2.boss20=other;
 H.sync(w);
 w.globe20.coaches=[departed];
 H.sync(w);
 assert.equal(M.coachReview(w,t,1,1,true),null);
 assert.equal(t.boss20,b);
 assert.equal(w.teams.c1.boss20,hired);
 assert.equal(w.globe20.coaches[0],departed);
});

test('Een aflopend contract laat de overstap na dit seizoen zonder afkoop toe',()=>{
 const w=vacancy();follow(w);
 const t=w.teams.c0,s=w.teams.c13,b=s.boss20,cash=s.cash;
 assert.ok(!M.canApproach(w,s,false));
 b.deal21.until=w.year;w.finished=true;
 const job=M.coachReview(w,t,1,1);
 assert.equal(job.from,s.id);assert.equal(job.buyout,0);
 assert.equal(t.boss20.id,b.id);assert.equal(t.boss20.deal21.start,w.year+1);
 assert.equal(s.cash,cash);assert.equal(s.boss20.caretaker21,true);
 assert.equal(s.boss20.year,w.year+1);
});

test('Bij een geërfde achterstand weegt alleen het eigen werk sinds de aanstelling',()=>{
 const w=vacancy();follow(w);J.coachInterest(w);
 const t=w.teams.c0,id=t.boss20.id;
 assert.equal(t.coachAppointment.day,w.day);
 t.board20.patience=0;t.board20.immediate=1;
 t.boss20.deal21.until=w.year+1;
 w.day=172;w.finished=true;
 for(const [games,grade,fire] of [[0,0,false],[6,-100,false],[7,50,false],[7,-100,true]]){
  const u=structuredClone(w),club=u.teams[t.id],season=H.current(u);
  for(let i=0;i<games;i++)season.form[id].push([97+i*7,t.id,'league/Nederland/0',0,1,grade,65,0,70]);
  const job=M.coachReview(u,club,8,1);
  assert.equal(!!job,fire);
  assert.equal(club.boss20.id===id,!fire);
 }
});

test('17-17 · De lesvervanger neemt bij een directe overstap over. Terugbetaling, salaris en afkoop sluiten elk één keer aan.',()=>{
 const w=vacancy(),src=w.teams.c13,b=src.boss20,t=w.teams.c0,c=b.deal21;
 const {round9:round}=F;
 src.board20.finance=.95;
 D.payroll21(w,D.portion11(w),src);
 const q=E.offer(w,b.id,'tactics',50,true);
 assert.ok(q.ok&&q.share&&q.leave&&q.bound);
 assert.ok(E.enrol(w,q).ok);
 const p=E.current(w,b.id)[0];
 J.coachInterest(w);
 w.day=p.due;E.day(w);E.closeDay(w);
 const substitute=src.assistant40.id;
 assert.equal(p.done,1);
 w.day=70;follow(w);
 const old=src.cash,buyer=t.cash,own=E.funds(w,b),portion=D.portion11(w);
 const salary=D.dueSalary10(w,c,portion),interim=D.dueSalary10(w,t.boss20.deal21,portion);
 const refund=E.repayment(w,p);
 assert.ok(refund>0&&refund<p.clubPaid);
 J.coachInterest(w);
 const job=t.coachAppointment;
 assert.equal(t.boss20.id,b.id);
 assert.equal(src.boss20.id,substitute);
 assert.equal(p.state,'paused');
 assert.equal(p.repaid,refund);
 assert.equal(p.refunds.length,1);
 assert.equal(round(src.cash-old),round(c.buy-salary+refund));
 assert.equal(round(buyer-t.cash),round(job.fee+c.buy+interim));
 assert.equal(round(E.funds(w,t.boss20)-own),round(salary+job.fee-refund));
 const saved=reload(w);
 H.sync(saved);E.day(saved);E.closeDay(saved);
 const jobs=saved.hall32.spells.filter(s=>s.id===b.id);
 assert.deepEqual(jobs.map(x=>x.why),['Overstap',undefined]);
 assert.equal(jobs[0].end,jobs[1].start);
 assert.equal(saved.teams[src.id].cash,src.cash);
 assert.equal(saved.teams[t.id].cash,t.cash);
 assert.equal(E.current(saved,b.id)[0].refunds.length,1);
 assert.equal(E.funds(saved,saved.teams[t.id].boss20),E.funds(w,t.boss20));
 assert.ok(S.validWorld(saved));
});
