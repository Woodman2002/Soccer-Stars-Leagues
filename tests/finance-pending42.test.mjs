import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_competitions:T,world_market:M,world_deals:D}=await engine();

function state(){
 const w=C.createWorld('c0',23901),t=w.teams.c237;
 assert.equal(t.division,4);
 const five=t.roster.splice(0,5),p=w.free[0];
 Object.assign(t,{pending22:true,roster:[],cash:0,licenceYear9:w.year});
 // Isolate participation rights from contracted room and field hire.
 t.absent9=[...new Set([...(t.absent9||[]),'commerce'])];
 t.site37.letting42.rate=0;
 t.site37.field44.hours=0;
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
 // An unregistered team cannot budget a full entry after one of five offers.
 assert.ok(room>0&&!open.ok&&open.rows[0].cash<0&&open.rows[0].downside<0);
 assert.equal(open.rows[0].income,0);
 assert.equal(open.rows[0].registration42.missing,4);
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

test('Een direct inschrijfbaar vijftal telt eenmaal in de planning en betaalt de kosten zelf',()=>{
 const {w,t,five,p,terms}=state();
 // Use the modules on the same roster. A registered fifth employee
 // must be present in the real transaction, never just a forecast.
 t.roster=five.slice(0,4);t.board20.risk=0;
 for(const x of t.roster)x.week17=.1;
 t.cash=1000;
 const room=F.wagePlan10(w,t).admission;
 const preview=person=>F.commitment42(w,t,person,terms);
 const later={...p,injuredUntil:w.day+1};
 const low=preview(later).rows[0].cash;
 t.cash=F.round9(t.cash-low-room/2);
 const before=t.cash;
 assert.ok(!preview(later).ok);
 assert.ok(!preview({...p,suspended20:w.day+3}).ok);
 assert.ok(!F.commitment42(w,t,p,{...terms,summer42:true}).ok);
 const decision=preview(p);
 assert.ok(decision.ok&&decision.rows[0].cash>0&&decision.rows[0].downside<0);
 assert.equal(F.round9(decision.rows[0].cash-preview(later).rows[0].cash),room);
 assert.equal(t.cash,before);assert.ok(t.pending22);
 const other=t.roster.pop();
 assert.ok(!preview(p).ok);
 t.roster.push(other);
 assert.ok(!F.commitment42(w,t,p,{...terms,fee:before+1}).ok);
 assert.equal(F.budgetForecast(w,t).income,0);
 w.free.splice(w.free.indexOf(p),1);
 t.roster.push(p);p.contract=1;p.week17=terms.weekly;
 D.recordDeal(w,p,'free',t.id,0,'Transfervrij');
 assert.ok(T.eligible22(w,t)&&!t.pending22);
 assert.equal(F.wagePlan10(w,t).admission,0);
 assert.equal(t.cash,before);
});
