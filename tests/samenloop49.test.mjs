import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_loans:L,world_market:M,world_finance:F,world_prices:P,world_storage:S}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c0',123);
function reload(w){
 const restored=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(restored),'De herladen carrière moet geldig zijn');
 return restored;
}
const fixed={rights:0,goal:0,must28:true,security42:'full'};
function setup(){
 const w=structuredClone(sample),{c0:t,c1:s,c2:r}=w.teams,p=s.roster[7],right=r.roster[6];
 p.contract=3;p.available20=w.year;
 // Reproduce two vacancies. No changes to the price or acceptance engine.
 t.roster.splice(4);
 const left=L.loanTerms(w,s.id,p.id,.75,true,fixed);
 assert.ok(left);
 // A binding purchase cannot earn a discount for returning a
 // better player. Matching the rental quote precedes the cash test.
 assert.equal(left.fee,231);
 assert.equal(left.fee,L.loanFee12(w,p,.75,false,s,t,null,0));
 for(const fee28 of [113,left.fee-1])
  assert.equal(L.loanTerms(w,s.id,p.id,.75,true,{...fixed,fee28}),null);
 const price=P.askingPrice(w,r,right,0,t);
 return {w,p:p.id,other:right.id,left,price};
}
for(const first of ['huurder','koper'])for(const shortage of [.001,0]){
 test('X-12 · eerst '+first+(shortage?', één euro te weinig':', precies genoeg')+', herladen bij open bod en na elke handtekening',()=>{
  let {w,p,other,left,price}=setup();
  let {c0:t,c1:s,c2:r}=w.teams;
  // Establish the exact fee on a disposable copy. The same offer must
  // be possible on the tested balance, without an edited offer record.
  function offer(world){
   assert.ok(M.offer(world,r.id,other,price,3,0,undefined,undefined,{today14:true}));
   return world.offers[0].signing;
  }
  const quote=structuredClone(w);quote.teams.c0.cash+=price;
  const signing=offer(quote);
  const opening=t.cash=F.round9(price+signing+L.upfront42(left)-shortage);
  const before=[s.cash,r.cash];
  assert.equal(offer(w),signing);
  assert.equal(t.cash,opening);assert.ok(L.loanPermit11(w,t,s.roster[7],left).ok);
  function fresh(){w=reload(w);({c0:t,c1:s,c2:r}=w.teams)}
  fresh();
  function loan(){return !!L.borrow(w,s.id,p,.75,true,fixed)}
  function settle(){M.settleOffers(w);return t.roster.some(x=>x.id===other)}
  const one=first==='huurder'?loan:settle,two=first==='huurder'?settle:loan;
  assert.ok(one());fresh();
  const prior=[t.cash,s.cash,r.cash];
  assert.equal(two(),!shortage);fresh();
  if(shortage)assert.deepEqual([t.cash,s.cash,r.cash],prior);
  const hired=first==='huurder'||!shortage,bought=first==='koper'||!shortage;
  assert.equal(w.offers.length,0);
  assert.equal(F.round9(t.cash),F.round9(opening-hired*L.upfront42(left)-bought*(price+signing)));
  assert.equal(F.round9(s.cash-before[0]),hired*left.fee);
  assert.equal(F.round9(r.cash-before[1]),bought*price);
  assert.equal(F.balance9(w,t).depot14,hired*left.option);
  assert.equal((t.flows?.fees||0),bought*signing);
  assert.equal((t.flows?.signings||0),hired*left.fee+bought*price);
  assert.equal(t.roster.filter(x=>x.id===p||x.id===other).length,shortage?1:2);
  assert.equal(!!s.roster.find(x=>x.id===p),!hired);
  assert.equal(!!r.roster.find(x=>x.id===other),!bought);
  const onSigning=t.cash;
  M.settleOffers(w);assert.ok(!loan());assert.equal(t.cash,onSigning);
  if(hired){
   w.day=164;
   assert.ok(L.buyLoan(w,p));
   fresh();
   assert.equal(F.balance9(w,t).depot14,0);
   assert.equal(t.cash,onSigning);
   assert.equal(F.round9(s.cash-before[0]),left.fee+left.option);
   assert.ok(!L.buyLoan(w,p));assert.equal(t.cash,onSigning);
  }
  console.log(first,opening,left.fee,left.option,price,signing,onSigning);
 });
}
