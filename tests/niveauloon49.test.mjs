import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
function world(){
 const w=structuredClone(sample),country=w.teams.c0.country;
 const tabs=w.pyramid[country]=[0,1,2,3,4].map(d=>Object.values(w.teams).filter(t=>t.country===country&&t.division===d).map(t=>t.id));
 assert.deepEqual(tabs.map(t=>t.length),[8,8,8,8,2]);
 w.day=164;
 const playoffs=[0,1,2,3].map(d=>({type:'playoff',code:country,stage:d,h:tabs[d][6],a:tabs[d+1][1],day:161}));
 w.fixtures.push(...playoffs);
 return {w,country,tabs,playoffs};
}
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A}=await engine('ui/game.js','ui/month.js');
function fixture(d=0,i=7){
 const {w,tabs,playoffs}=world(),t=w.teams[tabs[d][i]];
 const p=t.roster[0];
 for(const x of t.roster){
  if(x.terms20?.adjust)x.terms20.adjust=false;
 }
 p.week17=1.234;p.contract=3;
 p.terms20={...p.terms20,adjust:true};
 return {w,t,p,tabs,playoffs};
}

test('Doorlopende afspraak. Het verwachte loon klopt per euro met de latere echte stap, alleen vanaf volgend seizoen',()=>{
 for(const [d,position,destination,weekly,word] of [[0,7,1,1.086,'degradatie'],[1,0,0,1.382,'promotie']]){
  const {w,t,p}=fixture(d,position);
  p.terms20.adjust=false;
  const flat=F.commitment42(w,t);
  p.terms20.adjust=true;
  const old=JSON.stringify(w);
  const plan=F.commitment42(w,t);
  const diff=F.round9(52*(weekly-1.234));
  assert.deepEqual(plan.rows[0],flat.rows[0]);
  for(const year of [1,2]){
   const r=plan.rows[year],prior=flat.rows[year];
   assert.deepEqual(r.level49,{count:1,change:diff});
   assert.equal(F.round9(r.payroll-prior.payroll),diff);
   assert.equal(F.round9(r.cash-prior.cash),-year*diff);
  }
  assert.equal(plan.rows[3]?.level49,undefined);
  assert.equal(JSON.stringify(w),old);
  const html=A.commitment42(w,t);
  assert.ok(html.includes('1 niveauclausule bij '+word));
  assert.ok(html.includes('7.696 '+(d?'meer':'minder')+' loon'));
  assert.equal(Q.wage(p),1.234);
  w.reseated42=w.year;t.division=destination;
  D.movement11(w,t,{division:d},new Set());
  assert.equal(Q.wage(p),weekly);
  const settled=F.commitment42(w,t);
  assert.equal(settled.rows[1].level49.change,0);
  assert.equal(A.commitment42(w,t).includes('niveauclausule bij '+word),false);
 }
});

test('Een onbesliste nacompetitie gebruikt het huidige tarief. Een uitslag en latere licentiewijziging worden opnieuw beoordeeld',()=>{
 const {w,t,playoffs}=fixture(0,6),playoff=playoffs[0];
 const row=()=>F.commitment42(w,t).rows[1];
 const before=row().payroll;
 assert.equal(row().level49.change,0);
 assert.match(A.commitment42(w,t),/Niveau nog open/);
 playoff.winner=playoff.a;
 assert.equal(row().level49.change,-7.696);
 assert.equal(F.round9(row().payroll-before),-7.696);
 w.reseated42=w.year;
 assert.equal(row().payroll,before);
 assert.equal(row().level49.change,0);
});

test('De nieuwe loonafspraak vervangt de oude in de kas en de kalender. Het oude niveauverschil telt ook zonder het voorstel',()=>{
 const {w,t,p}=fixture();
 const current=F.commitment42(w,t);
 for(const adjust of [true,false]){
  const deal={fee:4,years:3,weekly:1.324,renew:true,options20:{adjust}};
  const value=F.commitment42(w,t,p,deal);
  const next=adjust?1.165:1.324;
  assert.equal(value.nextWeekly49,next);
  for(const y of [1,2]){
   const first=value.rows[y];
   assert.equal(F.round9(first.payroll-current.rows[y].payroll),F.round9(52*(next-1.086)));
   assert.equal(first.without,current.rows[y].cash);
   assert.equal(F.round9(first.cash-first.without),first.delta);
  }
  const calendar=F.paymentCalendar43(w,t,p,deal,value);
  assert.ok(calendar.length>=3);
  assert.equal(calendar[1].events.at(-1).without,current.rows[1].cash);
 }
});

test('Een latere zomerafspraak, einde contract en huurkoop delen geen al voorbijgaande niveauwisseling',()=>{
 const {w,t,p}=fixture();
 p.contract=1;
 const base=F.commitment42(w,t);
 assert.equal(base.rows[1].level49,undefined);
 const a={fee:1,weekly:1.234,years:2,options20:{adjust:true},start:164};
 const q=w.free[0];
 for(const extra of [{summer42:true},{loan:true,must28:true,share:.5}]){
  const next=F.commitment42(w,t,q,{...a,...extra});
  assert.equal(next.nextWeekly49,a.weekly);
  assert.equal(next.rows[1].level49,undefined);
 }
 const direct=F.commitment42(w,t,q,a);
 assert.equal(direct.nextWeekly49,1.086);
 assert.equal(direct.rows[1].level49.change,-7.696);
 const r=R.report9(w,t,q),need=R.recruitmentNeed(t,R.view14(w,t));
 const grade=R.strategy42(w,t,r,need,20,{fee:0,deal:{...a,role:3,willing:true}});
 assert.equal(F.round9(grade.cost),F.round9(a.fee+104*1.086+52*(1-D.portion11(w))*a.weekly));
 assert.equal(Q.wage(p),1.234);
});
