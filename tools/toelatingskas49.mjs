// Vergelijk gelijke contracten en dagelijkse betalingen voor een heel jaar.
// Geen wedstrijd-, markt- of bestuursimulatie. Direct vóór afrekening
// staat het saldo naast de nog te boeken exploitatiekosten en onderhoud.
// Zonder inschrijving in alle clubs tegelijk kan de gezamenlijke dienst
// niets uitkeren. De vergelijkingsgroep behoudt de oorspronkelijke indeling.
import {engine} from '../tests/bundle.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_finance:F,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
const folder=process.argv[2];
assert.ok(folder,'node tools/toelatingskas49.mjs UITVOERMAP');
mkdirSync(folder,{recursive:true});
const eur=n=>Math.round((n||0)*1000);
const write=(file,rows)=>{
 const cell=v=>typeof v==='string'?'"'+v.replace(/"/g,'""')+'"':v;
 writeFileSync(folder+'/'+file+'.csv','\uFEFF'+[Object.keys(rows[0]),...rows.map(r=>Object.values(r).map(cell))].map(x=>x.join(';')).join('\n')+'\n');
};
const data=[],summary=new Map();
for(const excluded of [false,true]){
 const w=structuredClone(sample),clubs=Object.values(w.teams);
 w.fixtures=[];
 if(excluded)for(const t of clubs)t.pending22=true;
 const weeks=new Map(Array.from({length:52},(_,i)=>[D.payDay11(w,i+1),i+1]));
 for(let day=1;day<=172;day++){
  w.day=day;
  if(day===17)F.groundYear42(w,true);
  F.saleDay9(w);D.careerDay21(w);
  if(!weeks.has(day))continue;
  const fraction=weeks.get(day)/52;
  for(const t of clubs){
   const f=t.flows||{};
   assert.equal(eur(f.licence9),-2000);
   assert.equal(eur(t.gateIncome),0);
   assert.ok(!f.event9&&!f.merch9&&!f.goods9&&!f.catering37);
   assert.equal(eur(f.playerCost11),eur(f.playerPaid11)+eur(t.playerDue11));
   assert.equal(eur(f.fixed11),eur(F.accruedIncome42(w,t,fraction)));
   assert.equal(eur(f.sponsor20),day<18?0:eur(F.round9(F.guaranteedSponsor11(w,t)*fraction)));
  }
 }
 for(const t of clubs){
  F.endSales9(w,t);
  const x=F.settlement(w,t),f=t.flows;
  assert.equal(eur(f.fixed11),eur(x.income));
  assert.equal(x.wageAid42,0);
  assert.equal(eur(t.cash),eur(t.opening)+eur(f.fixed11)+eur(f.sponsor20)+eur(f.licence9)+eur(f.coach21)-eur(f.playerPaid11));
  if(excluded){
   assert.ok(!x.rights&&!x.relief42&&!x.groundCare46&&!f.sponsor20);
   assert.equal(x.venue42,x.income);
  }
  const row={groep:excluded?'uitgesloten':'ingeschreven',land:t.country,klasse:t.division+1,id:t.id,club:t.name,
   begin:eur(t.opening),licentie:-eur(f.licence9),rechten:eur(x.rights),locatie:eur(x.venue42),sponsor:eur(f.sponsor20),gedeeld:eur(x.relief42),
   velden:eur(x.groundCare46),exploitatie:eur(x.operating),onderhoud:eur(x.maintenance),staf:eur(F.staffCost45(w,t)),
   loonlast:eur(f.playerCost11),spelers_betaald:eur(f.playerPaid11),spelers_achter:eur(t.playerDue11),
   trainer_betaald:-eur(f.coach21),trainer_achter:eur(t.salaryDue22),kas_voor_afrekening:eur(t.cash)};
  data.push(row);
  const key=[row.groep,row.land,row.klasse].join('/'),group=summary.get(key)||{groep:row.groep,land:row.land,klasse:row.klasse,clubs:0};
  for(const k of Object.keys(row).slice(5))group[k]=(group[k]||0)+row[k];
  group.clubs++;summary.set(key,group);
 }
}
for(const t of data.slice(0,272)){
 const other=data.find(o=>o.id===t.id&&o.groep!==t.groep);
 assert.equal(t.loonlast,other.loonlast);assert.equal(t.locatie,other.locatie);
}
assert.equal(summary.size,80);
write('toelating49',data);write('toelating_per_niveau49',[...summary.values()]);
console.log(data.length,'clubjaren met elk 52 loonweken en',summary.size,'gevallen per land en klasse.');
