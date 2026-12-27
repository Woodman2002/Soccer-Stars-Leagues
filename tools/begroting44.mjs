// Cost stress, no matches or automatic career progression. Run on the
// packaged worker. Every scenario gets its own ledger and ground.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {engine} from '../tests/bundle.mjs';

const {world_career:C,world_facilities:G,world_finance:F,world_competitions:K}=await engine();
const out=process.argv[2]||'../Onderzoek-2.44/data';
mkdirSync(out,{recursive:true});
const w=C.createWorld(null,23901);
w.exact=true;w.perHalf=20;
const euro=v=>Math.round(v*1000);
const format=n=>n.toLocaleString('nl-NL');
const label=t=>t.division===4?'W':'D'+(t.division+1);
const home=w=>Object.values(w.teams).filter(t=>t.division===4);
const base=JSON.stringify(w);
function entry(w,t){
 const a=K.registrationBudget43(w,t);
 assert.ok(!a.later);assert.equal(a.absent.sponsor,0);assert.equal(a.absent.gate,0);
 assert.equal(a.absent.rights,0);assert.equal(a.absent.wageAid42,0);assert.equal(a.entered.wageAid42,0);
 assert.equal(a.entered.fieldNet44,a.absent.fieldNet44);
 assert.equal(a.absent.income,a.absent.venue42);
 return a;
}
const entries=[],stress=[],horizons=[];
for(const t of Object.values(w.teams)){
 const a=entry(w,t),signed=F.commitment42(w,t,null,{},undefined,4),p=F.wagePlan10(w,t);
 const dates=F.paymentCalendar43(w,t,null,{},signed);
 const id={id:t.id,club:t.name,land:t.country,niveau:label(t)};
 for(const [i,row] of signed.rows.entries()){
  const {first,deepest,events}=dates[i];
  assert.equal(events.at(-1).cash,row.cash);
  if(i)assert.equal(row.dayOne44,events.find(x=>x.day===1).cash);
  horizons.push({...id,jaar:row.year,inkomsten:euro(row.income),vaste_lasten:euro(row.fixed),
   loon:euro(row.payroll),termijnen:euro(row.instalments),slot:euro(row.cash),tegenvaller:euro(row.downside),
   eerste_tekort:first?.day??'',eerste_bedrag:first?euro(first.cash):'',laagste_dag:deepest.day,laagste:euro(deepest.cash),
   vaste_spelers:t.roster.filter(q=>q.contract>=row.year&&!q.loan).length});
 }
 const bank=F.charges10(w,t);
 for(const [mode,q] of [['deelname',a.entered],['geen',a.absent]]){
  const row={...id,modus:mode,kas:euro(t.cash),rechten:euro(q.rights),verhuur:euro(q.venue42),
   zaal:euro(q.venue42-q.fieldNet44),velduren:q.fieldHours44,gemeente_bruto:euro(q.fieldGross44),
   veldkosten:euro(q.fieldCost44),gemeente_netto:euro(q.fieldNet44),bijdrage_loon:euro(q.wageAid42),bijdrage_diensten:euro(q.relief42),sponsor:euro(q.sponsor),thuis:euro(q.gate),
   exploitatie_na_bijdrage:euro(q.operating),onderhoud:euro(q.maintenance),staf:euro(q.staff),licentie:euro(q.licence),
   trainer:euro(p.coach),spelers:euro(q.payroll),schuld:euro(t.debt20||0),
   aflossing:euro(bank.due),leenrente:euro(bank.interest),roodstandrente:euro(q.interest),slot:euro(q.closing)};
  // Day-zero forecasts use the full opening balance for the whole year.
  // Debt principal is a stock. Only its due instalment affects closing cash.
  assert.equal(row.roodstandrente,Math.round(Math.max(0,-row.kas)*4/100));
  assert.equal(row.verhuur,row.zaal+row.gemeente_bruto-row.veldkosten);
  const receipts=row.rechten+row.verhuur+row.bijdrage_loon+row.sponsor+row.thuis;
  const costs=row.exploitatie_na_bijdrage+row.onderhoud+row.staf+row.licentie+row.trainer+row.spelers;
  assert.equal(row.kas+receipts-costs-row.aflossing-row.leenrente-row.roodstandrente,row.slot,t.name+' '+mode);
  entries.push(row);
 }
}
assert.equal(JSON.stringify(w),base);
// Swap one entrant and one D4 club in the same country. Redraw a calendar
// for the quote, without transferring prize money, changing rights already
// paid or awarding a promotion in a career.
for(const original of home(w)){
 const up=structuredClone(w),promoted=up.teams[original.id];
 const down=Object.values(up.teams).find(t=>t.country===original.country&&t.division===3);
 [down.division,promoted.division]=[4,3];
 K.setupSeason(up);
 assert.equal(promoted.division,3);
 for(const [mode,world] of [['W',w],['D4',up],['geen',w]]){
  const entered=mode!=='geen',team=world.teams[original.id];
  const dates=world.fixtures.filter(f=>f.h===team.id&&['wait','league'].includes(f.type));
  const q=entry(world,team)[entered?'entered':'absent'];
  const plan=F.wagePlan10(world,team);
  for(const policy of ['regulier','zuinig',...(mode==='W'?['verhuisd','afgekocht']:[])]){
   const t=structuredClone(team);
   const peers=Object.values(world.teams).filter(x=>x.country===t.country&&x.id!==t.id);
   const v={...world,teams:Object.fromEntries(peers.map(x=>[x.id,{...x,site37:null,flows:{licence9:-F.licenceCost42}}]))};
   v.teams[t.id]=t;
   if(!entered){t.division=4;t.pending22=true}
   let purchase=0,fee=0;
   if(policy==='verhuisd'||policy==='afgekocht'){
    const sale=G.saleTerms11(v,t,'stand');if(!sale)continue;
    assert.ok(G.emergencySale(v,t,'stand'));purchase=euro(sale.sale);
    if(policy==='afgekocht'){
     const exit=G.serviceTerms44(v,t);if(!exit||exit.reason)continue;
     assert.ok(G.endService44(v,t));fee=euro(exit.fee);
    }
   }
   const capital=euro(t.cash);
   if(policy==='zuinig'){
    G.setPolicy(v,t,-1);
    for(const k of ['academy','medical'])G.setSupport(v,t,k,-1);
   }
   const quote=entry({...v,teams:{...world.teams,[t.id]:t}},t)[entered?'entered':'absent'];
   // Sensitivity analysis with an unchanged annual recruitment envelope.
   // No repeated salary subsidy or future prize. Price the regular calendar
   // at the initial gate/sponsor quote, also show the no-sponsor outcome.
   const salary=euro(F.playerCost11(v,t).payroll),staff=euro(quote.staff),coach=euro(plan.coach);
   const principal=euro(t.debt20||0);
   let outstanding=principal;
   const rates=team.roster.map(p=>({years:p.contract,cost:euro(52*p.week17)})).sort((a,b)=>a.cost-b.cost);
   assert.ok(rates.length>=7&&rates.every(x=>Number.isFinite(x.cost)));
   const benchmark=rates.slice(0,7);
   let payrollSeven=0,field=0,gross=0,hours=0,occupied=0,costsSeven=0,firstSeven=0;
   let cashSeven=euro(t.cash),minSeven=Infinity;
   let cash=euro(t.cash),net=0,sponsors=0,defects=0,rental=0,repairs=0,deficit=0,min=Infinity;
   for(let year=1;year<=20;year++){
    v.year=year;v.day=0;
    t.flows={licence9:-F.licenceCost42};
    F.groundYear42(v,false);v.day=17;F.groundYear42(v,true);
    const h=F.settlement(v,t);
    // Keep every signed year. After expiry reserve the cost of the seven
    // least expensive incumbents. It is a cost comparison, not a transfer.
    const committed=rates.filter(x=>x.years>=year);
    const positions=Math.max(0,7-committed.length);
    const paySeven=committed.reduce((s,x)=>s+x.cost,0)+rates.filter(x=>x.years<year).slice(0,positions).reduce((s,x)=>s+x.cost,0);
    assert.equal(h.wageAid42,0);assert.equal(F.payrollShare42(v,t,1,paySeven/1000),0);
    assert.equal(euro(h.fieldNet44),euro(h.fieldGross44-h.fieldCost44));
    payrollSeven+=paySeven;field+=euro(h.fieldNet44);gross+=euro(h.fieldGross44);
    occupied+=Number(h.fieldHours44>0);hours+=h.fieldHours44;
    const lighter={...t,roster:t.roster.slice(0,Math.max(7,committed.length))};
    const lowerCosts=euro(h.operating-F.settlement(v,lighter).operating);
    costsSeven+=lowerCosts;
    const paid=Math.min(outstanding,Math.round(outstanding/1000*.24)*1000+1000);
    const service=paid+Math.round(.055*outstanding);
    outstanding-=paid;
    const maintenance=euro(t.facilities.maintenance);
    const income=euro(h.income)+euro(quote.sponsor)+euro(quote.gate);
    const charge=euro(h.operating)+maintenance+salary+staff+coach+euro(F.licenceCost42)+service;
    const start=euro(t.cash);
    v.day=172;G.ageSites(v,t);
    const cost=start-euro(t.cash);
    defects+=cost;sponsors+=euro(quote.sponsor);rental+=euro(h.venue42);
    const result=income-charge-cost;
    net+=result;cash+=result;
    cashSeven+=result+salary-paySeven+lowerCosts;
    minSeven=Math.min(minSeven,cashSeven);
    if(cashSeven<0&&!firstSeven)firstSeven=year;
    if(cash<0&&!deficit)deficit=year;
    min=Math.min(min,cash);
   }
   for(const k of Object.keys(G.buildings)){
    const p=G.buildingProposal(v,t,k,'renew');
    if(p&&G.level(t,k)&&G.state(t,k)<99)repairs+=euro(p.cost);
   }
   stress.push({id:t.id,club:t.name,land:t.country,modus:mode,beleid:policy,thuis:entered?dates.length:0,
    kas_start:euro(team.cash),verkoop:purchase,afkoop:fee,kas_na:capital,plaatsen:G.seats(t),huur_sportpark:euro(t.site37.rent42||0),loon:salary,jaar_rechten:euro(quote.rights),vaste_opbrengst_s1:euro(quote.income),
    huur_20:rental,thuis_s1:euro(quote.gate),sponsor_s1:euro(quote.sponsor),lasten_s1:euro(quote.operating+quote.maintenance+quote.licence)+staff+coach,
    geraamde_eindkas_s1:euro(quote.closing),veld_20:field,velduren_20:hours,
    veld_jaren:occupied,gemeente_bruto_20:gross,veldkosten_20:gross-field,zaal_20:rental-field,
    defecten_20:defects,netto_20:net,zonder_veldmarge_20:net-field,
    budget_zeven:benchmark.reduce((s,x)=>s+x.cost,0),loon_zeven_20:payrollSeven,
    minder_kosten_20:costsSeven,zeven_20:cashSeven-capital,min_zeven:minSeven,eerst_negatief_zeven:firstSeven||'',
    na_renovatie_zeven:cashSeven-capital-repairs,netto_20_zonder_sponsor:net-sponsors,laagste_kas:min,eerst_negatief:deficit||'',
    stadionstaat_20:Math.round(t.site37.stand.state),renovatie_na_20:repairs,netto_na_renovatie:net-repairs});
  }
 }
}
assert.equal(w.year,1);
assert.equal(JSON.stringify(w),base);
function csv(name,items){
 const keys=Object.keys(items[0]);
 const lines=[keys.join(';'),...items.map(r=>keys.map(k=>String(r[k]).replaceAll(';',',')).join(';'))];
 writeFileSync(out+'/'+name+'.csv','\uFEFF'+lines.join('\n')+'\n');
}
csv('deelname44',entries);csv('vastgelegd44',horizons);csv('duurproef44',stress);
const strings=[
 '## Begroten zonder promotie',
 '',
 'Vier extra begrotingsjaren vanaf de eerste ochtend, zonder nieuwe aankopen. De werkelijke contracten en hun einddata bepalen per jaar hoeveel salaris al vastligt. Een aflopend contract laat ook een sportieve vacature achter. Zie vastgelegd44.csv. In deelname44.csv staan per club twee ramingen met dezelfde getekende contracten. De dienstenbijdrage is al van de exploitatiekosten afgetrokken. De kolom schuld toont de openstaande hoofdsom. Alleen aflossing, leenrente en roodstandrente gaan van de kas. De eerste raming gebruikt 4% op de openingsroodstand voor een heel jaar. In de carrière tellen de werkelijke dagen en bedragen.',
 '',
 'De tabel hieronder is een gevoeligheidsproef van twintig jaar voor de zestien oorspronkelijke wachtclubs. Geen tweede carrière. De proef houdt een gelijk jaarlijks loonbudget aan voor behoud of vervanging en veronderstelt hetzelfde programma, dezelfde prijzen en dezelfde sponsoropbrengst als in de eerste raming. De kolom zonder sponsor trekt zelfs die laatste aanname in. W veronderstelt jaarlijkse herinschrijving onder dezelfde 34 betaalde licenties. De bond draagt uitsluitend bij aan aantoonbare gezamenlijke kosten. Elke nieuwe loonbijdrage is nul. De kolom zonder veldmarge trekt alleen de netto huuropbrengst van geleverde schooluren af en houdt zelfs de gemeten slijtage vast. Er zijn geen sportprijzen, transfers of kapitaalinleg. Zaalhuur, gemeentelijke vraag naar vrije velduren, slijtage en defecten worden ieder jaar opnieuw bepaald door de spelregels. Een club die niet deelneemt kan eigen ruimtes en geschikte trainingsvelden verhuren en draagt haar eigen kosten. Voor de D4-variant ruilt de club voor de begroting van plaats met één D4-club uit hetzelfde land.',
 '',
 'Bedragen in euro. Dit zijn gecumuleerde marges bij regulier onderhoud en personeelsbeleid, exclusief de beginkas. Bij zeven blijven alle doorlopende contracten ten laste van de club. Na expiratie krimpt het loonbudget stapsgewijs tot de kosten van de zeven goedkoopste huidige krachten. Geen vooraf getekende vervangers. In de laatste twee kolommen is volledige renovatie na twintig verouderingen afgetrokken bij regulier beleid en bij vroeg besparen op onderhoud, opleiding en medische zorg. Voor slijtage is de bestaande selectieomvang aangehouden. Een vaste recette bij slechtere voorzieningen kan te optimistisch zijn, vooral bij zuinig onderhoud. Het model stopt de som ook bij een tekort niet en financiert het tekort evenmin. De timing van betalingen, veranderde aanhang, nieuwe rente op roodstand, blessures, onderhandelingen en de bereidheid van vervangers kunnen de uitkomst veranderen. Deze bedragen zijn geen gegarandeerde eindsaldi.',
 '',
 '| Club | W | W zonder sponsor | D4 | Geen programma | W zonder veldmarge | W zeven | Zeven na renovatie | Idem zuinig |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
];
for(const t of home(w)){
 const value=(mode,policy='regulier')=>stress.find(r=>r.id===t.id&&r.modus===mode&&r.beleid===policy);
 const a=value('W');
 strings.push('| '+t.name+' | '+[a.netto_20,a.netto_20_zonder_sponsor,value('D4').netto_20,value('geen').netto_20,
  a.zonder_veldmarge_20,a.zeven_20,a.na_renovatie_zeven,value('W','zuinig').na_renovatie_zeven].map(format).join(' | ')+' |');
}
strings.push('','### Lokale verhuur bij hetzelfde programma','',
 'De gemeente huurt trainingsvelduren voor lessen buiten de eigen training. Een niet-verhuurbaar basisveld, geen vraag of een te laag budget levert geen boeking op. Zaaluren en schooluren zijn twee verschillende overeenkomsten. Onderstaande bedragen zijn opgeteld over twintig ramingsjaren bij regulier onderhoud in de wachtkamer. Het nettobedrag zit al in de verhuuropbrengst.','',
 '| Club | Jaren afname | Velduren | Bruto | Toezicht en gebruik | Netto veld | Zaalhuur |',
 '|---|---:|---:|---:|---:|---:|---:|');
for(const row of stress.filter(r=>r.modus==='W'&&r.beleid==='regulier')){
 strings.push('| '+row.club+' | '+[row.veld_jaren,row.velduren_20,row.gemeente_bruto_20,row.veldkosten_20,row.veld_20,row.zaal_20].map(format).join(' | ')+' |');
}
strings.push('','Volledige cijfers en staat van het stadion staan in duurproef44.csv. Een positief bedrag zonder renovatie geeft nog geen dekking voor de vervangingsinvestering.','');
strings.push('### Verhuizen of blijven bij de werkelijke openingsroodstand',
 '',
 'Alleen clubs waarvoor direct een noodverkoopofferte bestond. De exploitant krijgt het bouwrecht en de club maximaal 3.000 plaatsen. Afkoop is een afzonderlijke vrijwillige betaling uit de vrije kas. De sportparkhuur, lagere capaciteit, verloren verhuur en eventuele latere herbouw blijven voor rekening van de club. Hieronder is de twintigjaarsmarge bij het goedkopere loonbudget en inclusief renovatie van het overgebleven terrein, vóór toevoeging van de eenmalige verkoopkas. Eenmalige bedragen staan apart.',
 '',
 '| Club | Variant | Verkoop | Afkoop | Kas erna | Jaarhuur incl. service | Marge na renovatie | Laagste kas vóór renovatie |',
 '|---|---|---:|---:|---:|---:|---:|---:|');
for(const t of home(w)){
 const cases=stress.filter(r=>r.id===t.id&&r.modus==='W'&&r.beleid!=='zuinig');
 if(cases.length===1)continue;
 for(const r of cases)strings.push('| '+r.club+' | '+r.beleid+' | '+
  [r.verkoop,r.afkoop,r.kas_na,r.huur_sportpark,r.na_renovatie_zeven,r.min_zeven].map(format).join(' | ')+' |');
}
strings.push('');
writeFileSync(out+'/begroting44.md',strings.join('\n'));
const red=entries.filter(x=>x.modus==='deelname'&&x.roodstandrente>0);
console.log({ramingen:entries.length,contractjaren:horizons.length,gevoeligheid:stress.length,
 aangesloten:entries.length,openingsrood:red.length,roodstandrente_per_scenario:red.reduce((n,x)=>n+x.roodstandrente,0)});
