import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_first_steps:S,ui_club_start:B,world_career:C,world_finance:F,world_board:G,world_licence:V,core_match:M}=await engine('ui/game.js','ui/career.js');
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
  assert.ok(B.challenge(w,t).includes(t.name));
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
   assert.match(text,/te ontbreken/);
  }
  assert.match(text,/go15:Geld:Toezicht/);
 }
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
