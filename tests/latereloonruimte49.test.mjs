import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_finance:F}=await engine();
const sample=C.createWorld(null,23901);
function forecast(debt=0){
 const w=structuredClone(sample),t=w.teams.c31;
 w.day=19;t.debt20=debt;
 const p={id:'basisspeler',power:74,mass:74,aim:74,stamina:74,age:26,profile:'Anker',fit:100,confidence:90,contract:1,week17:.4,potential:74};
 const terms={willing:true,years:1,weekly:.4,fee:0,role:7,options20:{}};
 const fee=200;
 for(const other of t.roster){other.contract=2;other.week17=.1;delete other.terms20}
 const [q]=t.roster;
 const base=F.wagePlan10(w,t).next;
 if(!debt){q.week17=2*base/52;q.contract=3}
 const plan=(trial=fee,years=1)=>F.commitment42(w,t,p,{...terms,fee:trial},undefined,years);
 const grade=(trial=fee,more={})=>{
  const need=R.recruitmentNeed(t,R.view14(w,t));
  return R.strategy42(w,t,p,need,34,{deal:terms,fee:trial,now:trial,...more});
 };
 t.cash=10000;
 t.cash=t.cash-plan(fee,2).rows[2].cash-fee/2;
 return {w,t,p,q,fee,plan,grade};
}
test('Na een éénjarig contract blijft het gedekte derde loonjaar van de eigen speler zichtbaar in het koopbesluit',()=>{
 const {q,plan,grade}=forecast();
 const before=plan(0),withFee=plan(),long=grade();
 assert.equal(before.rows[2].cash,100);
 assert.equal(withFee.years,0);
 assert.ok(withFee.rows[1].cash>0);
 assert.equal(withFee.rows[2].cash,-100);
 assert.equal(withFee.rows[2].payroll,510.532);
 q.contract=2;
 const short=grade();
 assert.ok(Number.isFinite(long.score)&&long.score<short.score);
 assert.equal(short.exposed,0);
 assert.equal(long.exposed,100);
 assert.equal(long.sport,short.sport);
 assert.match(withFee.warning,/seizoen 3/);
});
test('Een bestaande bankschuld houdt ook bij uitsluitend korte spelerscontracten een latere betalingsdatum',()=>{
 const {plan,grade}=forecast(2400);
 const explicit=plan(200,2),quoted=plan(),result=grade();
 assert.ok(explicit.rows[1].cash>0);
 assert.equal(explicit.rows[2].payroll,0);
 assert.equal(explicit.rows[2].cash,-100);
 assert.ok(quoted.rows.length>=3);
 assert.deepEqual(quoted.rows[2],explicit.rows[2]);
 assert.match(quoted.warning,/seizoen 3/);
 assert.ok(Number.isFinite(result.score)&&result.exposed>=100);
});
test('Een nog niet gelichte optie of gewone, niet gekochte vervanger is geen achterstallig contract',()=>{
 const {t,q,plan,grade}=forecast();
 q.contract=2;
 const base=grade();
 q.terms20={extend:true};
 const renewal=grade(),after=plan();
 assert.equal(after.rows[2].payroll,0);
 assert.ok(after.rows[2].option>0);
 assert.equal(base.exposed,renewal.exposed);
 t.cash+=1000;
 assert.equal(grade().exposed,0);
});
test('De eerste ongedekte euro telt, een volledig gedekte toezegging niet',()=>{
 const {t,plan,grade}=forecast();
 t.cash+=100;
 assert.equal(plan().rows[2].cash,0);
 assert.equal(plan().late49,0);
 assert.equal(grade().exposed,0);
 t.cash-=.001;
 assert.equal(plan().rows[2].cash,-.001);
 assert.equal(plan().late49,.001);
 assert.equal(grade().exposed,.001);
});
test('Dezelfde reserve wordt één keer belast, tot hooguit de eigen uitgave',()=>{
 const {q,plan,grade}=forecast();
 q.contract=4;
 const longer=plan(),result=grade();
 assert.ok(longer.rows[2].cash<0&&longer.rows[3].cash<longer.rows[2].cash);
 assert.equal(longer.late49,-longer.rows[3].cash);
 assert.ok(longer.late49>result.cost);
 assert.equal(result.exposed,result.cost);
 assert.equal(longer.ok,true);
});
test('Een bestaande openingsfactuur kan direct geld tekortkomen en later in dat jaar volledig gedekt zijn',()=>{
 const {w,t,q,plan}=forecast();
 q.contract=2;
 q.week17=.1;
 const amount=plan().rows[0].cash-1;
 const bill={to:t.id,from:'c0',year:w.year+1,amount,day:1};
 w.globe20.bills.push(bill);
 const withBill=plan();
 assert.ok(withBill.rows[1].cash>0);
 assert.equal(withBill.rows[1].dayOne44,-1);
 assert.equal(withBill.late49,1);
 assert.match(withBill.warning,/op 6 jul 2027 onvoldoende geld voor de betaling/);
 bill.day=2;
 assert.equal(plan().late49,0);
 bill.day=1;
 bill.conditional=true;
 assert.equal(plan().late49,0);
});
test('De tweede termijn van dit voorstel blijft een eigen toets en is geen oude schuld',()=>{
 const {w,t,p,q,plan}=forecast();
 q.contract=2;q.week17=.1;
 const terms={fee:200,years:1,weekly:.4,role:7,instalment:plan().rows[0].cash-1};
 const test=()=>F.commitment42(w,t,p,terms);
 const proposed=test();
 assert.equal(proposed.rows[1].dayOne44,-1);
 assert.ok(proposed.rows[1].cash>0);
 assert.match(proposed.warning,/op 6 jul 2027 onvoldoende geld voor de betaling/);
 assert.equal(proposed.late49,0);
 w.globe20.bills.push({year:w.year+1,day:1,to:t.id,from:'c0',amount:3});
 const mixed=test();
 assert.equal(mixed.rows[1].dayOne44,-4);
 assert.equal(mixed.late49,3);
 assert.match(mixed.warning,/op 6 jul 2027 onvoldoende geld voor de betaling/);
});
test('Hetzelfde latere tekort verschijnt in de begroting bij een voorstel zonder direct verbod',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const {ui_accounts:A,world_finance:U}=await engine('ui/game.js','ui/month.js');
 for(const debt of [0,2400]){
  const {w,t,p,fee,plan}=forecast(debt);
  const proposed={fee,years:1,weekly:.4,role:7,options20:{}};
  const page=A.commitment42(w,t,p,proposed);
  const shown=U.commitment42(w,t,p,proposed),worker=plan();
  assert.equal(shown.late49,worker.late49);
  assert.deepEqual(shown.rows,worker.rows);
  assert.ok(page.includes(worker.warning)&&page.includes('S3'));
  assert.doesNotMatch(page,/NaN|undefined|Infinity|Directe betaling onmogelijk|Het bestuur geeft geen toestemming/);
 }
});
test('Dezelfde openingsschuld blijft zichtbaar bij een, twee en drie seizoenen',()=>{
 const {w,t,q,plan,grade}=forecast();
 q.contract=2;q.week17=.1;
 const bill={year:w.year+1,day:1,to:t.id,from:'c0',amount:plan().rows[0].cash+23};
 w.globe20.bills.push(bill);
 const offer=years=>({deal:{willing:true,years,weekly:.4,fee:0,role:7,options20:{}}});
 for(const years of [1,2,3]){
  const result=grade(200,offer(years));
  assert.ok(Number.isFinite(result.score));
  assert.equal(result.exposed,25);
 }
});
test('Een al bestaand tekort mag alleen de vóór de vervaldag betaalde uitgave belasten',()=>{
 const {w,t,p,q,grade}=forecast();
 q.contract=2;q.week17=.1;
 const deal={willing:true,years:1,weekly:.4,fee:0,role:7,options20:{}};
 const offer={deal,summer42:true,start:173};
 const schedule=fee=>F.commitment42(w,t,p,{...deal,fee,summer42:true,start:173});
 const bill={year:w.year+1,day:1,to:t.id,from:'c0',amount:schedule(0).rows[0].cash+23};
 w.globe20.bills.push(bill);
 assert.equal(schedule(0).rows[1].dayOne44,-25);
 assert.equal(grade(0,offer).exposed,0);
 assert.equal(schedule(5).rows[1].dayOne44,-30);
 assert.equal(grade(5,offer).exposed,5);
});
