import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_competitions:K,world_licence:L,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);

for(const old of [false,true])for(const replacement of [false,true])test(
 (old?'Eerder toegekende loonbijdrage':'Geen nieuwe loonbijdrage')+' bij terugtrekking na '+(replacement?'vervanging':'verkoop'),()=>{
 const w=structuredClone(sample),t=w.teams.c237,buyer=w.teams.c0;
 w.day=1;
 for(const x of Object.values(w.teams))F.licence9(w,x);
 w.day=17; K.registration22(w);w.registered42=w.year;
 assert.equal(t.site37.desk42.payLimit,0);
 assert.ok(!t.pending22);
 if(old){
  t.site37.desk42.payLimit=18.006;
  delete t.site37.field44;
 }
 const weekly=t.roster.reduce((s,p)=>s+Q.wage(p),0);
 // The sale changes employers partway through the year. Only its
 // payroll entries matter to this check of the final liquidation.
 w.day=replacement?18:26;
 const p=t.roster.shift(),paid=Q.wage(p),sold=D.portion11(w);
 F.splitPastWages(w,t,paid,buyer,paid);
 buyer.roster.push(p);
 let incoming=0,arrival=0;
 if(replacement){
  const seller=w.teams.c236,q=seller.roster.shift();
  w.day=26;arrival=D.portion11(w);incoming=Q.wage(q);
  F.splitPastWages(w,seller,incoming,t,incoming);
  t.roster.push(q);
 }
 w.day=35;
 const part=D.portion11(w);
 const earned=F.round9(52*((weekly-paid)*part+paid*sold+incoming*(part-arrival)));
 assert.equal(F.playerCost11(w,t,part).payroll,earned);
 const expected=F.payrollShare42(w,t,part,earned);
 const erased=F.payrollShare42(w,t,part,F.round9(52*(weekly-paid+incoming)*part));
 if(old)assert.ok(replacement?expected<erased:expected>erased);
 else assert.equal(expected+erased,0);
 const income=F.accruedIncome42(w,t,part);
 // Force a failed hearing with no possibility of refinancing. The
 // proceeds of liquidation must not affect earned pay or its coverage.
 t.cash=-1e9;t.deadline22={year:w.year,day:w.day};
 L.distress22(w);
 assert.equal(t.withdrawn22,w.year);
 assert.equal(t.flows.playerCost11,earned);
 assert.equal(t.ledger.wageAid42,expected);
 assert.equal(t.ledger.income,income);
 assert.equal(t.payAdjustment,undefined);
});
