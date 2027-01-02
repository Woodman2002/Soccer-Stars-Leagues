// Separate the opening wage history from the three changes to the club
// list. Observe the actual calculations without editing any club account.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {voorKasduur49} from '../tests/startkas49.mjs';
import {voorClubwissels49,voorDuurEnClubs49} from '../tests/clubstart49.mjs';
const {world_career:C,world_finance:F,data_clubs:Clubs}=await engine();
const euro=x=>Math.round(x*1000);
function inspect(clubs,history,create){
 const opening=F.openingAccounts42;
 let prior;
 try{
  F.openingAccounts42=(w,prices)=>{
   const accounts=opening(w,prices);
   const team=[...prices.keys()].find(a=>a.name==='Roeselare');
   prior=structuredClone(accounts.get(team));
   return accounts;
  };
  const w=create();
  const t=Object.values(w.teams).find(a=>a.name==='Roeselare');
  const squad=t.roster.map(p=>[p.id,p.contract,p.week17]);
  const {last,reserve}=prior;
  const cash=euro(t.cash),saved=euro(reserve),income=euro(last.income);
  const overhead=euro(last.overhead),payroll=euro(last.payroll);
  assert.equal(cash,saved+income-overhead-payroll);
  const weekly=euro(F.playerCost11(w,t).weekly);
  const report={clubs,looptijd:history,weekloon:weekly,reserve:saved,inkomsten:income,
   overigeLasten:overhead,loonVorigeJaar:payroll,openingskas:cash};
  console.log(JSON.stringify(report));
  return {squad,cash,saved,payroll};
 }finally{F.openingAccounts42=opening}
}
const old=inspect('eerder','eerder',()=>voorDuurEnClubs49(C,F,Clubs));
const duration=inspect('eerder','werkelijk',()=>voorClubwissels49(C,Clubs,null));
const clubs=inspect('actueel','eerder',()=>voorKasduur49(C,F));
const current=inspect('actueel','werkelijk',()=>C.createWorld(null,23901));
assert.deepEqual(old,clubs);
assert.deepEqual(duration,current);
assert.deepEqual(old.squad,current.squad);
assert.equal(old.cash-current.cash,old.saved-current.saved+current.payroll-old.payroll);
