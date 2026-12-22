// Day-zero market survey. Reuse the generated clubs and approach each open
// interim position with a fresh application. No vacancy or invite is forced.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_coach_talk:T,world_jobs:J}=await engine();
const stages={},claims={},results=[];
for(let seed=23420;seed<23440;seed++){
 const w=C.createWorld(null,seed);
 const all=Object.values(w.teams);
 const openings=J.openings15(w);
 let invited=0;
 for(const {t} of openings)assert.ok(T.apply(w,t.id));
 w.day=4;
 J.coachInterest(w);
 for(const r of w.applications||[]){
  stages[r.state]=(stages[r.state]||0)+1;
  if(r.state!=='Uitnodiging')continue;
  invited++;
  assert.ok(T.bargain(w,r));
  const terms={...r.terms,pay:Math.ceil(r.terms.pay*1.25)};
  // A deliberately unverified statement, using the same demand each time.
  const msg=T.propose(w,r,terms,'options');
  const verdict=msg||r.state;
  claims[verdict]=(claims[verdict]||0)+1;
  assert.ok(!w.private21.contract&&!w.private21.cash);
 }
 results.push({seed,clubs:all.length,foreign:all.filter(t=>t.country!==t.boss20.origin22).length,
  dutchAbroad:all.filter(t=>t.country!=='Nederland'&&t.boss20.origin22==='Nederland').length,
  foreignInNL:all.filter(t=>t.country==='Nederland'&&t.boss20.origin22!=='Nederland').length,
  open:openings.length,invited});
}
console.table(results);
const total=Object.fromEntries(Object.keys(results[0]).slice(1).map(k=>[k,results.reduce((n,r)=>n+r[k],0)]));
console.log(JSON.stringify({total,stages,claims}));
