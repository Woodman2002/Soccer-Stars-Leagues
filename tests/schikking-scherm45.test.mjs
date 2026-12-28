import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_owner:O,ui_accounts:A,ui_licensing:L,ui_desk:B,world_deals:D,world_career:C,world_coach_finance:CF}=await engine('ui/game.js','ui/career.js');
test('Een schikking en een echte achterstand zijn apart te zien in agenda, clubkrediet, toezicht en export',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c8;
 D.payPrivate21(w,1000000,'Test');t.owner20='Privé';
 D.tradeOwner21(w,t,100,D.shareQuote22(w,t,100).ask);
 assert.equal(w.owner21.active,t.id);
 w.day=119;t.cash=0;
 CF.exit(w,t,{club:t.id,start:w.year,until:2,exit:44},true);
 const bill=t.unpaid22.find(x=>x.settlement34);
 assert.equal(bill.amount,44);assert.equal(bill.settlement34.dueDay,126);
 const calendar=()=>O.decisions(w,t,D.office42(w,t),{dateLabel:String,name:String});
 for(const amount of [0,5]){
  t.playerDue11=amount;
  const before=JSON.stringify(w);
  const a=calendar();
  assert.equal(a.some(x=>x.title==='Achterstallig loon'),amount>0);
  assert.match(a.find(x=>x.title==='Ontslagvergoeding in overleg').sub,/44\.000/);
  const card=A.debtCard10(w,t);
  assert.equal(card.includes('loon open'),amount>0);
  assert.match(card,/44\.000 vrij/);
  const report=L.clubReport11(w,t),file=B.reportHTML(w,t);
  for(const s of [report,file])assert.match(s,/Ontslagvergoeding in overleg.{0,100}44\.000/);
  assert.equal(JSON.stringify(w),before);
 }
 assert.ok(CF.decide(w,t,bill,'reject'));
 assert.equal(CF.held45(w,t),0);
 assert.equal(CF.arrears45(w,t),49);
 assert.ok(!calendar().some(x=>x.title==='Ontslagvergoeding in overleg'));
 assert.match(calendar().find(x=>x.title==='Achterstallig loon').sub,/49\.000/);
 assert.ok(!L.clubReport11(w,t).includes('Ontslagvergoeding in overleg'));
});
