import {oudeBeginstand} from './beginstand.mjs';
// Dezelfde oorspronkelijke vrije speler, inclusief de oude biedingen van €177 en €189.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_market:M,world_recruitment:R}=await engine();

const sample=oudeBeginstand(23901);

// Dezelfde speler en echte biedingen uit de openingswereld. Go Ahead en
// de Belgische werkgever krijgen dezelfde vraag en hetzelfde openingsbod.
function market(id,mode='gewoon',{scouting,opening=id==='extBEL'?.190:.175}={}){
 const w=structuredClone(sample),p=w.free.find(x=>x.id==='p9mhvyv-0');
 assert.equal(p.name,'Seppe Vandenberghe');
 const buyer=w.teams[id]||B.employer42(w,id),rival=w.teams.c22;
 assert.equal(rival.name,'Willem II');
 if(scouting!=null)buyer.facilities.scouting=scouting;
 const bids=[buyer,rival].map(t=>{
  const q=B.contract42(w,t,null,p,3);
  assert.ok(q.willing);
  const deal=D.bid42(w,t,p,q,R.report9(w,t,p));
  assert.ok(deal);
  return {seller:null,p,fee:0,deal};
 });
 // Verify the new opening independently, then replay the earlier actual
 // offers. Once received, offers need not be multiples of the new step.
 assert.deepEqual(bids.map(x=>x.deal.weekly),[opening,.190]);
 bids[0].deal.weekly=.177;
 bids[1].deal.weekly=.189;
 const higher={duur:.240,limiet:.209,boven:.210,oud:.202,dichtbij:.184}[mode];
 if(higher)bids[1].deal.weekly=higher;
 if(mode==='premie')bids[1].deal.fee+=1;
 for(const [i,t] of [buyer,rival].entries()){
  assert.ok(M.hold28(w,t,bids[i],true,[buyer.id,rival.id]));
 }
 const [first,other]=w.tenders28;
 assert.deepEqual(w.tenders28.map(x=>[x.buyer,x.id,x.due]),[[id,p.id,2],[rival.id,p.id,2]]);
 assert.ok(M.tender28(w,first)&&M.tender28(w,other));
 w.day=1;
 M.resolve28(w,true);
 assert.equal(w.moves,0);assert.ok(w.free.includes(p));
 assert.equal(first.deal.weekly,.177);
 w.day=2;
 assert.equal(M.live28(w,p).buyer,rival);
 const offer=M.tender28(w,first),agent=D.agent28(w,buyer,p);
 assert.ok(offer&&agent.firm>agent.patience);
 // The ceiling uses the current personal demand, never our opening bid.
 const d=first.deal;
 const demand=D.negotiate20(w,buyer,p,D.proposal(w,buyer,p,null,d.years,d.role,'standalone'),{...d.options20,sign28:d.fee});
 const report=R.report9(w,buyer,p),cap=D.opening42(w,buyer,report,demand.weekly).ceiling;
 // Onafhankelijk vastgesteld omslagpunt voor de persoonlijke voorwaarden.
 // Vergelijk de echte pakketten, ook het bod één euro onder de tegenvraag.
 const preferred=mode==='voorkeur';
 const ask={gewoon:.190,duur:.241,limiet:.210,boven:.211,oud:.203,dichtbij:.185,premie:.196,voorkeur:.189}[mode];
 const price=weekly=>M.tender28(w,{...first,deal:{...first.deal,weekly}});
 const score=M.tender28(w,other).score;
 const below=price(Math.round(ask*1000-1)/1000);
 assert.equal(M.tie42(w,p,buyer,rival),preferred);
 if(mode==='premie'||preferred)assert.ok(below.score<score);
 else assert.equal(below.score,score);
 if(preferred)assert.equal(price(ask).score,score);
 else assert.ok(price(ask).score>score);
 if(mode!=='limiet'&&mode!=='boven')assert.equal(ask>cap,mode==='duur');
 return {w,p,buyer,rival,first,other,ask,price,report,cap};
}

function settle({w,p,buyer,rival,first,other},winner,weekly){
 const loser=buyer===winner?rival:buyer;
 const before=loser.cash,fee=winner===buyer?first.deal.fee:other.deal.fee;
 const cash=winner.cash;
 assert.ok(fee>0);
 M.resolve28(w,true);M.resolve28(w,true);
 assert.equal(w.moves,1);assert.equal(w.tenders28.length,0);
 assert.equal(p.mood17.club,winner.id);assert.equal(p.week17,weekly);
 assert.equal(winner.roster.filter(x=>x.id===p.id).length,1);
 assert.ok(!loser.roster.includes(p)&&!w.free.includes(p));
 assert.equal(loser.cash,before);
 assert.equal(Math.round((cash-winner.cash)*1000),fee*1000);
}

for(const [id,title] of [['c8','Go Ahead Eagles'],['extBEL','Een werkgever buiten de acht landen']]){
 test(title+' kan de beslissende persoonlijke tegenvraag voor een vrije speler beantwoorden',()=>{
  const x=market(id,id==='c8'?'dichtbij':'gewoon');
  settle(x,x.buyer,x.ask);
  assert.equal(x.first.deal.weekly,x.ask);
  assert.equal(x.other.deal.weekly,id==='c8'?.184:.189);
 });
}

test('Een externe werkgever laat de vrije speler gaan boven zijn eigen loongrens',()=>{
 const x=market('extBEL','duur');
 settle(x,x.rival,.240);
 assert.equal(x.first.deal.weekly,.177);
});

test('Als het tekengeld ontbreekt valt het externe bod af, ook bij een haalbare tegenvraag',()=>{
 const x=market('extBEL');
 x.buyer.cash=0;
 assert.ok(!M.tender28(x.w,x.first));
 assert.ok(!x.price(x.ask));
 settle(x,x.rival,.189);
 assert.equal(x.first.deal.weekly,.177);
});

test('Bij voorkeur voor Lommel voldoet €189 en de speler vraagt de eerste passende loonstap',()=>{
 const x=market('c222','voorkeur');
 assert.equal(x.ask,.189);
 settle(x,x.buyer,.190);
 assert.equal(x.first.deal.weekly,.190);
});

test('Een hogere premie verschuift de tegenvraag zonder dat de andere club die premie hoeft te kennen',()=>{
 const x=market('extBEL','premie');
 assert.equal(x.other.deal.fee,2);
 assert.equal(x.first.deal.fee,1);
 assert.equal(x.ask,.196);
 settle(x,x.buyer,.200);
 assert.equal(x.first.deal.weekly,.200);
});

test('Gelijke pakketten bij een persoonlijke loongrens van €210. Eén euro verschil bepaalt de uitkomst',()=>{
 const old=market('extBEL','oud');
 assert.equal(old.ask,.203);
 settle(old,old.buyer,.205);
 // Eén niveau minder scouting levert hier de vroegere projectie 37 op.
 // In de ongewijzigde beginstand gebruikt de scout nu zijn eigen waarneming.
 for(const [scouting,confidence,potential,cap] of [[6,74,37,.210],[undefined,79,38,.211]]){
  const a=market('extBEL','limiet',{scouting});
  const b=market('extBEL','boven',{scouting});
  assert.equal(a.buyer.facilities.scouting,scouting??7);
  const {power,aim,mass,stamina}=a.report;
  assert.deepEqual([power,aim,mass,stamina],[37,52,39,37]);
  assert.deepEqual([a.report.confidence,a.report.potential],[confidence,potential]);
  assert.deepEqual(a.report,b.report);
  assert.deepEqual([a.cap,b.cap],[cap,cap]);
  // De laagste winnende hele euro verschilt van de werkelijke loonstap.
  assert.deepEqual([a.ask,b.ask],[.210,.211]);
  settle(a,a.buyer,.210);
  assert.equal(a.first.deal.weekly,.210);
  settle(b,b.rival,.210);
  assert.equal(b.first.deal.weekly,.177);
 }
});

test('Dezelfde vraag van €210 of €215 valt buiten of binnen de waardering van de werkgever',()=>{
 // Geen kunstmatig plafond. Alleen het niveau van de scout verandert.
 const low=market('extBEL','limiet',{scouting:4});
 assert.deepEqual([low.ask,low.cap],[.210,.209]);
 settle(low,low.rival,.209);
 assert.equal(low.first.deal.weekly,.177);
 const high=market('extBEL','boven',{scouting:1,opening:.195});
 assert.deepEqual([high.ask,high.cap],[.211,.217]);
 settle(high,high.buyer,.215);
 assert.equal(high.first.deal.weekly,.215);
});

test('Trainer en eigenaar kunnen dezelfde persoonlijke tegenvraag beantwoorden zonder inzage in de concurrerende voorwaarden',()=>{
 for(const owner of [false,true])for(const premium of [false,true]){
  const w=structuredClone(sample),p=w.free.find(x=>x.id==='p9mhvyv-0'),rival=w.teams.c22,t=w.teams.c8;
  if(owner)w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
  else w.club=t.id;
  const desk=()=>owner?D.office42(w,t):w;
  const quote=c=>D.bid42(w,c,p,B.contract42(w,c,null,p,3),R.report9(w,c,p));
  const other=quote(rival),first=quote(t),clubs=[t.id,rival.id],before=[t.cash,rival.cash];
  if(premium)other.fee+=1;
  assert.ok(M.hold28(w,rival,{p,seller:null,fee:0,deal:other},true,clubs));
  assert.ok(M.offer(desk(),'free',p.id,0,first.years,0,first.role,first.weekly,{...first.options20,sign28:first.fee},clubs));
  w.day=2;
  const active=desk();
  M.settleOffers(active);
  const [reply]=active.offers;
  assert.equal(reply.state,'counter');
  assert.deepEqual(reply.rival,{id:rival.id});
  assert.equal(reply.personal17,premium?.200:.195);
  assert.equal(reply.week17,.175);
  assert.deepEqual([t.cash,rival.cash],before);
  assert.ok(M.acceptCounter(active,p.id));
  assert.equal(M.acceptCounter(active,p.id),false);
  assert.equal(w.moves,1);
  assert.equal(p.mood17.club,t.id);
  assert.equal(p.week17,reply.personal17);
  assert.deepEqual([t.cash,rival.cash],[before[0]-first.fee,before[1]]);
 }
});
