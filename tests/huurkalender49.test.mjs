import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_loans:L,world_finance:F,ui_accounts:A,ui_shared:UI}=await engine('ui/game.js','ui/month.js');
const original=C.createWorld('c0',123);
function hire(security42){
 const w=structuredClone(original),{c0:b,c1:s,c271:old}=w.teams,p=s.roster[7];
 b.cash=8766.396;b.roster.splice(4);p.contract=3;p.available20=w.year;
 p.sellOn={holder:s.id,club:old.id,price:0,percent:10};
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42,split42:true}));
 w.day=163;
 return {w,b,s,old,p};
}
function lines(w,t,p){
 const html=A.instalments49(w,t);
 return Array.from(html.matchAll(/<span>(.*?)<\/span><b class="[^"]*">([^<]+)<\/b>/g),a=>[a[1],a[2]]).filter(([name])=>name.includes(p.name));
}
function check(w,t,p,values){
 const data=lines(w,t,p);
 assert.deepEqual(data.map(x=>x[1]),values.map(x=>UI.cash(x)),JSON.stringify(data));
 return data.map(x=>x[0]).join(' ');
}
for(const security of ['half','part','paid','full']){
 test('Betaalkalender volgt alle drie de clubs tot de koop en de latere termijn · '+security,()=>{
  const {w,b,s,p,old}=hire(security),{option,purchase42:{deposit,advance,later}}=p.loan;
  const claim=F.round9(option*.1),now=option-deposit-advance-later,net=F.round9(option-later-advance-claim);
  const parties=[b,s,old],balances=parties.map(t=>t.cash),before=JSON.stringify(w);
  const laterPart=later?[later]:[];
  const by=check(w,b,p,[now?-now:0,...laterPart.map(x=>-x)]);
  const sell=check(w,s,p,[net,...laterPart]);
  const prior=check(w,old,p,[claim]);
  for(const label of [by,sell,prior])assert.match(label,/16 dec 2026/);
  assert.match(prior,/doorverkoop/i);
  assert.match(sell,/netto/i);
  assert.equal(JSON.stringify(w),before);
  w.day=164;L.reviewLoanOptions(w);L.reviewLoanOptions(w);
  assert.deepEqual(parties.map((t,i)=>F.round9(t.cash-balances[i])),[now?-now:0,net,claim]);
  for(const [club,sign] of [[b,-1],[s,1]]){
   const label=check(w,club,p,laterPart.map(n=>n*sign));
   assert.equal(label.includes('6 jul 2027'),!!later);
  }
  check(w,old,p,[]);
 });
}
test('Zolang overname geblokkeerd is, zijn alleen de bedragen bij verval zichtbaar',()=>{
 const {w,b,s,p,old}=hire('part'),paid=p.loan.purchase42.advance;
 const prior=w.owner21;
 w.owner21={portfolio:{[b.id]:{pct:1},[s.id]:{pct:1}}};
 assert.match(check(w,b,p,[paid]),/als de koop vervalt/i);
 assert.match(check(w,s,p,[-paid]),/als de koop vervalt/i);
 check(w,old,p,[]);
 w.owner21=prior;
 assert.equal(lines(w,b,p).length,2);
 assert.equal(lines(w,s,p).length,2);
 assert.equal(lines(w,old,p).length,1);
});
test('Voorwaarde hoort bij de koper. Een vorige club ziet geen mogelijke koopprijs',()=>{
 const {w,b,s,p,old}=hire('half');
 const l=p.loan;l.must28=false;
 Object.assign(l.purchase42,{met:false,trigger:'promotion'});
 for(const side of [b,s]){
  const html=A.instalments49(w,side);
  assert.equal(html.split(p.name).length,2);
  assert.equal(html.split('Bij promotie').length,2);
  assert.equal(html.includes('Bij promotie van de huurclub'),side===s);
  const first=html.indexOf(side===s?'Netto bij verkoop':'Bij overname');
  assert.ok(first>0&&first<html.indexOf('Restant op 6 jul 2027'));
  assert.equal(html.split('class="moneyrow"').length,3);
  assert.equal(html.split(UI.cash(side===s?l.purchase42.later:-l.purchase42.later)).length,side===s?2:3);
 }
 check(w,old,p,[]);
 delete l.purchase42;
 for(const t of [s,b,old])check(w,t,p,[]);
});
