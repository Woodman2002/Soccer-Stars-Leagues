import {voorClubwissels49} from './clubstart49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {openingO42} from './openingO42.mjs';

const {data_clubs:K,core_random:X,world_career:C,world_abroad:B,world_deals:D,world_market:M,world_prices:P,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);

function contact(w,t,p){
 P.follow28(w,t,p,R.plans14(w,t),5);
}
function pending(human=false){
 const w=structuredClone(sample),t=w.teams.c0;
 // Eén historisch dossier, geen ingevuld bod, loon of beslisdag.
 const [p]=openingO42(w,'p12pll9j-0');
 const home=w.teams.c1,away=B.employer42(w,'extSVK');
 contact(w,home,p);contact(w,away,p);
 const q=B.contract42(w,t,null,p),weekly=D.euros17(q.weekly*1.1);
 if(human)assert.ok(M.offer(w,'free',p.id,0,q.years,0,q.role,weekly,{sign28:q.fee}));
 else{
  w.unemployed20={year:w.year};
  assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal:{...q,weekly}},true));
 }
 const due=M.decision42(w,'free',p.id);
 assert.ok(due>w.day);
 return {w,p,t,home,away,due};
}

test('Dezelfde werkelijke bedenktijd voor vrije spelers en hun contacten in beide markten',()=>{
 const decisions=[];
 for(const human of [false,true]){
  const {w,p,home,away,due}=pending(human);
  const copy=JSON.parse(JSON.stringify(w));
  copy.day=due;
  copy.follow28[p.id].extMissing=due;
  P.refresh28(copy);
  assert.ok(copy.follow28[p.id][away.id]>=due);
  assert.deepEqual(D.liveInterest42(copy,copy.teams.c0,p).sort(),[home.id,away.id].sort());
  assert.ok(!Object.hasOwn(copy.follow28[p.id],'extMissing'));
  for(const [club,outside] of [[home,false],[away,true]]){
   const calls=R.responses42(copy,outside);
   assert.deepEqual([...calls.keys()],[club.id]);
   assert.deepEqual(calls.get(club.id),[copy.free.find(x=>x.id===p.id)]);
   // Geen gegevens over de andere bieder of zijn prijs in de uitnodiging.
   assert.equal(calls.get(club.id)[0],copy.free.find(x=>x.id===p.id));
   assert.equal(M.decision42(copy,'free',p.id),due);
  }
  decisions.push(due);
  copy.day++;
  assert.equal(R.responses42(copy).size+R.responses42(copy,true).size,0);
 }
 assert.equal(decisions[0],decisions[1]);
});

test('Een scout zonder interesse, een verlopen contact of een ondeugdelijk bod leidt niet tot een belronde',()=>{
 for(const reason of ['rapport','verlopen','loon','ingetrokken','kas']){
  const {w,p,t,away}=pending();
  if(reason==='rapport'){
   delete w.follow28[p.id][away.id];
   away.eyes29={[p.id]:[w.year,w.day,'free']};
  }
  if(reason==='verlopen')w.follow28[p.id][away.id]=w.day-1;
  if(reason==='loon')w.tenders28[0].deal.weekly=.001;
  if(reason==='ingetrokken')w.tenders28=[];
  if(reason==='kas')t.cash=-1;
  P.refresh28(w);
  if(reason==='verlopen')assert.ok(!Object.hasOwn(w.follow28[p.id],away.id));
  assert.equal(R.responses42(w,true).size,0,reason);
 }
});

test('Een buitenlandse werkgever kan buiten zijn geplande zoektocht reageren, uitsluitend binnen de eigen kas',()=>{
 for(const affordable of [false,true]){
  const {w,p,away,due}=pending();
  w.globe20.nations={nSVK:w.globe20.nations.nSVK};
  const r=X.random(X.hash([w.seed,w.year,w.day,away.id,'scout'].join('/')));
  assert.ok(r()>B.marketPlan42(w,away).search);
  if(!affordable)away.cash=-1;
  const cash=away.cash;
  B.buyers42(w);
  const bids=w.tenders28.filter(x=>x.buyer===away.id&&x.id===p.id);
  assert.equal(bids.length,Number(affordable));
  if(affordable){
   assert.equal(bids[0].due,due);
   assert.ok(M.tender28(w,bids[0]));
   assert.equal(R.responses42(w,true).size,0);
  }
  assert.equal(away.cash,cash);
  assert.ok(w.free.includes(p));
 }
});

for(const start of ['2.46.1','voor clubwissels','actueel'])test(start+' · Een buitenlands scoutoordeel kan echte belangstelling opleveren, zonder extra terugbelronde op de zoekdag',()=>{
 const w=start==='2.46.1'?oudeBeginstand(23901):start==='voor clubwissels'?voorClubwissels49(C,K):structuredClone(sample),[p]=openingO42(w,'p12pll9j-0');
 // Eén historisch vrij dossier. Laat de buitenlandse werkgever zelf
 // scouten, kiezen en bieden, ook met de profs onder contract als optie.
 w.free=[p];
 w.globe20.nations={nBEL:w.globe20.nations.nBEL};
 const away=B.employer42(w,'extBEL'),home=w.teams.c1;
 const players=away.roster.filter(x=>!x.young42).slice(0,4);
 away.roster.splice(0,away.roster.length,...players);
 for(const x of players)Object.assign(x,{power:45,aim:45,mass:45,stamina:45,contract:3});
 away.cash=10000;away.facilities.scouting=0;
 away.eyes29={[p.id]:[w.year,w.day,'free']};
 contact(w,home,p);
 const earlier=start==='voor clubwissels';
 const before=earlier?structuredClone(w):null;
 B.buyers42(w);
 assert.ok(w.follow28[p.id][away.id]>w.day);
 if(start!=='2.46.1'){
  // Dezelfde scout volgt de vrije speler. Bij deze selectie scoort
  // een prof onder contract hoger. De wereldlijst wijzigt de alternatieven.
  const bids=w.crossBids42.filter(x=>x.to===away.id);
  assert.equal(bids.length,1);
  const [bid]=bids;
  assert.deepEqual([bid.from,bid.id,bid.loan,bid.due],earlier?['c54','p1e4l9gx-9',false,2]:['c13','p1dzdulg-9',false,3]);
  if(earlier){
   // De nieuwe prognose voor Walker maakt een koop aantrekkelijker.
   // Alleen de kas halveren geeft wel een huurvoorstel. Zijn verborgen
   // aanleg mag in geen van beide gevallen het voorstel veranderen.
   assert.deepEqual([bid.fee,bid.years],[1896,4]);
   for(const cash of [away.cash,away.cash/2]){
    let first;
    for(const peak of [52,67,95]){
     const copy=structuredClone(before),employer=B.employer42(copy,away.id);
     employer.cash=cash;
     const candidate=copy.teams[bid.from].roster.find(x=>x.id===bid.id);
     candidate.potential=peak;
     assert.equal(R.report9(copy,employer,candidate).potential,66);
     B.buyers42(copy);
     const offers=copy.crossBids42.filter(x=>x.to===away.id);
     assert.equal(offers.length,1);
     const [offer]=offers;
     if(cash===away.cash)assert.deepEqual(offer,bid);
     else assert.deepEqual([offer.id,offer.from,offer.loan,offer.due],[bid.id,bid.from,true,2]);
     first??=offer;
     assert.deepEqual(offer,first);
    }
   }
  }
  assert.ok(bid.due>w.day);
  assert.ok(w.teams[bid.from].roster.some(x=>x.id===bid.id));
  assert.ok(!M.live28(w,p));
  assert.ok(!R.responses42(w).has(home.id));
  w.day++;
  assert.ok(!R.responses42(w).has(home.id));
  return;
 }
 assert.equal(M.live28(w,p)?.buyer.id,away.id);
 const due=M.decision42(w,'free',p.id);
 assert.ok(due>w.day);
 assert.ok(!R.responses42(w).has(home.id));
 const stale=structuredClone(w),prior=structuredClone(stale.tenders28[0]);
 delete prior.searchDay42;
 prior.buyer='c0';prior.deal.weekly=.001;
 stale.tenders28.unshift(prior);
 assert.ok(!M.tender28(stale,prior));
 assert.ok(!R.responses42(stale).has(home.id));
 const copy=structuredClone(w);copy.day++;
 assert.equal(R.responses42(copy).get(home.id)?.[0]?.id,p.id);
 assert.equal(M.decision42(copy,'free',p.id),due);
});
