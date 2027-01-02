import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_deals:D}=await engine();
const sample=C.createWorld('c0',123);

function proposal(minutes,available){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:95,must28:true,security42:'full'}));
 assert.equal(p.loan.pact27.goal,95);
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,minutes,available,0,0]]};
 assert.equal(L.progress27(w,t,p).minutes,minutes);
 const deposit=L.deposit42(p.loan);
 assert.ok(deposit>0);
 return {w,s,t,p,deposit};
}
function link({w,s,t}){
 s.owner20='Consortium';
 const price=D.shareQuote22(w,s,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,s,51,price);
 assert.ok(D.linked21(w,t.id,s.id));
}
function review(a,kind){
 const {w,s,t,p,deposit}=a;
 if(kind!=='koop')link(a);
 const paid=kind==='slot';
 w.day=paid?172:L.optionDay14(w);
 const cash=[s.cash,t.cash];
 const decide=()=>paid?L.resolve42(w,{}):L.reviewLoanOptions(w);
 decide();
 const memory=L.memory27(w,s,t);
 if(kind==='koop')assert.ok(t.roster.includes(p)&&!p.loan);
 else{
  assert.ok(s.roster.includes(p)&&!p.loan);
  assert.deepEqual([s.cash,t.cash],[cash[0],cash[1]+deposit]);
  assert.equal(p.life20.events.findLast(e=>e[2]==='Terug na huur')[6][4],'conflict');
 }
 const final=[s.cash,t.cash,s.payAdjustment,t.payAdjustment];
 decide();
 assert.deepEqual([s.cash,t.cash,s.payAdjustment,t.payAdjustment],final);
 assert.deepEqual(L.memory27(w,s,t),memory);
 return memory;
}
for(const [minutes,available] of [[0,900],[900,900],[0,0]]){
 test('Een latere belangenverstrengeling bewaart de eerdere huurervaring bij '+minutes+' van '+available+' minuten',()=>{
  const ready=proposal(minutes,available);
  const control=review(structuredClone(ready),'koop');
  assert.equal(control.n,available?1:0);
  assert.equal(Math.sign(control.trust),Math.sign(minutes*2-available));
  for(const kind of ['optiedag','slot'])assert.deepEqual(review(structuredClone(ready),kind),control);
 });
}
