import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_loans:L,world_jobs:J,world_market:M,world_player_dialogue:A}=await engine();
const {world_storage:S,ui_transfer_terms:Forms}=await engine('ui/game.js','ui/month.js');
const R=D.relations21,opening=C.createWorld('c49',23901);
const brown=(w=structuredClone(opening))=>{
 const {c49:t,c89:b}=w.teams,p=[...t.roster,...b.roster].find(x=>x.id==='p9c8m0e-6');
 assert.equal(p.name,'Alfie Brown');
 return {w,t,b,p};
};
const office=({w,t})=>t.id===w.owner21?.active?D.office42(w,t):w;
const cash=({t,b})=>[t.cash,b.cash];
const history=({t,p})=>(p.life20.pacts34||[]).filter(a=>a.club===t.id);
function lend(x,rights=1){
 const {t,b,p}=x;
 assert.ok(L.lend(office(x),p.id,b.id,0,false,{goal:0,rights}));
 assert.ok(b.roster.includes(p)&&p.loan?.owner===t.id);
 assert.equal(p.mood17?.promise20,undefined);
}
function recall(x){
 const {b,p,t}=x;
 assert.ok(L.end27(office(x),b,p,1));
 assert.ok(!p.loan&&t.roster.includes(p));
}
function renew(x,owner=false){
 const {w,t,p}=x;
 if(owner){
  t.owner20='Consortium';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.active,t.id);
 }
 const desk=office(x),base=D.proposal(desk,t,p,t,p.contract+1,D.fitRole(t,p));
 const q=D.negotiate20(desk,t,p,base,{pact49:'start'});
 assert.ok(q?.willing);
 const o=A.snapshot(q,q.weekly);
 assert.equal(A.respond(desk,t,p,t.id,'offer',o).phase,'agreed');
 assert.ok(M.renew(desk,p.id,o.years,o.role,o.weekly,o.flags));
 const a=p.mood17.promise20;
 assert.equal(a.kind,'start');
 assert.equal(!!a.owner49,owner);
 assert.ok(Number.isFinite(a.priority49));
 return structuredClone(a);
}
function opportunity({w,b,p},suspended=false){
 const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(b.id)).sort((a,b)=>a.day-b.day)[0];
 w.day=f.day;
 const roster=b.roster.filter(a=>a!==p);
 if(suspended)p.suspended20=89;
 else roster.push(p);
 const m={teams:[{roster}],clock:{regular:9000,elapsed:9000},on:[[0,1,2,3,4]]};
 C.usage14.record(w,f,b,m,0);
 assert.ok(C.usage14.valid(p));
 w.day++;
 const q=L.progress27(w,b,p);
 assert.equal(q.minutes,0);
 assert.equal(q.available,suspended?0:90);
 L.review27(w);
}
function cancelled(x){
 assert.equal(x.p.mood17.promise20,undefined);
 const rows=history(x).filter(a=>a.kind==='start');
 assert.equal(rows.length,1);
 assert.ok(rows[0].cancelled&&!rows[0].kept&&rows[0].reason);
}
for(const kind of ['start','minutes','guide','recover']){
 test('Fulham · dezelfde open afspraak na direct terughalen · '+kind,()=>{
  const x=brown(),{w,t,p}=x;
  if(kind==='recover')p.fit=74;
  assert.ok(R.answer(w,t,p,'yes-'+kind));
  // Een eerder duel mag geen nieuwe deadline worden bij terugkeer.
  if(kind!=='recover')R.check(w,t,p,'match',.1,{started:false,minutes:9,available:90});
  const a=structuredClone(p.mood17.promise20),before=cash(x);
  assert.equal(a.left,kind==='recover'?1:2);
  if(kind==='minutes')assert.equal(a.total,9);
  lend(x);
  recall(x);
  assert.deepEqual(cash(x),before);
  assert.deepEqual(p.mood17.promise20,a);
  assert.deepEqual(history(x),[]);
  assert.equal(S.validWorld(w),true);
 });
}

test('De contractbelofte wordt na bewaren, laden en terugsturen nog beoordeeld',async()=>{
 const x=brown(),a=renew(x),before=cash(x);
 lend(x,3);
 const copy=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:x.w}));
 const y=brown(copy.w),{w,t,b,p}=y;
 assert.ok(S.validWorld(w));
 // De huurder gebruikt hier zijn eigen recht. Fulham heeft geen zeggenschap bij St. Pauli.
 assert.equal(L.controlled27(w,b.id),false);
 assert.equal(L.eligible27(w,b,p,2),'');
 assert.ok(L.end27(w,b,p,2));
 assert.deepEqual(p.mood17.promise20,a);
 assert.deepEqual(history(y),[]);
 // Terugsturen is een zelfstandig besluit van de huurder. De huurprijs blijft hier bestaan.
 assert.ok(t.cash>before[0]);
 assert.equal(Math.round((t.cash+b.cash)*1000),Math.round((before[0]+before[1])*1000));
 for(let i=0;i<3;i++)R.check(w,t,p,'match',0,{started:false,minutes:0,available:90});
 assert.equal(p.mood17.promise20,undefined);
 assert.equal(history(y).length,1);
 assert.equal(history(y)[0].kept,false);
 assert.equal(p.rel21.ask,'review');
});

test('De verhuurder ziet dezelfde resterende minuten voor de huur en bij terughalen na laden',async()=>{
 const x=brown(),{w,t,p}=x;
 assert.ok(R.answer(w,t,p,'yes-minutes'));
 R.check(w,t,p,'match',.1,{started:false,minutes:9,available:90});
 const a=structuredClone(p.mood17.promise20);
 const before=Forms.pausedPact49(w,t,p);
 assert.match(before,/Meer minuten/);
 assert.match(before,new RegExp('9 van '+a.goal+' minuten'));
 assert.match(before,/Nog 2 beschikbare duels/);
 assert.match(before,/pauzeert.*inzetbaar.*officieel duel.*definitief/);
 lend(x);
 const copy=await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 const y=brown(copy.w);
 assert.equal(Forms.pausedPact49(y.w,y.t,y.p),before);
 assert.equal(Forms.pausedPact49(y.w,y.b,y.p),'');
 const confirm=Forms.pausedPact49(y.w,y.t,y.p,true);
 assert.match(confirm,new RegExp('9 van '+a.goal+' minuten'));
 assert.match(confirm,/Bij terugkeer gaat je afspraak verder/);
 recall(y);
 assert.deepEqual(y.p.mood17.promise20,a);
});

test('Geen terugkerende annuleringen die een echte misser uit de laatste twaalf beoordelingen drukken',()=>{
 const x=brown(),{w,t,p}=x;
 assert.ok(R.answer(w,t,p,'yes-start'));
 for(let i=0;i<3;i++)R.check(w,t,p,'match',0,{started:false,minutes:0,available:90});
 const missed=structuredClone(history(x)[0]);
 assert.equal(missed.kept,false);
 assert.ok(R.answer(w,t,p,'yes-minutes'));
 const active=structuredClone(p.mood17.promise20),q=D.proposal(w,t,p,t,4,1);
 const state=()=>[...cash(x),R.bond(t,p),R.satisfaction(t,p),t.boss20.words14,A.judge49(t,p,q,'start')];
 const before=state();
 for(let i=0;i<13;i++){
  if(!p.mood17.promise20)assert.ok(R.answer(w,t,p,'yes-minutes'));
  lend(x);recall(x);
 }
 assert.deepEqual(history(x),[missed]);
 assert.deepEqual(p.mood17.promise20,active);
 assert.deepEqual(state(),before);
 assert.ok(S.validWorld(w));
});
test('Een schorsing levert geen kans op en een latere terugroepactie verlengt de afspraak niet',()=>{
 const x=brown(),a=renew(x);
 lend(x);opportunity(x,true);recall(x);
 assert.deepEqual(x.p.mood17.promise20,a);
 assert.deepEqual(history(x),[]);
});
test('Een opvolger kan een persoonlijke toezegging niet terughalen, ook na terugkeer van de vorige trainer',()=>{
 for(const back of [false,true]){
  const x=brown(),{w,t}=x;
  renew(x);lend(x);
  J.changeEmployer(w,'c32',false,true);
  assert.notEqual(t.boss20.id,'me');
  if(back){J.changeEmployer(w,t.id,false,true);assert.equal(t.boss20.id,'me')}
  recall(x);cancelled(x);
 }
});
test('Een nieuwe trainer heft de afspraak van de eigenaar bij terugkeer zonder speelkans niet op',()=>{
 const x=brown(),{w,t,p}=x,a=renew(x,true);
 lend(x);
 const hire=D.ownerCandidates21(w,t).find(o=>!o.reason);
 assert.ok(hire);
 assert.match(D.offerOwner21(w,t,hire.id,hire.pay,hire.freedom),/Aangesteld/);
 assert.notEqual(t.boss20.id,a.coach);
 recall(x);
 R.ensure(w,t,p);
 const active=p.mood17.promise20;
 assert.equal(active.owner49,true);
 assert.equal(active.coach,t.boss20.id);
 for(const key of ['kind','left','goal','total','priority49','start','season','day14'])assert.equal(active[key],a[key]);
 assert.deepEqual(history(x),[]);
 assert.ok(S.validWorld(w));
});

for(const owner of [false,true]){
 const who=owner?'eigenaar':'trainer';
 test('Eén inzetbaar duel op de bank beëindigt de afspraak van de '+who+' bij Fulham',()=>{
  const x=brown();
  renew(x,owner);lend(x);opportunity(x);
  L.review27(x.w);
  recall(x);cancelled(x);
 });
 test('Een definitieve koop zonder eerdere speelminuten beëindigt de afspraak van de '+who+' bij Beveren',()=>{
  const w=C.createWorld('c218',23901),{c218:t,c221:b}=w.teams,p=t.roster.find(a=>a.id==='pwmeeum-8');
  const x={w,t,b,p};
  if(owner)renew(x,true);
  else assert.ok(R.answer(w,t,p,'yes-start'));
  assert.ok(L.lend(office(x),p.id,b.id,.75,true,{rights:0,goal:0,price28:492,must28:true,security42:'full',trigger42:'date'}));
  assert.equal(p.loan.option,492);
  assert.equal(L.progress27(w,b,p).available,0);
  w.day=L.optionDay14(w);
  L.reviewLoanOptions(w);
  assert.ok(!p.loan&&b.roster.includes(p));
  L.reviewLoanOptions(w);
  cancelled(x);
 });
}
