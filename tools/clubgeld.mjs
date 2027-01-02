// Dutch opening comparison. No access to Kaatsvoetbal files, saves or modules.
// Reproduce from the active release with node tools/clubgeld.mjs > opening-ssl.csv
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_facilities:G,world_prices:R,core_players:P,world_deals:D}=await engine();
const w=C.createWorld('c16',23901);
const euro=n=>{assert.ok(Number.isFinite(n));return Math.round(n*1000)};
const days=Array.from({length:52},(_,i)=>D.payDay11(w,i+1));
assert.equal(new Set(days).size,52);
assert.equal(w.day,0);
const samples=Object.values(w.teams).filter(t=>t.country==='Nederland');
assert.equal(samples.length,34);
for(const [i,t] of samples.entries()){
 const b=F.budgetForecast(w,t),plan=F.wagePlan10(w,t),available=F.commitment42(w,t);
 const g=G.buildingProposal(w,t,'stand','section'),s=F.settlement(w,t);
 const buyer=samples[i===16?17:16],ask=t.roster.map(p=>R.terms28(w,t,p,0,buyer).ask);
 const prices=t.roster.map(p=>P.value(p));
 const games=w.fixtures.filter(f=>['league','wait'].includes(f.type)&&[f.h,f.a].includes(t.id));
 assert.equal(euro(b.payroll),euro(plan.weekly*52));
 const free=euro(available.free),week=euro(plan.weekly);
 const row={
  club:t.name,klasse:t.division+1,spelers:t.roster.length,competitieduels:games.length,loontermijnen:days.length,
  kas:euro(t.cash),vrij_na_reservering:free,lening:euro((t.bank10?.borrowed||0)+(t.debt20||0)),
  weekloon:week,jaarloon:euro(b.payroll),termijnen_uit_kas:Math.floor(Math.max(0,free)/week),
  geraamde_jaarinkomsten:euro(plan.income),loonpercentage:Math.round(b.payroll*1000/plan.income)/10,
  vaste_rechten:euro(s.rights),getekende_sponsor:euro(F.guaranteedSponsor11(w,t)),onderhoud:euro(s.maintenance),
  overige_exploitatie:euro(s.operating),eindkas_zonder_kaartverkoop:euro(b.closing),
  thuisraming:euro(F.gatePlan41(w,t,true)),goedkoopste_waarde:euro(Math.min(...prices)),laagste_vraag:euro(Math.min(...ask)),
  plaatsen:G.seats(t),extra:g.add,kosten:euro(g.cost),per_plaats:Math.round(euro(g.cost)/g.add)
 };
 if(!i)console.log(Object.keys(row).join(';'));
 console.log(Object.values(row).join(';'));
}
