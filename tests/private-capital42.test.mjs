import {voorDuurEnClubs49} from './clubstart49.mjs';
import {oudeBeginstand,fondsenBeginstand} from './beginstand.mjs';
// De oorspronkelijke dividendruimte is nodig voor de proef met €52.000 lokale herinleg. De nieuwe opening rekent ook een fractie af.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {data_clubs:K,world_career:C,world_finance:F,world_deals:D,world_coach_finance:I,world_facilities:G,world_market:M}=await engine();
const sample=C.createWorld(null,123);
const wallet=(w,t)=>w.owner21?.investors34?.[t.id]||0;
const total=(w,t)=>F.round9(t.cash+wallet(w,t)+(w.owner21?.market42||0)+w.private21.cash);
function profitable(w=structuredClone(sample)){
 const t=w.teams.c1;
 // Controlled previous year. Prevent a change in natural opening earnings
 // from confounding the split between private and club accounts.
 Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
 w.year=2;w.day=1;t.ledger={year:1,balance9:{profit:200}};
 return {w,t};
}
test('Eigen middelen ontstaan pas na betaling. Dividend, marktfonds en kas sluiten tot op de euro',()=>{
 const {w,t}=profitable(oudeBeginstand(123,null)),sum=total(w,t),cash=t.cash;
 assert.equal(D.shareQuote22(w,t,5).investor.cash,0);
 assert.equal(wallet(w,t),0);
 assert.equal(D.invest42(w,t,1,true),false);
 D.shareholderDay42(w,structuredClone(t));
 assert.equal(total(w,t),sum);
 D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-130);
 assert.equal(t.cash,F.round9(cash-130));
 assert.equal(wallet(w,t),52);
 assert.equal(w.owner21.market42,78);
 assert.equal(F.snapshot9(w,t).profit,0);
 D.shareholderDay42(w,t);
 assert.equal(total(w,t),sum);
 assert.equal(wallet(w,t),52);
 assert.equal(D.invest42(w,t,53,true),false);
 assert.equal(D.invest42(w,t,52,true),true);
 assert.equal(wallet(w,t),0);
 assert.equal(t.flows.ownerCapital21,52);
 assert.equal(F.snapshot9(w,t).profit,0);
 assert.equal(D.invest42(w,t,1,true),false);
 assert.equal(D.invest42(w,w.teams.c19,1,true),false);
 assert.equal(total(w,t),sum);
 const saved=JSON.parse(JSON.stringify(w));
 assert.ok(I.validate(saved));
 assert.equal(D.shareQuote22(saved,saved.teams.c1,1).investor.cash,0);
 saved.owner21.market42=-1;
 assert.equal(I.validate(saved),false);
});
test('Dividend bij lagere loonruimte laat de niet herbelegde €200 op naam van de aandeelhouders staan',()=>{
 const {w,t}=profitable(fondsenBeginstand()),sum=total(w,t),cash=t.cash;
 D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-63);
 assert.equal(t.cash,F.round9(cash-63));
 assert.equal(wallet(w,t),25.2);
 assert.equal(w.owner21.market42,37.8);
 assert.equal(w.owner21.origins44[t.country],37.8);
 assert.equal(D.invest42(w,t,26,true),false);
 assert.equal(D.invest42(w,t,25,true),true);
 assert.equal(wallet(w,t),.2);
 assert.equal(t.flows.ownerCapital21,25);
 assert.equal(total(w,t),sum);
 assert.ok(I.validate(JSON.parse(JSON.stringify(w))));
});
test('De huidige dividendruimte van € 17.692 begrenst de uitkering tot € 11.000',()=>{
 const {w,t}=profitable(),sum=total(w,t),cash=t.cash;
 const {prudent29,payroll,maintenance}=F.budgetForecast(w,t);
 assert.equal(cash,3796.452);
 assert.equal(F.round9(Math.min(cash,prudent29)-payroll/2-maintenance),17.692);
 D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-11);
 assert.equal(t.cash,F.round9(cash-11));
 assert.equal(wallet(w,t),4.4);
 assert.equal(w.owner21.market42,6.6);
 assert.equal(total(w,t),sum);
 assert.ok(I.validate(JSON.parse(JSON.stringify(w))));
});
test('Lagere kas bij een nieuwe loopbaan houdt het dividend tegen ondanks dezelfde eerdere winst',()=>{
 const {w,t}=profitable(voorDuurEnClubs49(C,F,K,null,123)),sum=total(w,t),cash=t.cash;
 const room=()=>{
  const {prudent29,payroll,maintenance}=F.budgetForecast(w,t);
  assert.equal(F.dueNow42(w,t),0);
  return Math.min(t.cash,prudent29)-payroll/2-maintenance;
 };
 assert.equal(F.round9(room()),-442.437);
 D.shareholderDay42(w,t);
 assert.ok(!t.flows.dividend21);
 assert.equal(t.cash,cash);
 assert.equal(wallet(w,t),0);
 assert.equal(F.privateRoom42(w,t),0);
 assert.equal(total(w,t),sum);
 // Same current contracts and profit, now with extra retained cash.
 // The existing payroll and maintenance still limit distributions.
 t.cash=F.round9(cash+500);
 const available=room();
 assert.ok(available>2&&available<t.ledger.balance9.profit);
 const payout=Math.floor(Math.floor(available)*.65+1e-8);
 D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-payout);
 assert.equal(wallet(w,t),F.round9(payout*.4));
 assert.equal(w.owner21.market42,F.round9(payout*.6));
 assert.equal(total(w,t),F.round9(sum+500));
 assert.ok(I.validate(JSON.parse(JSON.stringify(w))));
});
test('Geen dividend bij schuld, verlies, gebrek aan dekking of ledenbezit',()=>{
 for(const condition of [{debt20:1},{playerDue11:1},{owner20:'Ledenvereniging'},{ledger:{year:1,balance9:{profit:-1}}},{cash:1}]){
  const {w,t}=profitable(fondsenBeginstand());
  Object.assign(t,condition);
  D.shareholderDay42(w,t);
  assert.equal(wallet(w,t),0);
  assert.ok(!t.flows.dividend21);
 }
});
test('Een externe meerderheid kan acute achterstanden werkelijk betalen en haar inleg verliezen',()=>{
 const {w,t}=profitable(fondsenBeginstand());
 D.shareholderDay42(w,t);
 w.day=7;t.cash=-1;t.playerDue11=5;
 const initial=wallet(w,t),sum=total(w,t);
 assert.equal(initial,25.2);
 assert.equal(F.privateRoom42(w,t),6);
 assert.ok(F.bridge42(w,t));
 assert.equal(t.cash,0);assert.equal(t.playerDue11,0);
 assert.equal(t.flows.playerPaid11,5);assert.equal(t.flows.ownerCapital21,6);
 assert.equal(wallet(w,t),initial-6);
 assert.equal(total(w,t)+5,sum);
 assert.equal(F.bridge42(w,t),false);
 w.day=14;t.cash=-1000000;
 assert.equal(F.bridge42(w,t),false);
 assert.equal(wallet(w,t),initial-6);
 const outside=w.owner21.market42;
 t.licence={action:'bankrupt'};
 D.ownerYear21(w,t,null);D.ownerYear21(w,t,null);
 assert.equal(wallet(w,t),0);
 assert.equal(w.owner21.market42,outside+initial-6);
 assert.equal(t.cash,-1000000);
});
test('Verkoop en aanvullende storting gebruiken verschillende rekeningen. De koopsom krijgt geen tweede leven',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 const ask=D.shareQuote22(w,t,100).ask;
 D.payPrivate21(w,ask+50,'Spaartegoed voor de proef');
 const sum=total(w,t);
 D.tradeOwner21(w,t,100,ask);
 assert.equal(w.private21.cash,50);assert.equal(wallet(w,t),ask);
 assert.equal(F.privateRoom42(w,t),0);
 assert.equal(D.invest42(w,t,1,true),false);
 D.ownerFund21(w,t,'inject',51);
 assert.equal(w.private21.cash,50);
 D.ownerFund21(w,t,'inject',50);
 assert.equal(w.private21.cash,0);
 assert.equal(t.flows.ownerCapital21,50);
 assert.equal(total(w,t),sum);
 w.year++;
 const q=D.takeover42(w,t);
 assert.ok(q.sale>0&&q.sale<=ask);
 assert.deepEqual(D.takeover42(w,t),q);
 const cash=t.cash;
 D.sellControl42(w,t,q.sale);
 D.sellControl42(w,t,q.sale);
 assert.equal(t.cash,cash);
 assert.equal(w.private21.cash,q.sale);
 assert.equal(wallet(w,t),ask-q.sale);
 assert.equal(total(w,t),sum);
});
test('Een concreet project kan met spaargeld van aandeelhouders doorgaan. De club betaalt het hele project',()=>{
 for(const capital of [0,500]){
  const w=structuredClone(sample),t=w.teams.c5;
  w.year=2;w.day=20;t.cash=1293;
  t.ledger={year:1,gate:t.cash*.7};
  for(const p of t.roster)p.week17*=.55;
  D.owner21(w).investors34={[t.id]:capital};
  const prior=total(w,t);
  G.considerBuilding(w,t);G.considerBuilding(w,t);
  if(!capital){assert.equal(G.jobs(t).length,0);continue}
  const jobs=G.jobs(t);
  assert.equal(jobs.length,1);assert.equal(jobs[0].kind,'medical');
  assert.equal(jobs[0].cost,t.flows.projects);
  assert.ok(t.flows.ownerCapital21>0&&t.flows.ownerCapital21<=capital);
  assert.equal(wallet(w,t),capital-t.flows.ownerCapital21);
  assert.equal(total(w,t)+jobs[0].cost,prior);
  assert.equal(t.cash,1293+t.flows.ownerCapital21-jobs[0].cost);
  assert.ok(G.committed(w,t,true)>0);
 }
});
test('Bedragen uit de wedstrijdbundel staan in Nederlandse euro-opmaak met centen',()=>{
 assert.equal(M.cash(1234.56789),'€ 1.234.567,89');
 assert.equal(M.cash(0),'€ 0');
});

test('Een opgericht team kan een echte koper vinden uit eerder uitgekeerd dividend van andere clubs',()=>{
 const w=C.createWorld('c0',23901);
 D.payPrivate21(w,10000,'Voorafgaand dienstverband','c1');
 D.foundOwner21(w,{name:'Sport & Staal',place:'Alkmaar',stadium:'Sterrenpark',country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'});
 const club=w.teams[w.owner21.active],source=w.teams.c1;
 // Keep this shareholder’s original distributable resources.
 source.cash=6510.042;
 const bank=club.cash;
 w.year=2;w.day=1;
 assert.equal(D.takeover42(w,club).sale,0);
 source.owner20='Lokale aandeelhouders';
 Object.assign(source.board20,{business:1,investment:.4,growth:.1,finance:.8});
 source.ledger={year:1,balance9:{profit:200}};
 const sum=total(w,source);
 D.shareholderDay42(w,source);
 const local=wallet(w,source),offer=D.takeover42(w,club);
 assert.equal(offer.sale,78);
 D.sellControl42(w,club,offer.sale);
 assert.equal(club.cash,bank);
 assert.equal(w.owner21.active,null);
 assert.equal(w.owner21.market42,0);
 assert.equal(wallet(w,source),local);
 assert.equal(total(w,source),sum);
});
