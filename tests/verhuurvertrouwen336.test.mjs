import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_loans:L,world_jobs:J,world_abroad:B,world_player_dialogue:A,hall32:H}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const R=D.relations21,start=C.createWorld('c49',23901);
function sample(w=structuredClone(start)){
 const {c49:t,c89:b}=w.teams,p=[...t.roster,...b.roster].find(x=>x.id==='p9c8m0e-6');
 return {w,t,b,p};
}
function sign({w,t,b,p},rights=1,action='yes-loan'){
 if(action)assert.ok(R.answer(w,t,p,action));
 assert.ok(L.lend(w,p.id,b.id,0,false,{goal:0,rights}));
 assert.ok(b.roster.includes(p)&&p.loan&&p.loan.owner===t.id);
 if(action)assert.equal(p.life20.pacts34[0].kept,true);
}
function credit({w,t,p}){
 return [R.bond(t,p),t.boss20.words14||0,H.value(w,t.boss20.id,'p',p.id,true)];
}
function record({w,t,b,p},type='league',absent=false){
 const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(b.id)).sort((a,b)=>a.day-b.day)[0];
 w.day=f.day;
 const roster=b.roster.filter(x=>x!==p);
 if(!absent)roster.push(p);
 const m={teams:[{roster}],clock:{regular:9000,elapsed:9000},on:[[0,1,2,3,4]]};
 C.usage14.record(w,{...f,type},b,m,0);
 assert.ok(C.usage14.valid(p));
 w.day++;
 return L.progress27(w,b,p);
}
test('Verhuur en meteen terughalen geeft bij herhaling geen geld, vertrouwen of extra reputatie',()=>{
 const x=sample(),{w,t,b,p}=x,before=credit(x),cash=[t.cash,b.cash];
 for(let i=0;i<5;i++){
  sign(x);
  assert.deepEqual(credit(x),before);
  assert.ok(L.end27(w,b,p,1));
  assert.deepEqual([t.cash,b.cash],cash);
  assert.deepEqual(credit(x),before);
  assert.match(p.life20.pacts34[0].reason,/Teruggehaald/);
  assert.equal(p.mood17.pendingLoan49,undefined);
 }
 assert.ok(S.validWorld(w));
});
test('Een vroege teruggave door de huurder is geen gebroken afspraak. Ook een later verblijf krijgt geen oud krediet',()=>{
 const x=sample(),{w,t,b,p}=x,before=credit(x);
 sign(x,3);
 assert.ok(L.end27(w,b,p,2));
 const [entry]=p.life20.pacts34;
 assert.ok(entry.kept&&entry.routine);
 assert.match(entry.reason,/huurclub/);
 assert.equal(p.mood17.pendingLoan49,undefined);
 x.b=w.teams.c63;
 sign(x,1,null);
 assert.equal(record(x).available,90);
 L.review27(w);
 assert.deepEqual(credit(x),before);
});
test('Eerste echte kans volstaat, zelfs op de bank. Geen extra beloning bij laden, herbeoordelen of terugkeer',async()=>{
 const x=sample(),before=credit(x);
 sign(x);
 const copy=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:x.w}));
 const y=sample(copy.w),{w,t,b,p}=y;
 assert.ok(S.validWorld(w));
 assert.deepEqual(credit(y),before);
 const q=record(y);
 assert.equal(q.minutes,0);
 assert.equal(q.available,90);
 R.ensure(w,b,p);
 const other=p.life20.trust;
 L.review27(w);
 const earned=credit(y);
 assert.ok(earned[0]>before[0]&&earned[1]>before[1]&&earned[2]>before[2]);
 assert.equal(p.life20.trust,other);
 assert.equal(p.life20.pacts34[0].routine,false);
 assert.equal(p.loan.paused17.pendingLoan49,undefined);
 L.review27(w);
 assert.deepEqual(credit(y),earned);
 const loaded=sample(JSON.parse(JSON.stringify(w)));
 assert.ok(L.end27(loaded.w,loaded.b,loaded.p,1));
 assert.equal(credit(loaded)[1],earned[1]);
 assert.equal(credit(loaded)[2],earned[2]);
});
test('Geen activering bij oefenduels, een schorsing of alleen kalenderdagen',()=>{
 for(const why of ['friend','suspended','calendar']){
  const x=sample(),{w,b,p}=x,before=credit(x);
  sign(x);
  if(why==='calendar')w.day+=30;
  else{
   if(why==='suspended')p.suspended20=89;
   assert.equal(record(x,why==='friend'?'friendly':'league',why==='suspended').available,0);
  }
  L.review27(w);
  assert.ok(L.end27(w,b,p,1));
  assert.deepEqual(credit(x),before);
 }
});
test('De nieuwe trainer erft geen dank voor een eerdere plaatsing. De persoonlijke band met de oude trainer blijft apart',()=>{
 const x=sample(),{w,t,b,p}=x;
 sign(x);
 J.changeEmployer(w,'c32',false,true);
 assert.notEqual(t.boss20.id,'me');
 const next=credit(x),old=()=>p.life20.coach21.find(row=>row[0]==='me')[1],before=old();
 assert.equal(record(x).available,90);
 L.review27(w);
 assert.deepEqual(credit(x),next);
 assert.ok(old()>before);
 const earned=old();
 assert.ok(L.end27(w,b,p,1));
 assert.equal(old(),earned);
 assert.deepEqual(credit(x),next);
});
test('Een oudere al verwerkte toezegging wordt nooit opnieuw beloond, ook niet via nog een huur in hetzelfde seizoen',()=>{
 const x=sample(),{w,t,b,p}=x;
 sign(x);
 // In eerdere carrières is direct bij het tekenen geboekt.
 delete p.loan.paused17.pendingLoan49;
 p.life20.pacts34[0].routine=false;
 assert.ok(S.validWorld(w));
 const before=credit(x);
 assert.ok(L.end27(w,b,p,1));
 sign(x);
 assert.equal(record(x).available,90);
 L.review27(w);
 assert.deepEqual(credit(x),before);
});
test('Dezelfde vrijblijvende intentie bij een AI-verhuurder werkt gelijk bij een menselijke en een AI-huurder',()=>{
 const rows=[];
 for(const user of [null,'c89']){
  const x=sample(C.createWorld(user,23901)),{w,t,b,p}=x;
  assert.ok(R.answer(w,t,p,'try-loan'));
  const before=credit(x);
  if(user)assert.ok(L.borrow(w,t.id,p.id,0,false,{goal:0,rights:1}));
  else D.rent20(w,new Map([[b,{seen:new Set([p.id]),pledged:new Set(),choices:[],
   held:0,heldPay:0,discussed:new Set([p.id])}]]));
  assert.equal(p.loan?.owner,t.id);
  assert.deepEqual(credit(x),before);
  assert.equal(record(x).available,90);
  L.review27(w);
  assert.ok(credit(x)[1]>before[1]&&credit(x)[1]<1);
  rows.push(credit(x));
 }
 assert.deepEqual(rows[0],rows[1]);
});
test('Een definitieve koop en een buitenlandse huur zonder terughaalrecht hebben geen fictieve speelminuten nodig',()=>{
 const w=C.createWorld('c218',23901),{c218:t,c221:b}=w.teams,p=t.roster.find(x=>x.id==='pwmeeum-8');
 assert.ok(R.answer(w,t,p,'yes-loan'));
 const before=credit({w,t,p});
 assert.ok(L.lend(w,p.id,b.id,.75,true,{rights:0,goal:0,must28:true,security42:'full',trigger42:'date'}));
 assert.deepEqual(credit({w,t,p}),before);
 w.day=L.optionDay14(w);
 L.reviewLoanOptions(w);
 assert.ok(!p.loan&&b.roster.includes(p));
 assert.ok(credit({w,t,p})[1]>before[1]);
 const x=sample();
 assert.ok(R.answer(x.w,x.t,x.p,'yes-loan'));
 const [proposal]=B.contacts44(x.w,x.t,x.p,0);
 assert.ok(B.lend44(x.w,x.t,x.p,0,proposal.t.id));
 assert.equal(credit(x)[1],0);
 x.w.day=x.w.crossBids42[0].due;
 B.settle42(x.w);
 assert.ok(x.p.loan.abroad44&&proposal.t.roster.includes(x.p));
 assert.ok(credit(x)[1]>0);
 assert.equal(x.p.loan.paused17.pendingLoan49,undefined);
 assert.ok(S.validWorld(x.w));
});
test('Afwikkeling direct na het duel verwerkt de eerste speelkans ook zonder dagwissel precies één keer',()=>{
 const x=sample(),{w,t,b,p}=x;
 sign(x);
 const m=p.loan.paused17;
 assert.ok(L.valid42(p.loan));
 for(const bad of [{pendingLoan49:7},{pendingLoan49:''},{placed49:w.year},{club:b.id}]){
  assert.ok(!L.valid42({...p.loan,paused17:{...m,...bad}}));
 }
 record(x);w.day--;
 assert.ok(L.end27(w,b,p,1));
 const earned=credit(x);
 assert.ok(earned[1]>0);
 assert.equal(p.mood17.pendingLoan49,undefined);
 assert.equal(p.mood17.placed49,w.year);
 assert.equal(p.life20.pacts34[0].routine,false);
 assert.ok(!L.end27(w,b,p,1));
 L.review27(w);
 assert.deepEqual(credit(x),earned);
});
test('Herhaald heen en terug wist een gemiste basisplaats niet uit het dossier of de volgende onderhandeling',()=>{
 const x=sample(),{w,t,b,p}=x;
 assert.ok(R.answer(w,t,p,'yes-start'));
 for(let i=0;i<3;i++)R.check(w,t,p,'match',0,{started:false,minutes:0,available:90});
 const missed=structuredClone(p.life20.pacts34[0]);
 assert.equal(missed.kept,false);
 const offer=D.proposal(w,t,p,t,2,1);
 const judge=()=>A.judge49(t,p,offer,'start');
 const first=judge(),before=credit(x);
 assert.ok(before[0]<50);
 for(let i=0;i<14;i++){
  sign(x);
  assert.ok(L.end27(w,b,p,1));
 }
 assert.deepEqual(p.life20.pacts34,[p.life20.pacts34[0],missed]);
 assert.deepEqual(credit(x),before);
 assert.deepEqual(judge(),first);
 assert.ok(S.validWorld(w));
});
test('Een vroege terugkeer zonder belofte verschuift ook ander vertrouwen niet naar het midden',()=>{
 for(const old of [25,75]){
  const x=sample(),{w,t,b,p}=x;
  p.life20.trust=old;
  sign(x,1,null);
  w.day++;
  assert.ok(L.end27(w,b,p,1));
  assert.equal(R.bond(t,p),old);
 }
});
function missedStart(x){
 const {w,t,p}=x;
 assert.ok(R.answer(w,t,p,'yes-start'));
 for(let i=0;i<3;i++)R.check(w,t,p,'match',0,{started:false,minutes:0,available:90});
 assert.equal(p.rel21.ask,'review');
}
test('Na terughalen zonder kans blijft het eerdere gesprek één keer open, ook wanneer tussendoor is opgeslagen',async()=>{
 const x=sample();
 missedStart(x);
 const score=R.satisfaction(x.t,x.p),review=structuredClone(x.p.rel21.review);
 sign(x);
 const data=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:x.w}));
 const y=sample(data.w),{w,t,b,p}=y;
 assert.ok(L.end27(w,b,p,1));
 assert.equal(R.satisfaction(t,p),score);
 assert.equal(p.rel21.ask,'review');
 assert.deepEqual(p.rel21.review,JSON.parse(JSON.stringify(review)));
 assert.equal(p.mood17.promise20,undefined);
 assert.ok(R.answer(w,t,p,'review'));
 assert.equal(R.answer(w,t,p,'review'),null);
 sign(y);
 assert.ok(L.end27(w,b,p,1));
 assert.equal(p.rel21.review,undefined);
 assert.equal(p.mood17.promise20,undefined);
 assert.ok(S.validWorld(w));
});
test('Geen herleving bij een oude huur, na een echte speelkans of als de trainer vertrekt en later weer terugkomt',()=>{
 for(const mode of ['oud','kans','wissel','terugkeer']){
  const x=sample(),{w,t,b,p}=x;
  missedStart(x);sign(x);
  if(mode==='oud')delete p.loan.paused17.roomLoan49;
  if(mode==='kans'){record(x);L.review27(w)}
  if(['wissel','terugkeer'].includes(mode)){
   J.changeEmployer(w,'c32',false,true);
   assert.notEqual(t.boss20.id,'me');
   if(mode==='terugkeer'){J.changeEmployer(w,t.id,false,true);assert.equal(t.boss20.id,'me')}
  }
  assert.equal(p.loan.paused17.roomLoan49,undefined);
  assert.ok(L.end27(w,b,p,1));
  assert.equal(p.rel21.review,undefined);
  assert.equal(p.mood17.promise20,undefined);
  assert.equal(R.answer(w,t,p,'review'),null);
 }
});
test('De pauze bevat alleen clubbinding, teamgevoel, gewenning en een verwijzing naar het openstaande gesprek',()=>{
 const x=sample(),{p}=x;
 missedStart(x);sign(x);
 const m=p.loan.paused17,r=m.roomLoan49;
 assert.ok(r);
 assert.ok(L.valid42(p.loan));
 for(const bad of [{link:19},{feel:101},{settled:-1},{boss:4},{review:['start',-1,0]},{promise20:{kind:'minutes'}}]){
  assert.ok(!L.valid42({...p.loan,paused17:{...m,roomLoan49:{...r,...bad}}}));
 }
});
