import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_first_steps:S,ui_club_start:B,world_career:C,world_finance:F,world_board:G,world_coach_talk:T,ui_licensing:L,world_licence:V,core_match:M}=await engine('ui/game.js','ui/career.js');
const make=()=>C.createWorld('c0',23901);
const base=make();
test('De werkelijke kas, betaalagenda, selectie en bestuursopdracht van alle 272 starters',()=>{
 const w=structuredClone(base),before=JSON.stringify(w);
 const goals=new Set(),causes=new Set();
 const groups=Object.values(w.teams);
 assert.equal(groups.length,272);
 let constrained=0,immediate=0,warnings=0;
 for(const t of groups){
  const c=B.challengeData(w,t);
  const sum=B.balanceRows(t,c.b).reduce((total,[,x])=>total+x,0);
  assert.ok(Math.abs(sum-c.b.closing)<.00051,t.name);
  assert.equal(c.goal.label,G.currentGoal45(w,t).label);
  assert.equal(c.fit,t.roster.length);
  assert.ok(c.place>=1&&c.place<=c.size);
  const text=B.challenge(w,t);
  assert.ok(text.includes(t.name));
  const pay=F.shortTerm42(w,t);
  assert.equal(c.brief.sum,pay.licence);
  assert.equal(c.brief.first[0].day,1);
  assert.ok(text.includes('Licentiekosten · '+C.dateLabel(w,1)+' · '+F.cash(pay.licence)),t.name);
  assert.ok(text.includes('t/m de loonronde op '+C.dateLabel(w,pay.day)),t.name);
  if(c.q.liquidity44.shortage)assert.ok(text.includes(F.cash(c.q.liquidity44.shortage)),t.name);
  if(c.warnings.length)warnings++;
  if(c.finances)constrained++;
  if(c.q.liquidity44?.shortage)immediate++;
  goals.add(c.goal.type);
  c.warnings.forEach(x=>causes.add(x));
 }
 assert.ok(immediate>0&&constrained>immediate&&warnings>constrained&&warnings<groups.length);
 assert.equal(goals.size,5);
 assert.equal(causes.size,3);
 console.log('272 ramingen aangesloten', {immediate,constrained,warnings});
 assert.ok(JSON.stringify(w)===before,'De uitdagingen mogen geen spelgegeven veranderen');
});
test('Een negatief eindsaldo blijft verschillend van een tekort bij de eerstvolgende betaling',()=>{
 for(const id of ['c2','c14']){
  const t=base.teams[id],q=V.report11(base,t),b=F.budgetForecast(base,t);
  assert.ok(b.closing<0);
  const text=B.money(base,t,b,q);
  assert.match(text,/Van kas naar eindstand/);
  if(id==='c2'){
   assert.equal(q.liquidity44.shortage,0);
   assert.match(text,/lijkt gedekt/);
  }else{
   assert.ok(q.liquidity44.shortage>0);
   assert.ok(text.includes('Zonder inschrijving verwacht de bank een tekort t/m de loonronde op 8 jul'));
  }
  assert.match(text,/go15:Geld:Toezicht/);
 }
});
test('De eerste licentie blijft dezelfde na tekenen, het loon en de totale verplichting wijzigen samen',()=>{
 const w=structuredClone(base),t=w.teams.c0;
 T.first(w);
 const first=B.challengeData(w,t);
 T.sign(w,T.current(w,t.id));
 const signed=B.challengeData(w,t),salary=F.shortTerm42(w,t);
 assert.ok(salary.coach>0);
 assert.equal(F.round9(signed.q.liquidity44.obligations-first.q.liquidity44.obligations),salary.coach);
 assert.deepEqual(signed.brief.first,first.brief.first);
 assert.equal(signed.brief.dayLabel,'6 jul');
 assert.ok(B.challenge(w,t).includes('Het totaal t/m de loonronde op 8 jul lijkt gedekt.'));
 w.day=1;
 t.licenceYear9=w.year;
 t.cash-=signed.brief.sum;
 const x=B.challengeData(w,t),message=B.pressure(w,t,x.q);
 assert.equal(x.brief.title,'Loonronde');
 assert.equal(x.brief.sum,F.round9(salary.coach+salary.players));
 assert.ok(message.includes('Loonronde · 8 jul · '+F.cash(x.brief.sum)));
 assert.equal(message.split('8 jul').length,2);
 assert.doesNotMatch(message,/Licentie/);
});
test('Een tussentijds tekort blijft zichtbaar, ook bij positieve dekking tot de loonronde en een ruim jaar',()=>{
 const w=structuredClone(base),t=w.teams.c0;
 t.cash=.5;
 for(const p of t.roster)p.week17=.1;
 const [book]=F.paymentCalendar43(w,t);
 assert.deepEqual([book.first.day,book.first.cash,book.recovery.day],[1,-1.5,3]);
 const {brief,q,b,finances}=B.challengeData(w,t);
 assert.ok(q.liquidity44.secured>0&&q.deficit===0&&b.closing>0);
 assert.ok(finances&&brief.warning);
 assert.equal(brief.shortNow,1.5);
 assert.equal(L.notice(w,t,true,q),'');
 assert.match(L.notice(w,t,true,q,brief.warning),/Let op je betalingen/);
 for(const text of [B.pressure(w,t,q),B.challenge(w,t),B.money(w,t,b,q)]){
  assert.match(text,/Kas nu onvoldoende/);
  assert.ok(text.includes('t/m de loonronde op 8 jul'));
  assert.doesNotMatch(text,/lijkt gedekt/);
 }
});
test('Gemengde betaaldag, andere reservering en achterstallig loon blijven onderscheiden',()=>{
 const w=structuredClone(base),t=w.teams.c0;
 t.cash=9;
 w.globe20.bills.push({year:w.year,day:1,to:t.id,from:'c1',amount:3},{year:w.year,day:9,to:t.id,from:'c1',amount:5});
 const {brief,q}=B.challengeData(w,t);
 assert.equal(brief.after,-1);
 assert.equal(brief.sum,5);
 assert.equal(brief.shortNow,0);
 assert.equal(brief.status,'Raakt andere reservering');
 assert.ok(B.pressure(w,t,q).includes('Meerdere betalingen · 6 jul · '+F.cash(5)+'. '+brief.status));
 t.playerDue11=.133;
 const late=B.challengeData(w,t);
 const text=L.notice(w,t,true,late.q)+B.pressure(w,t,late.q,late.brief,true);
 assert.equal(text.split(F.cash(.133)).length,2);
 assert.equal(text.split(F.cash(late.q.liquidity44.shortage)).length,2);
 assert.doesNotMatch(text,/lijkt gedekt/);
});
test('Vandaag, de volgende loonronde en een gesloten rekening zijn afzonderlijke gevallen',()=>{
 const w=structuredClone(base),t=w.teams.c0;
 t.cash=.5;
 t.licenceYear9=w.year;
 w.day=3;
 const q=V.report11(w,t),x=q.liquidity44,alert=B.pressure(w,t,q);
 assert.ok(x.today44<0&&x.shortage>0&&x.shortage!==-x.today44);
 assert.ok(alert.includes('Voor vandaag ontbreekt '+F.cash(-x.today44)));
 assert.ok(alert.includes('t/m de loonronde op 12 jul · '+F.cash(x.shortage)));
 t.cash=-1;
 t.bank10={...t.bank10,year:w.year,closed:true};
 assert.match(B.pressure(w,t,V.report11(w,t)),/jaarovergang/);
 w.day=0;
 t.outside42=true;
 assert.equal(B.challengeData(w,t).brief.shortNow,0);
 assert.doesNotMatch(B.pressure(w,t,V.report11(w,t)),/5 jul|loonronde|jaarovergang|lijkt gedekt/);
});
test('Een spelgebeurtenis of geregistreerde uitstroomreden, anders onbekend',()=>{
 const free=base.free.find(p=>p.prior20?.exit42==='funds');
 assert.match(B.freeReason(free),/niet betalen/);
 assert.match(B.background(free,id=>base.teams[id].name),/geschatte voorgeschiedenis/);
 const youth={life20:{events:[[1,0,'Jeugdopleiding verlaten','c0']]}};
 assert.match(B.freeReason(youth),/Jeugdopleiding/);
 for(const p of [{},{prior20:{club:'c0'}},{prior20:{exit42:'onbekend'}},{life20:{events:[[1,1,'Jeugdopleiding verlaten'],[1,2,'Aankoop']]}}]){
  assert.equal(B.freeReason(p),'Reden onbekend.');
 }
});
test('Zelf wisselen volgt de normale wedstrijdregels, inclusief een speler die niet terug kan',()=>{
 const m=S.dressingRoom(),left=M.remainingSubs(m,0);
 assert.equal(m.teams[0].roster[0].fit,52);
 assert.equal(M.substitute(m,0,0,5),true);
 assert.equal(m.on[0][0],5);
 assert.equal(M.remainingSubs(m,0),left-1);
 assert.equal(M.substitute(m,0,0,0),false);
});
test('De oefenspeler kan zelf tegenbieden of ondertekenen, met werkelijk tekengeld',()=>{
 const w=structuredClone(base),x=S.applicant(w),t=w.teams.c0;
 const smaller=S.bid(w,x,Math.round(900*x.q.weekly)/1000);
 assert.equal(smaller.signed,false);assert.match(smaller.reason,/Tegenbod/);
 assert.equal(t.cash,base.teams.c0.cash);
 const normal=structuredClone(base),y=S.applicant(normal),answer=S.bid(normal,y,y.q.weekly);
 assert.ok(answer.signed);
 assert.ok(normal.teams.c0.roster.includes(y.p));
 assert.equal(normal.free.includes(y.p),false);
 assert.ok(Math.abs(answer.spent-y.q.fee)<.0001);
 assert.equal(normal.day,base.day);
});
test('Vrije periode begint bij de geregistreerde gebeurtenis, niet altijd bij de afsluiting',()=>{
 const text=p=>B.background(p,id=>base.teams[id]?.name||id);
 const job={year:1,club:'c0'};
 const mutual={prior20:{...job,exit42:'mutual',day:32}};
 assert.match(text(mutual),/6 aug.*seizoen 1/i);
 assert.match(B.background(mutual,()=>'',{year:2,lastAug16:1}),/6 sep.*seizoen 1/i);
 assert.doesNotMatch(text(mutual),/einde van|blessure/i);
 const bankrupt={prior20:{...job,exit42:'insolvent'},life20:{events:[
  [1,45,'Faillissement','c0'],[1,89,'Faillissement','c1'],[2,0,'Faillissement','c0']]}};
 assert.match(text(bankrupt),/19 aug.*seizoen 1/i);
 assert.match(text({prior20:{...job,exit42:'noDeal'}}),/einde van seizoen 1/);
 for(const key of ['mutual','insolvent','unknown']){
  assert.doesNotMatch(text({prior20:{...job,exit42:key}}),/einde van|dag |undefined/);
 }
 const school={school29:['c0',1,63],life20:{events:[[1,172,'Jeugdopleiding verlaten','c0']]}};
 assert.match(text(school),/24 dec.*seizoen 1/i);
 assert.match(text(school),/eerste profcontract/);
 const injured={...mutual,med12:{injuries:[{year:1,day:19,days:23}]}};
 assert.equal(text(injured),text(mutual),'Een medische voorgeschiedenis is geen vertrekreden');
});
