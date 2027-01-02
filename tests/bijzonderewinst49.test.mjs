import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_incoming:I,world_finance:F,world_loans:L}=await engine();
const {world_storage:S,world_finance:View,world_incoming:Inbox}=await engine('ui/game.js','ui/month.js');
const euro=n=>Math.round((n||0)*1000);
const restore=async w=>{
 assert.ok(S.validWorld(w));
 const raw=await S.backupFile({format:'ssl-backup-1',w});
 const z=(await S.readBackupFile(raw)).w;
 assert.ok(S.validWorld(z));return z;
};
const balances=(w,...ids)=>ids.map(id=>euro(w.teams[id].cash));
const change=(w,ids,opening)=>balances(w,...ids).map((b,i)=>b-opening[i]);
function summer(w,ids,opening){
 // Dag 1 int ook de jaarlijkse licentie. Houd de geboekte heffing apart.
 const fees=ids.map(id=>euro(w.teams[id].flows.licence9));
 w.day=1;D.day20(w);
 const first=balances(w,...ids);
 D.day20(w);
 assert.deepEqual(balances(w,...ids),first);
 return change(w,ids,opening).map((n,i)=>n+fees[i]-euro(w.teams[ids[i]].flows.licence9));
}
function paid(w,id,prior){
 const q=w.deals.filter(m=>m.id===id);
 assert.equal(q.length,1);
 assert.equal(q[0].beneficiary,prior.id);
 assert.equal(euro(q[0].share),500);
 assert.equal(euro(w.teams[prior.id].flows.sales),500);
}
// Dezelfde winst van vijfduizend euro, ook wanneer de volgende koper
// zelf een afspraak over tien procent bedingt of de afkoopsom betaalt.
const world=C.createWorld('c4',23901);
for(const price of [301,370])test('Eerdere € 500 bij een verkoop voor € '+price+'.000 met eigen winstrecht en promotiebetaling',async()=>{
 let w=structuredClone(world);
 const {c4:s,c8:b,c271:old}=w.teams,ids=[old.id,s.id,b.id];
 const p=s.roster.find(x=>x.id==='pj2o5op-8');
 p.terms20={...p.terms20,buyout:370,releasePrice28:370};
 p.sellOn={holder:s.id,club:old.id,price:price-5,percent:10};
 b.division=1;
 const deal=D.aiDeal(w,b,p,s,103,0,{split:true,extra:11},205);
 assert.ok(deal?.willing);
 const paidBefore=balances(w,...ids),later=price===370?0:150,full=price===370?370:0;
 I.submit28(w,b,{seller:s,p,fee:205,deal,sellOn:10});
 assert.ok(I.counterInterest(w,price,full));
 assert.equal(w.incoming.deal17.options20.split,!full);
 assert.equal(w.incoming.deal17.options20.extra,11);
 assert.equal(w.incoming.sellOn,10);
 assert.deepEqual(balances(w,...ids),paidBefore);
 const sign=w.incoming.deal17.fee;
 w=await restore(w);
 assert.ok(Inbox.acceptInterest(w));
 assert.equal(I.acceptInterest(w),false);
 const cash=[500,(price-later)*1000-500,-(price-later+sign)*1000];
 assert.deepEqual(change(w,ids,paidBefore),cash);
 paid(w,p.id,old);
 const stored=w.teams[b.id].roster.find(a=>a.id===p.id);
 assert.deepEqual(stored.sellOn,{club:s.id,holder:b.id,price,percent:10});
 assert.equal(euro(D.resaleShare(stored,b.id,price+5)),500);
 assert.equal(euro(D.resaleShare(stored,b.id,price)),0);
 assert.equal(euro(w.teams[s.id].flows.sales),price*1000-500);
 const due=w.globe20.bills.filter(x=>x.name===p.name);
 assert.deepEqual(due.map(x=>[x.to,x.from,x.amount,!!x.conditional]),[
  ...(later?[[b.id,s.id,later,false]]:[]),[b.id,s.id,11,true]]);
 w=await restore(w);
 for(const promotion of [true,false]){
  const branch=structuredClone(w);
  // Betalingstest van de twee mogelijke uitkomsten van een geldig
  // promotiebeding, los van de eindstand van deze club.
  const x=branch.globe20.bills.find(z=>z.conditional&&z.name===p.name);
  assert.equal(x.base,1);branch.teams[b.id].division=promotion?0:1;
  branch.year=2;branch.day=0;
  D.day20(branch);
  assert.deepEqual(change(branch,ids,paidBefore),cash);

  const gross=(price+(promotion?11:0))*1000;
  assert.deepEqual(summer(branch,ids,paidBefore),[500,gross-500,-gross-sign*1000]);
  paid(branch,p.id,old);
  assert.ok(!branch.globe20.bills.some(z=>z.name===p.name));
 }
});
const optionWorld=C.createWorld('c0',123);
for(const [security42,split42] of [['paid',false],['full',false],['part',true],['half',true]]){
 test('Verplichte koop na huur boekt de eerdere € 500 precies eenmaal met zekerheid '+security42,()=>{
  const w=structuredClone(optionWorld),{c0:b,c1:s,c271:old}=w.teams,p=s.roster[7];
  b.cash=8766.396;
  p.contract=3;p.available20=w.year;b.roster.splice(4);
  const plan={rights:0,goal:0,must28:true,security42,split42};
  const quote=L.loanTerms(w,s.id,p.id,.75,true,plan);
  p.sellOn={holder:s.id,club:old.id,percent:10,price:quote.option-5};
  assert.ok(L.borrow(w,s.id,p.id,.75,true,plan));
  const {option,purchase42:{advance,deposit,later}}=p.loan;
  assert.equal(quote.option,option);
  w.day=163;
  const ids=[old.id,s.id,b.id],start=balances(w,...ids);
  const left=option-later-advance;
  for(const api of [F,View]){
   assert.equal(euro(api.budgetForecast(w,old).proceeds),500);
   assert.equal(euro(api.budgetForecast(w,s).proceeds),euro(left)-500);
   assert.equal(euro(api.budgetForecast(w,b).purchases),euro(left-deposit));
  }
  assert.deepEqual(balances(w,...ids),start);
  w.day=164;
  L.reviewLoanOptions(w);L.reviewLoanOptions(w);
  assert.deepEqual(change(w,ids,start),[500,euro(left)-500,euro(deposit-left)]);
  assert.ok(b.roster.includes(p)&&!p.loan&&!p.sellOn);
  assert.deepEqual(w.deals.filter(x=>x.id===p.id&&x.share).map(x=>[x.beneficiary,euro(x.share)]),[[old.id,500]]);
  assert.equal(euro(old.flows.sales),500);
  assert.equal(euro(F.budgetForecast(w,old).proceeds),0);
  const debt=w.globe20.bills.filter(x=>x.name===p.name);
  assert.deepEqual(debt.map(x=>x.amount),later?[later]:[]);
  w.year++;
  assert.deepEqual(summer(w,ids,start),[500,euro(option-advance)-500,euro(advance+deposit-option)]);
 });
}
