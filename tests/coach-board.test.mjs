import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_jobs:J,world_coach_talk:T,hall32:H,
 world_education:E,world_finance:F,world_coach_finance:Ledgers,
 core_match:M,core_clock:K,core_ai:A}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');

// These isolated fixtures exercise the board only. No set score is ever
// used by the season runner or for conclusions about competition balance.
const club='c68';
function season(user=false,prepare){
 const w=C.createWorld(user?club:'c0',23901),t=w.teams[club];
 prepare?.(w,t);
 const matches=w.fixtures.filter(f=>f.type==='league'&&[f.a,f.h].includes(club)).sort((a,b)=>a.day-b.day);
 const lose=(f,win=false)=>{f.sc=(f.a===club)!==win?[2,0]:[0,2];f.winner=f.sc[0]?f.h:f.a};
 for(const f of matches.slice(0,7))lose(f);
 w.day=matches[6].day+1;
 t.board20.patience=.2;t.board20.immediate=.8;
 return {w,t,matches,lose}
}
test('Het bestuur kijkt naar eigen wedstrijden, herstel en financiële ruimte',()=>{
 const {w,t,matches,lose}=season(),b=t.boss20;
 for(const f of matches.slice(0,4))f.summary23=[[[b.id],[b.id]]];
 for(const f of matches.slice(4,7))f.summary23=[[['vorige'],['vorige']]];
 J.coachInterest(w);
 assert.equal(t.boss20,b,'geen ontslag voor de reeks van een ander');
 for(const f of matches.slice(4,7))delete f.summary23;
 for(const f of matches.slice(5,7))lose(f,true);
 J.coachInterest(w);
 assert.equal(t.boss20,b,'de laatste twee duels zijn gewonnen');
 for(const f of matches.slice(5,7))lose(f);
 const cash=t.cash;
 t.cash=0;
 J.coachInterest(w);
 assert.equal(t.boss20,b,'de club kan geen vergoeding betalen');
 t.cash=cash;
 const original=w.fixtures.map(f=>f.sc);
 J.coachInterest(w);
 assert.notEqual(t.boss20.id,b.id);
 assert.deepEqual(w.fixtures.map(f=>f.sc),original);
});
test('Na een slechte reeks gaat de AI-trainer één keer naar de vrije markt en neemt de assistent over',()=>{
 const {w,t}=season(),b=t.boss20,id=b.id;
 b.record22=[{year:w.year,club:t.id,w:0,l:7,d:0,base:600,opposition:520}];
 J.coachInterest(w);
 const a=t.boss20;
 assert.ok(a.assistant40&&a.caretaker21&&a.cover11);
 assert.equal(a.deal21.club,t.id);
 assert.equal(a.deal21.exit,0);
 assert.equal(w.globe20.coaches.filter(x=>x.id===id).length,1);
 assert.equal(b.record22[0].end34,w.day);
 assert.equal(b.record22[0].shared,true);
 assert.equal(H.live(w).get(id).c,undefined);
 assert.ok(H.data(w).spells.some(x=>x.id===id&&x.why==='Ontslag'));
 const money=t.cash;
 J.coachInterest(w);
 assert.equal(t.cash,money);
 assert.equal(t.boss20.id,a.id);
 assert.equal(w.globe20.coaches.filter(x=>x.id===id).length,1);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
});
test('Dezelfde assistent kan een tweede keer waarnemen en houdt een eigen dossier',()=>{
 const {w,t}=season();
 J.coachInterest(w);
 const id=t.boss20.id;
 t.boss20.record22=[{year:w.year,club:t.id,w:1,d:0,l:0,base:94,opposition:86}];
 w.day+=28;
 J.coachInterest(w);
 assert.notEqual(t.boss20.id,id);
 assert.equal(t.assistant40.id,id);
 assert.equal(t.assistant40.record22[0].end34,w.day);
 assert.ok(S.validWorld(w));
 const damaged=structuredClone(w);
 damaged.globe20.coaches.push(damaged.teams[club].assistant40);
 assert.equal(S.validWorld(damaged),false,'een assistent kan niet ook vrij zijn');
 const copy=JSON.parse(JSON.stringify(w)),u=copy.teams[club];
 assert.ok(!copy.globe20.coaches.some(x=>x.id===id));
 copy.day++;
 J.cover(copy,u);
 assert.equal(u.boss20.id,id);
 assert.equal(u.boss20.record22[0].w,1);
 assert.equal(u.assistant40,undefined);
});
test('De kalender stopt bij sportief ontslag, laat een geldige save achter en hervat zonder herhaling',()=>{
 const {w,t}=season(true),id=w.club;
 C.advance(w,{until:w.day+1,stop:true});
 assert.equal(w.jobHistory?.at(-1).reason,'Ontslag');
 assert.equal(w.jobHistory.at(-1).from,id);
 assert.equal(w.jobHistory.at(-1).day,w.day);
 assert.ok(w.news.some(x=>x.msg.includes('ontslagen')));
 assert.equal(w.unemployed20.boss.id,'me');
 assert.equal(t.boss20.assistant40,true);
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));
 D.init20(copy);H.sync(copy);T.migrate(copy);
 C.advance(copy,{until:w.day,stop:false});
 assert.equal(copy.jobHistory.filter(x=>x.reason==='Ontslag').length,1);
 assert.ok(S.validWorld(copy));
});
test('Een divisielabel alleen verandert de speelsterkte en de gekozen zet niet',()=>{
 const w=C.createWorld('c23',23904);
 for(const id of ['c102','c68','c23','c33']){
  const t=w.teams[id],m=M.createMatch(t,w.teams.c16,{seed:178,first:0,perHalf:20});
  M.advanceAim(m,K.preparation(m));
  const other=structuredClone(m);
  other.teams[0].division=t.division===0?1:t.division-1;
  const before={},after={};
  assert.deepEqual(A.direct13(m,before),A.direct13(other,after));
  assert.ok(Number.isFinite(before.level));
  assert.equal(before.level,after.level);
 }
});

for(const user of [false,true])test('17-17 · '+(user?'Eigen trainer':'AI-trainer')+' krijgt één ontslag. Lesvervanging, interim en einde interim blijven afzonderlijk herkenbaar.',()=>{
 const {round9:round}=F;
 let id,assistant;
 const {w,t}=season(user,(w,t)=>{
  id=t.boss20.id;
  // Actual accrued wages fund the lesson. The old world has no course records.
  assert.equal(w.education49,undefined);
  w.day=8;D.payroll21(w,D.portion11(w),t);
  const quote=E.offer(w,id,'tactics',50,true);
  assert.ok(quote.ok&&quote.share&&quote.leave);
  assert.ok(E.enrol(w,quote).ok);
  const p=E.current(w,id)[0];
  const cash=t.cash,own=E.funds(w,t.boss20);
  w.day=p.due;E.day(w);H.sync(w);
  assistant=t.assistant40.id;
  assert.equal(p.done,1);
  assert.equal(t.lesson49.name,t.assistant40.name);
  assert.equal(round(cash-t.cash),p.clubPaid);
  assert.equal(round(own-E.funds(w,t.boss20)),p.selfPaid);
  assert.equal(round(p.clubPaid+p.selfPaid),E.courses.tactics.fee);
  assert.equal(t.boss20.id,id);
  assert.ok(!H.data(w).spells.some(x=>x.id===assistant));
  assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
  E.closeDay(w);
 });
 const p=E.current(w,id)[0],b=t.boss20,c=user?w.private21.contract:b.deal21;
 E.day(w);
 const cash=t.cash,own=E.funds(w,b),paid=p.clubPaid,total=round(D.dueSalary10(w,c,D.portion11(w))+Ledgers.severance(w,c));
 J.coachInterest(w);
 assert.equal(t.boss20.id,assistant);
 assert.equal(t.assistant40,undefined);
 assert.ok(t.boss20.caretaker21);
 assert.equal(t.boss20.deal21.exit,0);
 assert.equal(p.state,'paused','de clubafspraak eindigt op de ontslagdag');
 assert.deepEqual(p.detached,[w.year,w.day]);
 assert.equal(p.repaid,undefined);
 if(user){
  const bill=t.unpaid22.find(x=>x.settlement34);
  assert.ok(Ledgers.decide(w,t,bill,'reject'));
  assert.equal(w.unemployed20.boss.id,id);
 }else assert.equal(w.globe20.coaches.filter(x=>x.id===id).length,1);
 assert.equal(round(cash-t.cash),total);
 assert.equal(round(E.funds(w,b)-own),total);
 assert.equal(p.clubPaid,paid);
 E.closeDay(w);
 const save=JSON.parse(JSON.stringify(w)),u=save.teams[club];
 assert.ok(S.validWorld(save));
 H.sync(save);J.coachInterest(save);
 assert.equal(u.cash,t.cash);
 assert.equal(u.boss20.id,assistant);
 const interim=u.boss20,until=save.day+28;
 for(;save.day<until&&u.boss20.id===assistant;){
  save.day+=7;J.coachInterest(save);
 }
 assert.equal(u.assistant40?.id,assistant);
 assert.ok(!u.boss20.caretaker21);
 assert.equal(round(t.cash-u.cash),round(interim.deal21.paid-t.boss20.deal21.paid+u.coachAppointment.fee+(u.coachAppointment.buyout||0)));
 assert.ok(!save.globe20.coaches.some(x=>x.id===assistant));
 const jobs=H.data(save).spells.filter(x=>x.c===club);
 assert.deepEqual(jobs.map(x=>x.why),['Ontslag','Einde interim',undefined]);
 assert.deepEqual(jobs.map(x=>x.id),[id,assistant,u.boss20.id]);
 assert.equal(jobs[0].end,jobs[1].start);
 assert.equal(jobs[1].end,jobs[2].start);
 assert.equal(E.current(save,id)[0].clubPaid,paid);
 assert.ok(S.validWorld(save));
});
