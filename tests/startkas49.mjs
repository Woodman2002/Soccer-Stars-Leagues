import assert from 'node:assert/strict';

// Rebuild a fresh opening at the salary steps used before the elapsed
// contract term was kept. Hide the date only after payroll has been set.
// Opening accounts then take the real legacy path, including every random
// draw. Their cash is already in place when the free market is created.
// Never apply this to a save. Only the synchronous world factory is wrapped.
export function voorKasduur49(C,F,club=null,seed=23901){
 const calculate=F.openingAccounts42;
 let called=false;
 try{
  F.openingAccounts42=(w,prices)=>{
   assert.ok(!called);
   called=true;
   for(const t of prices.keys())for(const p of t.roster){
    assert.ok(Number.isInteger(p.openingElapsed49));
    delete p.openingElapsed49;
   }
   return calculate(w,prices);
  };
  const w=C.createWorld(club,seed);
  assert.ok(called);
  return w;
 }finally{F.openingAccounts42=calculate}
}
