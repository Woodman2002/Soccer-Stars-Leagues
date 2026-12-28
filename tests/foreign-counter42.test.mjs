import {oudeBeginstand} from './beginstand.mjs';
// De oorspronkelijke vrije speler en zijn grens van €203 horen bij dezelfde biedende clubs.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_market:M,world_recruitment:R}=await engine();

const sample=oudeBeginstand(23901);

// Dezelfde speler en echte biedingen uit de openingswereld. Go Ahead en
// de Belgische werkgever krijgen dezelfde vraag en hetzelfde openingsbod.
function market(id,mode='gewoon'){
 const w=structuredClone(sample),p=w.free.find(x=>x.id==='p9mhvyv-0');
 assert.equal(p.name,'Seppe Vandenberghe');
 const buyer=w.teams[id]||B.employer42(w,id),rival=w.teams.c22;
 assert.equal(rival.name,'Willem II');
 const bids=[buyer,rival].map(t=>{
  const q=B.contract42(w,t,null,p,3);
  assert.ok(q.willing);
  const deal=D.bid42(w,t,p,q,R.report9(w,t,p));
  assert.ok(deal);
  return {seller:null,p,fee:0,deal};
 });
 assert.deepEqual(bids.map(x=>x.deal.weekly),[.177,.189]);
 const higher={duur:.240,limiet:.202,boven:.203}[mode];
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
 const cap=D.opening42(w,buyer,R.report9(w,buyer,p),offer.best.deal.weekly).ceiling;
 // Onafhankelijk vastgesteld omslagpunt voor de persoonlijke voorwaarden.
 // Vergelijk de echte pakketten, ook het bod één euro onder de tegenvraag.
 const preferred=mode==='voorkeur',expensive=['duur','boven'].includes(mode);
 const ask={gewoon:.190,duur:.241,limiet:.203,boven:.204,premie:.196,voorkeur:.189}[mode];
 const price=weekly=>M.tender28(w,{...first,deal:{...first.deal,weekly}});
 const score=M.tender28(w,other).score;
 const below=price(Math.round(ask*1000-1)/1000);
 assert.equal(M.tie42(w,p,buyer,rival),preferred);
 if(mode==='premie'||preferred)assert.ok(below.score<score);
 else assert.equal(below.score,score);
 if(preferred)assert.equal(price(ask).score,score);
 else assert.ok(price(ask).score>score);
 if(mode==='limiet'||mode==='boven')assert.equal(cap,.203);
 assert.equal(ask>cap,expensive);
 return {w,p,buyer,rival,first,other,ask,price};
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
  const x=market(id);
  settle(x,x.buyer,x.ask);
  assert.equal(x.first.deal.weekly,x.ask);
  assert.equal(x.other.deal.weekly,.189);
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

test('Bij gelijke voorkeur voor het pakket en voordeel voor Lommel vraagt hij geen euro te veel',()=>{
 const x=market('c222','voorkeur');
 settle(x,x.buyer,.189);
 assert.equal(x.first.deal.weekly,.189);
});

test('Een hogere premie verschuift de tegenvraag zonder dat de andere club die premie hoeft te kennen',()=>{
 const x=market('extBEL','premie');
 assert.equal(x.other.deal.fee,2);
 assert.equal(x.first.deal.fee,1);
 settle(x,x.buyer,.196);
 assert.equal(x.first.deal.weekly,.196);
});

test('Gelijke pakketten bij een persoonlijke loongrens van €203. Eén euro verschil bepaalt de uitkomst',()=>{
 const a=market('extBEL','limiet');
 settle(a,a.buyer,.203);
 assert.equal(a.first.deal.weekly,.203);
 const b=market('extBEL','boven');
 settle(b,b.rival,.203);
 assert.equal(b.first.deal.weekly,.177);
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
  assert.equal(reply.personal17,premium?.196:.190);
  assert.equal(reply.week17,.177);
  assert.deepEqual([t.cash,rival.cash],before);
  assert.ok(M.acceptCounter(active,p.id));
  assert.equal(M.acceptCounter(active,p.id),false);
  assert.equal(w.moves,1);
  assert.equal(p.mood17.club,t.id);
  assert.equal(p.week17,reply.personal17);
  assert.deepEqual([t.cash,rival.cash],[before[0]-first.fee,before[1]]);
 }
});
