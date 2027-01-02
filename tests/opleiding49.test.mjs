import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const modules49=await engine();
const {world_career:C,world_education:E,world_deals:D,world_training:T,world_coach_talk:Jobs,world_finance:F}=modules49;
const sample=C.createWorld('c0',23901);
function start(cash=10){
 const w=structuredClone(sample);
 w.private21.cash=cash;
 return w;
}
function go(w,p){
 E.closeDay(w);w.day=p.due;
 E.day(w);
 return w.education49.people.me;
}
test('286 · Aanvragen en onderhandelen kosten niets. Een les rekent privé en club precies eenmaal af, ook na opnieuw laden.',()=>{
 const w=start(),t=w.teams.c0,b=t.boss20;
 const plan=E.offer(w,'me','tactics',50,true);
 assert.ok(plan.ok,plan.reason);
 const owner=structuredClone(w);owner.owner21={active:t.id};
 const o=E.offer(owner,'me','tactics',50,true);
 assert.equal(o.share,50);assert.equal(o.leave,true);
 const cash=owner.teams.c0.cash,privateCash=owner.private21.cash;
 assert.equal(E.enrol(owner,o).ok,true);
 const p=E.current(owner,'me')[0];assert.ok(p);
 assert.equal(owner.teams.c0.cash,cash);
 assert.equal(owner.private21.cash,privateCash);
 const count=owner.private21.entries.length;
 go(owner,p);assert.equal(p.done,1);
 assert.ok(owner.teams.c0.lesson49);
 assert.equal(owner.private21.entries.length,count+1);
 assert.equal(owner.private21.cash,F.round9(privateCash-p.selfPaid));
 assert.equal(F.round9(cash-owner.teams.c0.cash),p.clubPaid);
 assert.equal(p.clubPaid,.088);assert.equal(p.selfPaid,.087);
 assert.equal(E.balance(p).own,.613);assert.equal(E.balance(p).club,.612);
 const copy=JSON.parse(JSON.stringify(owner));const after=structuredClone(copy);
 E.day(copy);assert.deepEqual(copy,after);
 assert.ok(E.valid(owner));
 assert.equal(E.enrol(owner,o).ok,false);
 while(p.done<2)go(owner,p);
 assert.equal(p.clubPaid,.175);assert.equal(p.selfPaid,.175);
 assert.equal(w.teams.c0.boss20,b);
});
test('286 · De les wijkt voor de wedstrijd. Pauze, hervatten en stoppen houden de eerder betaalde sessies intact.',()=>{
 const w=start(),t=w.teams.c0;
 const quote=E.offer(w,'me','market',0,false);
 assert.ok(E.enrol(w,quote).ok);
 const p=E.current(w,'me')[0];
 const d=p.due;w.fixtures.push({day:d,h:t.id,a:'c2',type:'friendly'});
 go(w,p);assert.equal(p.done,0);assert.ok(p.due>d);assert.equal(w.private21.cash,10);
 assert.match(p.reason,/wedstrijd/i);
 go(w,p);assert.equal(p.done,1);const cash=w.private21.cash;
 assert.ok(E.action(w,'me',p.key,'pause').ok);go(w,p);assert.equal(w.private21.cash,cash);
 assert.ok(E.action(w,'me',p.key,'resume').ok);
 assert.ok(E.action(w,'me',p.key,'stop').ok);
 assert.equal(E.current(w,'me').length,0);assert.equal(w.private21.cash,cash);
 assert.equal(E.diplomas(w,'me').length,0);
});
test('286 · Zonder club zelf betalen, zonder geld geen les. Andere trainer kan onder dezelfde voorwaarden meedoen.',()=>{
 const w=C.createWorld(null,23901);
 assert.equal(E.offer(w,'me','youth',50,true).ok,false);
 assert.equal(E.enrol(w,E.offer(w,'me','youth',0,false)).ok,false);
 w.private21.cash=10;
 assert.ok(E.enrol(w,E.offer(w,'me','youth',0,false)).ok);
 const p=E.current(w,'me')[0],ai=w.globe20.coaches[0];ai.earned21=10;
 assert.ok(E.enrol(w,E.offer(w,ai.id,'youth',0,false)).ok);
 go(w,p);assert.ok(p.done>0);assert.equal(p.clubPaid,0);
 assert.equal(E.current(w,ai.id)[0].selfPaid,p.selfPaid);
 assert.equal(E.funds(w,ai),w.private21.cash);
});
test('286 · Acht lessen, één rekening per les, gelijk verdeeld over het hele vak, met een onderbreking en wisseling van bestuur.',()=>{
 const w=start(),t=w.teams.c0,initial=t.cash;
 const q=E.offer(w,'me','tactics',50,true);
 assert.equal(q.share,50);assert.equal(q.leave,true);
 assert.ok(E.enrol(w,q).ok);
 const p=E.current(w)[0],next=E.dates(w,p).map(x=>x.day);
 const rating=t.manager,stats=structuredClone(t.boss20.craft32);
 t.board20=structuredClone(w.teams.c8.board20);
 for(let i=0;p.done<8&&i<70;i++){
  const before=p.done;
  go(w,p);
  if(p.done>before)assert.equal(p.last[1],next[before]);
  if(p.done===3&&before!==3){
   assert.ok(E.action(w,'me',p.key,'pause').ok);assert.equal(E.dates(w,p).length,0);
   E.closeDay(w);w.day+=6;
   assert.ok(E.action(w,'me',p.key,'resume').ok);
  }
  assert.ok(E.valid(w));
 }
 assert.equal(p.done,8);assert.equal(p.selfPaid,.7);assert.equal(p.clubPaid,.7);
 assert.equal(w.private21.cash,9.3);assert.equal(t.cash,F.round9(initial-.7));
 assert.equal(p.lessons.length,8);
 assert.deepEqual(p.lessons.map(s=>s.slice(2,4)),Array.from({length:8},(_,i)=>i%2?[.088,.087]:[.087,.088]));
 assert.ok(p.lessons.every(s=>s[4]));
 assert.equal(p.attempts,1);
 assert.deepEqual(t.boss20.craft32,stats);assert.equal(t.manager,rating);
 assert.deepEqual(E.balance(p),{own:0,club:0,left:0});
 const copy=JSON.parse(JSON.stringify(w));
 E.day(copy);assert.deepEqual(copy.education49,w.education49);assert.equal(copy.private21.cash,9.3);
 const corrupt=E.history(copy)[0];corrupt.lessons[2]=corrupt.lessons[0];
 assert.equal(E.valid(copy),false);
});
test('286 · De kalender verdeelt meerdere opleidingen over verschillende dagen. Een bondsinterland gaat ook voor.',()=>{
 const w=start();
 w.coach='Nederland';
 w.fixtures.push({day:1,h:w.coach,a:'Duitsland',type:'intl'});
 for(const key of ['social','tactics','market'])assert.ok(E.enrol(w,E.offer(w,'me',key,0,false)).ok);
 const list=E.current(w),planned=list.map(p=>E.dates(w,p).map(q=>q.day));
 const all=planned.flat();
 assert.ok(!all.includes(1));assert.equal(all.length,new Set(all).size);
 for(w.day=1;w.day<=Math.max(...all);w.day++){E.day(w);E.closeDay(w)}
 assert.deepEqual(list.map(p=>p.lessons.map(q=>q[1])),planned);
 assert.ok(list.every(p=>p.effort/p.done<.76));
 assert.ok(E.valid(w));
});
test('286 · Vertrek op eigen initiatief kost alleen het nog niet verdiende deel. Gedwongen vertrek en faillissement zijn vrijgesteld.',()=>{
 const base=start();base.private21.contract.until=base.year;
 const q=E.offer(base,'me','social',50,true);
 assert.ok(q.ok&&q.share&&q.bound,JSON.stringify(q));assert.ok(E.enrol(base,q).ok);
 go(base,E.current(base)[0]);
 const amount=E.repayment(base,E.current(base)[0]);
 assert.ok(amount>0&&amount<=E.current(base)[0].clubPaid);
 for(const reason of ['ontslag','failliet','overstap']){
  const w=structuredClone(base),t=w.teams.c0,p=E.current(w)[0],old=t.cash;
  if(reason==='failliet')t.insolvent22={year:w.year};
  w.private21.cash=.01;
  E.detach(w,t,t.boss20,reason!=='ontslag');
  const due=reason==='overstap';
  assert.equal(p.state,'paused');assert.equal(p.share,0);assert.equal(p.leave,false);
  assert.equal(p.owed||0,due?F.round9(amount-.01):0);
  assert.equal(t.cash,F.round9(old+Number(due)*.01));assert.equal(w.private21.cash,due?0:.01);
  E.detach(w,t,t.boss20,true);assert.equal(p.owed||0,due?F.round9(amount-.01):0);
  w.private21.cash=1;
  E.closeDay(w);w.day++;E.day(w);
  assert.equal(p.owed||0,0);assert.equal(p.repaid||0,due?amount:0);
  assert.equal(t.cash,F.round9(old+Number(due)*amount));
  assert.equal(E.repayment(w,p),0);assert.ok(E.valid(w));
 }
});
test('286 · Uitstel kan op de agenda, zonder toezegging of afboeking. Geldgebrek en een late aanvraag worden niet verborgen.',()=>{
 const w=start(),t=w.teams.c0;
 t.cash=0;t.salaryDue22=.01;
 const q=E.offer(w,'me','tactics',100,false);
 assert.equal(q.answer,'Uitgesteld');assert.equal(q.retry,w.day+7);
 assert.ok(E.remind(w,q).ok);assert.ok(E.remind(w,q).ok);
 assert.equal(w.education49.people.me.reminders.length,1);assert.ok(E.valid(w));
 const save=JSON.parse(JSON.stringify(w));
 save.day=q.retry;E.day(save);
 assert.equal(save.education49.people.me.reminders,undefined);
 assert.ok(save.news.some(item=>JSON.stringify(item).includes('opnieuw bekijken')));
 assert.equal(save.private21.cash,10);assert.equal(save.teams.c0.cash,0);
 assert.equal(E.current(save).length,0);
 assert.equal(E.remind(save,q).ok,false);
 w.day=170;
 const late=E.offer(w,'me','tactics',100,false);
 assert.equal(late.answer,'Geweigerd');assert.equal(late.retry,null);
 assert.ok(E.enrol(w,E.offer(w,'me','tactics')).ok);assert.equal(E.current(w)[0].share,0);
 assert.equal(w.education49.people.me.reminders.length,0);
});
test('286 · Een vaste assistent werkt door bij de selectie en de academie en kan later waarnemen. Bij een privéles blijft de eigen trainer beschikbaar.',()=>{
 const {world_jobs:J,talent29:A}=modules49;
 const w=start(),t=w.teams.c0,initial=A.staff(t).education;
 const preview=E.assistant(w,t);assert.equal(t.assistant40,undefined);
 assert.ok(E.enrol(w,E.offer(w,'me','tactics',50,true)).ok);
 const p=E.current(w)[0];go(w,p);
 const person=t.assistant40.id;
 assert.equal(t.lesson49.name,preview.name);assert.equal(t.lesson49.youth,preview.youth);
 assert.notEqual(A.staff(t).education,initial);
 E.closeDay(w);assert.equal(A.staff(t).education,initial);
 while(p.done<2)go(w,p);
 assert.equal(t.assistant40.id,person);assert.equal(t.lesson49.name,preview.name);
 E.closeDay(w);J.cover(w,t);
 assert.equal(t.boss20.id,person);assert.equal(t.boss20.name,preview.name);
 const extra=start();
 E.enrol(extra,E.offer(extra,'me','market'));
 go(extra,E.current(extra)[0]);assert.equal(extra.teams.c0.lesson49,undefined);
});
test('286 · Eerste proef, herkansing en stoppen. De uitslag staat na opnieuw laden vast. Een herkansing kost tijd en geen tweede lesgeld.',()=>{
 const w=start(),b=w.teams.c0.boss20;
 // Many concurrent courses and little prior experience affect preparation.
 b.values32={learning:10,discipline:12};
 for(const key of Object.keys(E.courses))assert.ok(E.enrol(w,E.offer(w,'me',key)).ok);
 for(w.day=1;w.day<=76;w.day++){
  E.day(w);E.closeDay(w);
  if(E.current(w).some(q=>q.state==='resit'))break;
 }
 const p=E.current(w).find(q=>q.state==='resit');
 assert.ok(p,'Geen mislukte praktijkproef in de testopstelling');
 const attempts=p.attempts,paid=p.selfPaid;
 assert.equal(attempts,1);assert.equal(p.exams.length,1);assert.ok(E.valid(w));
 for(const other of E.current(w))if(other!==p)assert.ok(E.action(w,'me',other.key,'stop').ok);
 assert.ok(E.action(w,'me',p.key,'resit').ok);
 assert.equal(p.due,w.day+7);
 const day=E.dates(w,p)[0];assert.ok(day.exam&&day.day>=p.due);
 const saved=JSON.parse(JSON.stringify(w));
 const initial=w.private21.cash;
 for(const x of [saved,w]){
  for(x.day++;x.day<=day.day;x.day++){E.day(x);E.closeDay(x)}
  const r=E.history(x).find(q=>q.key===p.key);
  assert.equal(r.attempts,2);assert.equal(r.selfPaid,paid);
  assert.equal(r.exams.length,2);assert.equal(r.exams[1][1],day.day);
  assert.equal(x.private21.cash,initial);assert.ok(E.valid(x));
 }
 assert.deepEqual(w.education49,saved.education49);
 assert.deepEqual(w.practice49,saved.practice49);
});
test('286 · Werkelijk ontslag en zelf opstappen bewaren lessen en de eigen rekening. Privé ingeschreven trainers kunnen zonder werkgever door.',()=>{
 const {world_jobs:J}=modules49;
 for(const reason of ['vrijwillig','ontslag']){
  const w=start();w.private21.contract.until=1;
  for(const key of ['social','tactics']){
   const q=E.offer(w,'me',key,key==='social'?50:0,key==='social');
   assert.ok(E.enrol(w,q).ok);
  }
  E.closeDay(w);w.day=1;E.day(w);E.closeDay(w);
  const former=w.teams.c0,sub=former.assistant40.id;
  const [p,privatePlan]=E.current(w);
  assert.equal(p.done,1);assert.ok(E.repayment(w,p)>0);
  assert.ok(reason==='vrijwillig'?Jobs.leave(w):Jobs.dismissNow(w,'Andere koers'));
  assert.ok(w.unemployed20);assert.equal(former.boss20.id,sub);
  assert.equal(p.state,'paused');assert.equal(!!p.repaid,reason==='vrijwillig');
  assert.equal(privatePlan.state,'active');assert.equal(privatePlan.clubPaid,0);
  const cash=former.cash;
  assert.ok(E.action(w,'me',p.key,'resume').ok);
  for(;w.day<=5;w.day++){E.day(w);E.closeDay(w)}
  assert.equal(former.cash,cash);assert.ok(privatePlan.done>0);
  assert.equal(p.done,2);assert.ok(E.valid(w));
 }
});
test('286 · Een les vlak voor de zomer verhuist naar het nieuwe seizoen. Volledig eigen kosten blijven los van de club.',()=>{
 const w=start();w.day=169;
 const q=E.offer(w,'me','tactics',0,false);assert.ok(E.enrol(w,q).ok);
 const p=E.current(w)[0];
 w.day=170;
 w.fixtures=w.fixtures.filter(f=>f.day<170);
 E.day(w);E.closeDay(w);
 assert.equal(p.done,1);assert.equal(p.dueYear,2);assert.deepEqual(E.dates(w,p),[]);
 w.year++;w.day=0;
 E.day(w);E.closeDay(w);E.day(w);
 assert.equal(p.done,2);
 assert.equal(p.selfPaid,.35);assert.equal(p.clubPaid,0);
 assert.ok(E.valid(w));
});
test('286 · Geld en tijd zijn onderhandelbaar. Volledige betaling kan ook vanuit een gewoon bestuur. Bij een tekort staat de eerstvolgende, onbetaalde les stil.',()=>{
 const w=start(),t=w.teams.c0;
 const day=E.offer(w,'me','social',100,true),evening=E.offer(w,'me','social',100,false);
 assert.equal(evening.share,100);
 assert.ok(day.share<evening.share);assert.equal(evening.leave,false);
 assert.equal(day.leave,true);assert.match(evening.reason,/zelf de training/);
 assert.equal(E.current(w).length,0);
 assert.ok(E.enrol(w,evening).ok);
 const p=E.current(w)[0];
 t.cash=0;
 go(w,p);assert.equal(p.state,'paused');assert.equal(p.done,0);
 assert.equal(t.cash,0);assert.equal(w.private21.cash,10);
 assert.ok(E.action(w,'me',p.key,'personal').ok);
 go(w,p);assert.equal(p.clubPaid,0);assert.equal(p.selfPaid,.125);
 assert.equal(t.cash,0);assert.equal(w.private21.cash,9.875);assert.ok(E.valid(w));
});
