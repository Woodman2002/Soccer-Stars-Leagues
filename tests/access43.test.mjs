import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_licence:V,world_market:M,world_finance:F,
 world_competitions:K,world_recruitment:R,core_players:P}=await engine();
const sample=C.createWorld('c0',23901);

test('Eigenaar met roodstand kan een overeengekomen verlenging zonder betaling afronden',()=>{
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster.find(a=>a.id==='p11iec7e-1');
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:65}}};
 t.cash=-1;
 const quote=sign28=>M.renewalTerms(w,p.id,4,p.mood17.role,undefined,{sign28});
 const q=quote(0);
 assert.equal(q.fee,0);
 assert.ok(q.accept);
 assert.ok(D.renewPermit11(w,t,p,0,q.weekly,q).ok);
 assert.equal(quote(1).affordable,false);
 assert.equal(q.affordable,true);
 const cash=t.cash;
 assert.ok(M.renew(w,p.id,4,p.mood17.role,q.weekly,{sign28:0}));
 assert.equal(p.contract,4);
 assert.equal(t.cash,cash);
 assert.equal(M.renew(w,p.id,4,q.role,q.weekly,{sign28:0}),false);
});

test('Een historisch label of een reeks titels verandert geen voorstel, kasruimte of licentie. Een opeisbaar loon wel',()=>{
 const w=structuredClone(sample),t=w.teams.c233,p=t.roster[0];
 const read=()=>[F.wagePlan10(w,t),D.proposal(w,t,p,t,4),D.retention20(w,t,p),V.report11(w,t),M.permitBid11(w,t,0,1,.05)];
 const expected=read();
 assert.ok(expected.at(-1).ok);
 t.historicLabel='Recordkampioen';t.consecutiveTitles=30;t.name='Zonder verleden';
 assert.deepEqual(read(),expected);
 t.playerDue11=t.cash+5;
 assert.equal(read().at(-1).ok,false);
 assert.equal(V.report11(w,t).shortfall,5);
 assert.equal(P.overall(p),P.overall(sample.teams.c233.roster[0]));
});

test('Inschrijvingsraming geeft geen voorschot en sluit bij gelijk deelnemersveld aan op de echte bondskosten',()=>{
 const w=structuredClone(sample);
 for(const id of ['c0','c237','c233']){
  const t=w.teams[id];
  const before=JSON.stringify(w);
  const a=K.registrationBudget43(w,t);
  assert.equal(before===JSON.stringify(w),true);
  assert.equal(a.year,w.year);
  assert.equal(a.absent.income,a.entered.venue42);assert.equal(a.absent.rights,0);
  assert.equal(a.absent.sponsor,0);
  assert.equal(a.absent.gate,0);
  assert.equal(a.absent.payroll,a.entered.payroll);
  assert.equal(a.absent.licence,2);
  assert.ok(a.entered.rights>0&&Number.isFinite(a.difference));
  const copy=structuredClone(w),s=copy.teams[id];
  copy.day=1;
  for(const x of Object.values(copy.teams))F.licence9(copy,x);
  copy.day=17;K.registration22(copy);copy.registered42=copy.year;
  const paid=F.settlement(copy,s);
  for(const k of ['income','relief42','wageAid42','maintenance','operating'])
   assert.equal(a.entered[k],paid[k],t.name+' '+k);
  assert.equal(K.registrationBudget43(copy,s).year,2);
 }
});

test('Dag 17 na voorbereiding is nog open. Na beoordeling kan een vijfde geen deelname terugboeken, ook na laden',()=>{
 const w=structuredClone(sample),t=w.teams.c233;
 w.day=w.prepared=17;
 const missing=t.roster.splice(4);
 assert.equal(R.registration43(w,t).year,1);
 assert.equal(R.registration43(w,t).missing,1);
 const allowed=structuredClone(w);
 allowed.teams[t.id].roster.push(structuredClone(missing[0]));
 for(const db of [w,allowed]){
  K.registration22(db);db.registered42=db.year;
 }
 assert.equal(!!allowed.teams[t.id].pending22,false);
 assert.equal(t.pending22,true);
 t.roster.push(missing[0]);
 const saved=JSON.parse(JSON.stringify(w)),copy=saved.teams[t.id];
 for(const day of [17,18,80,172]){
  saved.day=day;
  assert.equal(K.enrol22(saved,copy),false);assert.equal(F.budgetForecast(saved,copy).income,F.settlement(saved,copy).venue42);
  assert.equal(R.registration43(saved,copy).year,2);
  assert.equal(K.registrationBudget43(saved,copy).absent.income,F.venueRate42(saved,copy));
  assert.ok(!saved.fixtures.some(f=>f.h===t.id||f.a===t.id));
 }
});

test('De extra financiële registratie verandert geen keuze, boeking, contract of toevalswaarde',async t=>{
 const {mkdtempSync,rmSync,readFileSync}=await import('node:fs');
 const {gunzipSync}=await import('node:zlib');
 const {observeContinuity}=await import('../tools/continuity-audit.mjs');
 const dir=mkdtempSync('dist/continuity-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const {world_career:B,world_licence:licence,world_competitions:competitions,world_finance:finance,core_players:players}=await engine();
 const a=structuredClone(sample),b=structuredClone(a);
 const log=observeContinuity({licence,competitions,finance,players},b,dir);
 const step={until:1,stop:false};
 C.advance(a,step);B.advance(b,step);
 log.flush();
 assert.ok(JSON.stringify(a)===JSON.stringify(b));
 const rows=gunzipSync(readFileSync(dir+'/continuity-1.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 assert.equal(rows.filter(r=>r[2]==='opening').length,272);
 assert.ok(rows.some(r=>r[1]===1));
});
