import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_loans:L,world_jobs:J,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const R=D.relations21,opening=C.createWorld('c49',23901);
const terms={rights:1,goal:0,refund42:'legacy',penalty42:0,cause42:'any',must28:false,fee28:0};
function sample(w=structuredClone(opening)){
 const {c49:t,c89:b}=w.teams,p=[...t.roster,...b.roster].find(x=>x.id==='p9c8m0e-6');
 const talk=k=>R.answer(w,t,p,k);
 const credit=()=>[R.bond(t,p),t.boss20.words14||0,H.value(w,t.boss20.id,'p',p.id,true)];
 return {w,t,b,p,talk,credit};
}
async function reload(x){
 assert.ok(S.validWorld(x.w));
 const file=await S.backupFile({format:'ssl-backup-1',w:x.w});
 const {w}=await S.readBackupFile(file);
 assert.ok(S.validWorld(w));
 return sample(w);
}
function lend({w,t,b,p},checkList=false){
 if(checkList){
  // De speler en bestemming moeten daadwerkelijk op het formulier staan.
  const offer=L.loanDestinations(w,p.id,0,false).find(q=>q.t===b);
  assert.ok(offer&&L.offer27(w,t,b,p,0,false,terms,1).ok);
  const priced=L.priced28(w,b,p,{...offer,owner:t.id,agreed17:null},terms,1);
  assert.ok(priced&&L.loanPermit11(w,b,p,priced).ok);
  assert.equal(priced.fee,0);
 }
 assert.ok(L.lend(w,p.id,b.id,0,false,terms));
 assert.equal(p.loan.fee,0);
 assert.equal(L.eligible27(w,b,p,1),'');
}
function recall({w,t,b,p}){
 assert.ok(L.end27(w,b,p,1));
 assert.ok(!p.loan&&t.roster.includes(p));
}
function opportunity({w,b,p}){
 const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(b.id)).sort((a,b)=>a.day-b.day)[0];
 w.day=f.day;
 const roster=[p,...b.roster.filter(x=>x!==p)];
 C.usage14.record(w,f,b,{teams:[{roster}],clock:{regular:9000,elapsed:9000},on:[[0,1,2,3,4]]},0);
 assert.ok(C.usage14.valid(p));
 assert.equal(L.progress27(w,b,p).minutes,90);
 w.day++;L.review27(w);
}
function salary({w,t,p,talk}){
 assert.ok(R.can(w,t,p,'pay'));
 assert.ok(talk('yes-pay')&&talk('salary'));
 assert.equal(R.can(w,t,p,'pay'),false);
}
function unchangedPay({w,t,p,talk,credit}){
 const before=credit();
 assert.equal(R.can(w,t,p,'pay'),false);
 assert.equal(talk('yes-pay'),null);
 assert.ok(talk('salary'));
 assert.deepEqual(credit(),before);
 assert.equal(p.life20.pacts34.filter(a=>a.kind==='pay'&&a.kept).length,1);
}
function missedStart({w,t,p,talk}){
 assert.ok(talk('yes-start'));
 for(let i=0;i<3;i++)R.check(w,t,p,'match',0,{started:false,minutes:0,available:90});
 assert.equal(p.rel21.ask,'review');
 assert.equal(p.life20.pacts34[0].kept,false);
 return structuredClone(p.life20.pacts34[0]);
}
test('Eén loonbespreking blijft voldoende na vijf directe terugkomsten, ook met export en import',async()=>{
 let x=sample();
 const cash=()=>[x.t.cash,x.b.cash],money=cash(),before=x.credit();
 salary(x);
 const once=x.credit();
 assert.ok(once[0]>before[0]&&once[1]>before[1]);
 for(let i=0;i<5;i++){
  lend(x,i===0);
  if(!i)x=await reload(x);
  recall(x);
  unchangedPay(x);
  assert.deepEqual(x.credit(),once);
  assert.deepEqual(cash(),money);
 }
 assert.ok(S.validWorld(x.w));
});
for(const played of [false,true]){
 const when=played?'na negentig minuten bij de huurclub':'bij direct terughalen';
 test('Dezelfde trainer krijgt geen tweede beloning voor hetzelfde gesprek '+when,async()=>{
  let x=sample();
  const before=x.credit();
  assert.ok(x.talk('stay'));
  assert.ok(x.credit()[0]>before[0]);
  lend(x);
  if(played)opportunity(x);
  x=await reload(x);recall(x);
  const after=x.credit();
  assert.ok(x.talk('stay'));
  assert.deepEqual(x.credit(),after);
 });
 test('Een eerdere basisplaats telt één keer per onderwerp '+when,()=>{
  const x=sample(),{w,t,p,talk,credit}=x;
  const start=()=>{
   assert.ok(talk('yes-start'));
   R.check(w,t,p,'match',1,{started:true,minutes:90,available:90});
  };
  start();lend(x);
  if(played)opportunity(x);
  recall(x);
  const before=credit();
  w.day++;
  start();
  assert.deepEqual(credit(),before);
  assert.equal(p.life20.pacts34.filter(a=>a.kept&&!a.routine&&a.kind==='start').length,1);
 });
}
test('Een echte speelkans bij de huurclub maakt het al besproken weekloon niet nieuw',()=>{
 const x=sample();
 salary(x);lend(x);opportunity(x);recall(x);
 unchangedPay(x);
});
test('Een opvolger kan zelf met de speler praten en beloont een ongewijzigd loon niet opnieuw',()=>{
 const x=sample(),{w,t,p,talk,credit}=x;
 assert.ok(talk('stay'));salary(x);lend(x);
 const old=t.boss20.id;
 J.changeEmployer(w,'c32',false,true);
 assert.notEqual(t.boss20.id,old);
 recall(x);
 assert.equal(p.rel21.boss,t.boss20.id);
 unchangedPay(x);
 const before=credit();
 assert.ok(talk('stay'));
 assert.ok(credit()[0]>before[0]);
 const after=credit();
 assert.ok(talk('stay'));
 assert.deepEqual(credit(),after);
});
test('Uitstel blijft op de afgesproken dag staan en wordt ook na laden maar eenmaal gemeld',async()=>{
 const x=sample();
 assert.ok(x.talk('plain'));
 assert.ok(x.talk('reviewLater34'));
 const {due,spoke,later34}=x.p.rel21;
 assert.equal(later34.day,x.w.day+7);
 lend(x);
 const y=await reload(x),{w,p,talk}=y;
 recall(y);
 assert.equal(p.rel21.due,due);
 assert.equal(p.rel21.spoke,spoke);
 assert.deepEqual(p.rel21.later34,JSON.parse(JSON.stringify(later34)));
 assert.equal(talk('reviewLater34'),null);
 const notices=()=>w.news.filter(n=>n.player17===p.id&&n.msg.includes('verder praten')).length;
 w.day=later34.day-1;R.day(w);assert.equal(notices(),0);
 w.day++;R.day(w);R.day(w);
 assert.equal(notices(),1);
 assert.equal(p.rel21.ask,'minutes');
 assert.equal(talk('reviewLater34'),null);
});
for(const action of ['yes-role','try-extend']){
 test('Een eerdere misser en de oorspronkelijke termijn blijven staan na terugkeer · '+action,()=>{
  const x=sample(),{w,t,p,talk}=x,first=missedStart(x);
  assert.ok(talk(action));
  const pending=structuredClone(p.mood17.promise20);
  for(let i=0;i<13;i++){
   if(!p.mood17.promise20)assert.ok(talk(action));
   lend(x);
   // De terugkeer verschuift de kalendertermijn ook na een paar huurdagen niet.
   if(i===12)w.day+=3;
   recall(x);
  }
  assert.deepEqual(p.life20.pacts34,[first]);
  assert.equal(p.rel21.ask,'review');
  assert.equal(p.rel21.review.kind,first.kind);
  assert.deepEqual(p.mood17.promise20,pending);
  w.day=35;R.check(w,t,p,'review');
  assert.ok(p.mood17.promise20);
  w.day++;R.check(w,t,p,'review');
  assert.equal(p.mood17.promise20,undefined);
  assert.equal(p.life20.pacts34[0].kept,false);
  assert.equal(p.life20.pacts34[0].kind,pending.kind);
  assert.deepEqual(p.life20.pacts34[1],first);
  assert.ok(S.validWorld(w));
 });
 test('Een echte plaatsing beëindigt een persoonlijke afspraak maar laat de misser in het dossier · '+action,()=>{
  const x=sample(),{p,talk}=x,first=missedStart(x);
  assert.ok(talk(action));
  lend(x);opportunity(x);recall(x);
  assert.equal(p.mood17.promise20,undefined);
  assert.equal(p.life20.pacts34[0].cancelled,true);
  assert.deepEqual(p.life20.pacts34[1],first);
  assert.notEqual(p.rel21.ask,'review');
 });
}
test('Een tegenvoorstel over minuten is alleen dezelfde dag nog bespreekbaar, nooit opnieuw te verlagen',()=>{
 for(const nextDay of [false,true]){
  const x=sample(),{w,t,p,talk}=x;
  assert.ok(talk('minutes34'));
  assert.ok(talk('counter34'));
  const proposal=structuredClone(R.minutesPlan(w,t,p));
  assert.ok(proposal.countered);
  lend(x);
  if(nextDay)w.day++;
  recall(x);
  assert.equal(talk('counter34'),null);
  if(nextDay){
   assert.equal(R.minutesPlan(w,t,p),undefined);
   assert.equal(talk('confirm34'),null);
   assert.equal(p.mood17.promise20,undefined);
  }else{
   assert.deepEqual(R.minutesPlan(w,t,p),proposal);
   assert.ok(talk('confirm34'));
   assert.equal(p.mood17.promise20.goal,proposal.goal);
  }
 }
});
test('Een afgelopen vervolgafspraak herleeft niet na een echte speelkans of een trainerswissel en terugkeer',()=>{
 for(const change of [false,true]){
  const x=sample(),{w,t,p,talk}=x;
  assert.ok(talk('reviewLater34'));
  lend(x);
  if(change){
   J.changeEmployer(w,'c32',false,true);
   J.changeEmployer(w,t.id,false,true);
   assert.equal(t.boss20.id,'me');
  }else opportunity(x);
  recall(x);
  assert.equal(p.rel21.later34,undefined);
  w.day=Math.max(7,w.day);
  R.day(w);
  assert.ok(!w.news.some(n=>n.player17===p.id&&n.msg.includes('verder praten')));
 }
});
test('De herinnering geldt voor hetzelfde loon en blokkeert geen gesprek na een nieuwe loonafspraak',()=>{
 const x=sample(),{w,t,p,talk,credit}=x;
 salary(x);lend(x);recall(x);
 unchangedPay(x);
 const before=credit();
 // Alleen de gewijzigde loonvoorwaarde isoleren, zonder contractduur of rol te veranderen.
 p.week17+=.5;
 assert.ok(R.can(w,t,p,'pay'));
 assert.ok(talk('yes-pay')&&talk('salary'));
 assert.deepEqual(credit(),before);
});
test('Een oude huur zonder gesprek blijft geldig. Beschadigde gespreksvelden worden geweigerd',()=>{
 const x=sample(),{w,p,talk}=x;
 assert.ok(talk('stay'));
 assert.ok(talk('reviewLater34'));
 lend(x);
 const m=p.loan.paused17,old=m.talkLoan49;
 assert.ok(S.validWorld(w)&&old?.later34);
 for(const bad of [{spoke:-1},{facts24:[]},{positive14:{stay:{}}},{later34:{...old.later34,day:-1}}]){
  m.talkLoan49={...old,...bad};
  assert.ok(!S.validWorld(w));
 }
 delete m.talkLoan49;
 assert.ok(S.validWorld(w));
 recall(x);
 assert.equal(p.rel21.later34,undefined);
});
