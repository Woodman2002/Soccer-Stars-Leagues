import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_competitions:T,world_market:M}=await engine();

function state(){
 const w=C.createWorld('c0',23901),t=w.teams.c237;
 assert.equal(t.division,4);
 const five=t.roster.splice(0,5),p=w.free[0];
 Object.assign(t,{pending22:true,roster:[],cash:0,licenceYear9:w.year});
 t.board20.risk=1;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 w.day=T.cupDays[0]-1;
 // Cover the club itself, leaving no cash for an additional contract.
 t.cash=F.round9(-F.commitment42(w,t).rows[0].downside);
 const terms={years:1,weekly:.1,fee:0};
 return {w,t,five,p,terms,check:()=>F.commitment42(w,t,p,terms)};
}

test('Herstart tot en met de laatste inschrijfdag. Mogelijke rechten na extra lasten, zonder betaling',()=>{
 const {w,t,five,p,terms,check}=state();
 const before=structuredClone(t),current=F.settlement(w,t),entered=F.settlement(w,{...t,pending22:false});
 const open=check(),room=F.wagePlan10(w,t).admission;
 assert.equal(current.income,0);
 assert.equal(room,F.round9(entered.income-entered.operating+current.operating));
 assert.ok(room>0&&open.ok&&open.rows[0].cash>0&&open.rows[0].downside<0);
 assert.equal(F.budgetForecast(w,t).income,0);
 assert.equal(open.today,t.cash);
 assert.equal(F.wagePlan10(w,t).outlook.current,0);
 assert.ok(!F.commitment42(w,t,p,{...terms,weekly:room}).ok);
 assert.deepEqual(t,before);
 assert.ok(T.registrationOpen42(w,t));assert.ok(!T.enrol22(w,t));
 t.roster=five;
 assert.ok(T.enrol22(w,t));
 assert.equal(F.wagePlan10(w,t).admission,0);
 assert.equal(F.settlement(w,t).income,entered.income);
 assert.equal(t.cash,before.cash);
});

test('Geen dekking bij gemiste datum, opbouwjaar, ontbrekende voorziening of gespeelde kwalificatie',()=>{
 for(const mode of ['afgelopen','opbouw','terrein','gespeeld','afgerond']){
  const {w,t,five,check}=state();
  if(mode==='afgelopen')w.day=T.cupDays[0];
  if(mode==='opbouw')t.founded21={wait42:w.year};
  if(mode==='terrein')t.absent9=['stand'];
  if(mode==='gespeeld')w.fixtures.push({type:'cup',stage:0,code:t.country,sc:[1,0]});
  if(mode==='afgerond')w.registered42=w.year;
  const no=check();
  assert.equal(F.wagePlan10(w,t).admission,0,mode);
  assert.equal(no.rows[0].income,0,mode);
  assert.ok(no.rows[0].upside<0&&!no.ok&&no.reason,mode);
  t.roster=five;assert.ok(!T.enrol22(w,t),mode);
 }
});

test('Bij een dicht loket blijft echte dekking geldig en een eigenaar kan verlies aanvaarden',()=>{
 const {w,t,terms,check}=state();w.day=T.cupDays[0];
 const denied=check(),money=t.cash;
 assert.ok(!denied.ok&&denied.years===0);
 t.cash=F.round9(money-denied.rows[0].cash+1);
 assert.ok(check().ok);
 t.cash=money;w.owner21={active:t.id};
 assert.ok(check().ok&&check().warning);
 terms.fee=money+1;
 assert.ok(!check().ok&&check().hard);
 assert.ok(!M.permitBid11(w,t,0,Math.ceil(terms.fee),terms.weekly).ok);
});
