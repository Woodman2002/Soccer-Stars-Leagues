// Run from the checkout after a release build. This is a set of paired
// thresholds, not a second unobserved long-running calendar.
import assert from 'node:assert/strict';
import {writeFileSync as write} from 'node:fs';
import {id,champion,extend,close,handover,regular,register,games,eur,market,renewOthers,
 C,D,F,G,M,R} from '../tests/oostende27.mjs';
const result={startwaarde:23901};
const club=w=>w.teams[id];
const roster=t=>t.roster.map(p=>({naam:p.name,id:p.id,jaren:p.contract,weekloon:eur(p.week17)}));
function debits(w,t){
 const payable=w.globe20.bills.filter(q=>q.to===t.id&&!q.estate22);
 return {termijnen:payable.map(q=>({jaar:q.year,dag:q.day,bedrag:eur(q.amount)})),
  transfers:eur(t.flows?.signings),investeringen:eur(t.flows?.projects),
  vaste_ontvangsten_inclusief_verhuur:eur(t.flows?.fixed11),betaald_door_sponsor:eur(t.flows?.sponsor20),
  bank:eur(t.flows?.finance20),aflossing:eur(t.flows?.principal20)};
}
function row(w,t=club(w)){
 const a=F.settlement(w,t),q=F.budgetForecast(w,t),plan=R.registration43(w,t);
 return {club:t.name,trainer_bevoegd:D.controls42(w,t),jaar:w.year,dag:w.day,klasse:t.division+1,kas:eur(t.cash),schuld:eur(t.debt20),
  lonen_open:eur(t.playerDue11)+eur(t.salaryDue22),spelers:t.roster.length,controle:plan.year,tekort:plan.missing,
  ingeschreven:w.registered42===w.year?!t.pending22:null,duels:games(w,t).filter(f=>!['friendly','intl'].includes(f.type)).length,
  rechten:eur(a.rights),verhuur:eur(a.venue42),exploitatie:eur(a.operating),onderhoud:eur(a.maintenance),
  staf:eur(F.staffCost45(w,t)),licentie:eur(-t.flows?.licence9),loon_geraamd:eur(q.payroll),
  loon_betaald:eur(t.flows?.playerPaid11),trainer_betaald:eur(t.flows?.coachPaid11),
  schuldendienst:eur(F.debt10(w,t).service),tekengeld:eur(t.flows?.fees),
  ...debits(w,t),raming:eur(q.closing),besluit:t.licence?.action||'geen'};
}
const trace=(key,value)=>{result[key]=value;console.error(key,JSON.stringify(value).slice(0,134))};
function save(){
 if(process.argv[2])write(process.argv[2],JSON.stringify(result,null,2)+'\n');
}
function replies(w){M.settleOffers(w);M.resolve28(w);M.resolve28(w,true)}
function offer(w,t){
 assert.ok(D.controls42(w,t)&&!w.unemployed20);
 const choices=w.free.filter(p=>!(p.injuredUntil>17||p.suspended20>17)).map(p=>({
  p,q:D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{})
 })).filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly);
 const item=choices.find(({p,q})=>M.offer(w,'free',p.id,0,q.years,0,q.role,q.weekly,{today14:true,sign28:q.fee}));
 if(!item)return;
 const {p,q}=item;
 replies(w);
 const pending=w.offers.find(x=>x.id===p.id);
 return {dag:w.day,speler:p.name,id:p.id,loon:eur(q.weekly),tekengeld:eur(q.fee),
  beslissing:pending?.due,meteen:t.roster.includes(p)};
}
const source=champion();
trace('kampioen',{duels:games(source,club(source)).filter(f=>f.type==='wait').map(f=>[f.day,f.h,f.a,...f.sc]),
 inschrijving:row(source),selectie:roster(club(source))});
const ai=structuredClone(source);
handover(ai);M.finalReview42(ai,club(ai));
trace('slotronde_bestuur',{inschrijving:row(ai),selectie:roster(club(ai))});
assert.equal(R.registration43(ai,club(ai)).missing,0);
const missed=structuredClone(source),timely=structuredClone(source);
trace('slotronde_gebruiker',extend(timely));
for(const w of [missed,timely]){
 close(w);
 const t=club(w),chosen=w===timely;
 const start=row(w);
 trace(chosen?'afrekening_verlengd':'afrekening_bespaard',{kas:eur(t.ledger.closing),
  speler:eur(t.ledger.payroll),trainer:eur(t.ledger.coachPaid11),nog_te_betalen:start.lonen_open,
  tekengeld:eur(t.ledger.fees),rest:eur(t.ledger.other)});
 assert.equal(start.lonen_open,0);assert.equal(start.kas,eur(t.ledger.closing));
 assert.equal(start.klasse,4);
 for(let d=1;d<=17;d++)regular(w,d);
 const last=row(w);
 assert.equal(last.tekort,Number(!chosen));
 if(!chosen){
  for(const mode of ['trainer','bestuur']){
   const z=structuredClone(w),a=club(z),orders=[],previous=roster(a);
   if(mode==='bestuur')handover(z);
   const basis=row(z);assert.deepEqual(basis,{...last,trainer_bevoegd:mode==='trainer'});
   market(z);
   if(mode==='trainer')for(let i=0;i<z.free.length&&R.registration43(z,a).missing;i++){
    const order=offer(z,a);if(!order)break;
    orders.push(order);
   }
   M.resolve28(z);M.resolve28(z,true);
   const at=row(z);
   register(z);
   for(let d=18;d<=20;d++)regular(z,d);
   const next=row(z),newPlayers=roster(a).filter(p=>!previous.some(x=>x.id===p.id));
   trace('laatste_dag_'+mode,{basis,orders,markt:at,nieuwe_spelers:newPlayers,loonronde:next});
   assert.equal(at.tekort,0);assert.ok(next.ingeschreven&&next.duels>0);
  }
 }
 register(w);
 for(let d=18;d<=20;d++)regular(w,d);
 const after=row(w);
 assert.equal(after.ingeschreven,chosen);assert.equal(after.duels>0,chosen);
 assert.ok(chosen?after.rechten>0:!after.rechten);
 trace(chosen?'voorbereid':'gemist',{start,laatste_dag:last,loonronde:after});
}
assert.equal(result.afrekening_bespaard.kas-result.afrekening_verlengd.kas,result.slotronde_gebruiker.tekengeld);
assert.equal(result.voorbereid.loonronde.loon_betaald-result.gemist.loonronde.loon_betaald,6*result.slotronde_gebruiker.weekloon);
save();
for(let d=21;d<=172;d++)regular(missed,d);
const b=club(missed);
assert.equal(F.settlement(missed,b).rights,0);
const oldWages=roster(b).reduce((s,p)=>s+52*p.weekloon,0);
assert.equal(eur(b.flows.playerPaid11),oldWages);
renewOthers(missed);close(missed);
const old=club(missed).ledger;
trace('jaar_zonder_duels',{begin:eur(old.opening),loon:eur(old.payroll),trainer:eur(old.coachPaid11),
 rechten:eur(old.rights),verhuur:eur(old.venue42),onderhoud:eur(old.maintenance),exploitatie:eur(old.operating),
 licentie:eur(-old.licence9),verkoop:eur(old.liquidation),eind:eur(old.closing),
 zonder_verkoop_bij_gelijke_overige_posten:eur(old.closing-old.liquidation),volgende_start:row(missed)});
assert.equal(oldWages,eur(old.payroll));
assert.equal(eur(old.other),0);assert.equal(eur(old.rights),0);
assert.equal(eur(old.opening+old.venue42+old.liquidation-old.payroll-old.coachPaid11-old.maintenance-old.operating+old.licence9),eur(old.closing));
assert.equal(row(missed).spelers,2);
assert.equal(R.registration43(missed,club(missed)).missing,3);
save();
// Same opening, no offers. The deadline must not waive an expired deal.
const passive=structuredClone(missed);
for(let d=1;d<=17;d++)regular(passive,d);
register(passive);trace('weer_te_laat',row(passive));
assert.ok(club(passive).pending22&&games(passive,club(passive)).length===0);
function early(w,dates){
 const t=club(w),orders=[],present=roster(t),booked=new Set();
 const accepted=[];
 for(let d=1;d<=17;d++){
  regular(w,d);
  if(dates.includes(d))market(w);
  replies(w);
  if(!w.unemployed20&&d<=10&&w.offers.length<Math.min(R.registration43(w,t).missing,3)){
   const order=offer(w,t);if(order)orders.push(order);
  }
  for(const p of roster(t))if(!present.some(a=>a.id===p.id)&&!booked.has(p.id)){
   booked.add(p.id);accepted.push({...p,dag:d});
  }
 }
 const last=row(w);
 register(w);
 return {oorspronkelijk:present,biedingen:orders,getekend:accepted,gereed:last,besluit:row(w)};
}
const dates=[1,4,8,12,16,17];
const recover=early(missed,dates);
trace('herstel',recover);
assert.ok(recover.besluit.ingeschreven&&recover.gereed.tekort===0);
assert.ok(recover.getekend.every(q=>recover.biedingen.some(o=>o.id===q.id&&q.weekloon===o.loon)));
assert.equal(recover.getekend.length,3);assert.equal(recover.besluit.spelers,5);
assert.equal(recover.besluit.tekengeld,recover.biedingen.filter(b=>recover.getekend.some(x=>x.id===b.id)).reduce((s,x)=>s+x.tekengeld,0));
assert.deepEqual(recover.besluit.termijnen,[]);
assert.equal(recover.besluit.transfers+recover.besluit.schuldendienst+recover.besluit.lonen_open,0);
save();
const active=club(missed);
let stadium;
for(let d=18;d<=172;d++){
 regular(missed,d);
 for(const f of games(missed,active).filter(f=>f.day===d&&!f.sc))C.simulateFixture(missed,f);
 if(d===20)stadium=structuredClone(missed);
}
const actual=games(missed,active).map(f=>({dag:f.day,soort:f.type,score:f.sc,reglementair:!!f.forfeit14}));
renewOthers(missed);close(missed);
const final=active.ledger;
assert.equal(eur(final.other),0);
assert.equal(eur(final.payroll),recover.gereed.loon_geraamd);
assert.equal(eur(final.maintenance),recover.besluit.onderhoud);
assert.equal(eur(final.fees),recover.gereed.tekengeld);
assert.equal(eur(final.liquidation),0);assert.ok(final.closing>0);
assert.equal(active.division,4);
assert.ok(actual.every(g=>g.score&&!g.reglementair));
trace('na_herstel',{duels:actual,oude_klasse:final.division+1,opening:eur(final.opening),slot:eur(final.closing),
 salarissen:eur(final.payroll),rechten:eur(final.rights),entree:eur(final.gate),prijzen:eur(final.prizes),
 afstoting:eur(final.liquidation),aankopen:eur(final.signings),schuld:eur(active.debt20),
 weekloon:recover.oorspronkelijk.concat(recover.getekend).reduce((s,p)=>s+p.weekloon,0),
 sponsor:eur(final.sponsor20),horeca:eur(final.catering37),winkel:eur(final.merch9),
 inkoop:eur(-final.goods9),wedstrijdkosten:eur(-final.event9),
 bondsdiensten:eur(final.relief42),beheer:eur(final.groundCare46),loonsteun:eur(final.wageAid42),
 tekengeld:eur(final.fees),overig:eur(final.other),trainer:eur(final.coachPaid11),
 verhuur:eur(final.venue42),licentie:eur(-final.licence9),exploitatie:eur(final.operating),
 onderhoud:eur(final.maintenance),investeringen:eur(final.projects),staf:eur(final.staff20),
 openingsplan:row(missed)});
save();
// End of the trainer contract is a real transfer of authority. The
// club's own board handles this registration during unemployment.
assert.ok(missed.unemployed20&&!D.controls42(missed,active));
const repeat=early(missed,dates);
assert.equal(repeat.biedingen.length,0);
assert.ok(repeat.besluit.ingeschreven&&repeat.gereed.tekort===0);
for(let d=18;d<=20;d++)regular(missed,d);
const payroll=row(missed);
assert.equal(payroll.lonen_open,0);assert.ok(payroll.kas>0&&payroll.spelers>=5);
assert.equal(payroll.kas,eur(final.closing)+payroll.vaste_ontvangsten_inclusief_verhuur+payroll.betaald_door_sponsor-
 payroll.licentie-payroll.loon_betaald-payroll.trainer_betaald-payroll.tekengeld-payroll.transfers-payroll.investeringen);
trace('volgende_inschrijving',{...repeat,loonronde:payroll});
save();

// Compare the actual day-20 investment desk with keeping the operator
// contract. The first payroll, signings and gate are the same in both.
const visitor=club(stadium),terms=G.serviceTerms44(stadium,visitor);
assert.ok(terms&&!terms.reason);
const before=row(stadium);G.considerBuilding(stadium,visitor);
const after=row(stadium);
for(let d=21;d<=172;d++){
 regular(stadium,d);
 if(d===91)G.considerBuilding(stadium,visitor);
}
renewOthers(stadium);close(stadium);
const alternative=visitor.ledger;
trace('stadionservice',{
 dag:20,kosten:eur(terms.fee),jaarbesparing:eur(terms.saving),restjaar:eur(terms.remaining),huur:eur(terms.rent),
 voor:before.kas,na:after.kas,exploitatie:eur(alternative.operating),onderhoud:eur(alternative.maintenance),
 afkoop:eur(alternative.serviceExit44),overige_investeringen:eur(alternative.projects),
 jaarultimo:eur(alternative.closing),volgend_jaar_onderhoud:row(stadium).onderhoud,
 gelijk_loon:eur(alternative.payroll)===eur(final.payroll),gelijk_entree:eur(alternative.gate)===eur(final.gate)
});
assert.equal(before.kas-after.kas,eur(terms.fee));
assert.equal(eur(alternative.serviceExit44),eur(terms.fee));
assert.equal(eur(final.maintenance-alternative.maintenance),eur(terms.remaining));
assert.equal(eur(final.closing-alternative.closing),eur(terms.fee-terms.remaining));
assert.equal(eur(final.maintenance)-row(stadium).onderhoud,eur(terms.saving));
assert.equal(eur(alternative.other),0);assert.equal(eur(alternative.payroll),eur(final.payroll));
assert.equal(eur(alternative.gate),eur(final.gate));
save();
