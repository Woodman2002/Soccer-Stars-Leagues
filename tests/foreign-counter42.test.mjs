import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_market:M,world_recruitment:R}=await engine();

const sample=C.createWorld('c0',23901);

// Dezelfde speler en echte biedingen uit de openingswereld. Go Ahead en
// de Belgische werkgever krijgen dezelfde vraag en hetzelfde openingsbod.
function market(id,expensive=false){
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
 assert.deepEqual(bids.map(x=>x.deal.weekly),[.177,.188]);
 if(expensive)bids[1].deal.weekly=.240;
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
 const ask=expensive?.243:.191;
 const price=weekly=>M.tender28(w,{...first,deal:{...first.deal,weekly}});
 const score=M.tender28(w,other).score;
 assert.ok(price(Math.round(ask*1000-1)/1000).score<score);
 assert.ok(price(ask).score>score);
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
  assert.equal(x.other.deal.weekly,.188);
 });
}

test('Een externe werkgever laat de vrije speler gaan boven zijn eigen loongrens',()=>{
 const x=market('extBEL',true);
 settle(x,x.rival,.240);
 assert.equal(x.first.deal.weekly,.177);
});

test('Als het tekengeld ontbreekt valt het externe bod af, ook bij een haalbare tegenvraag',()=>{
 const x=market('extBEL');
 x.buyer.cash=0;
 assert.ok(!M.tender28(x.w,x.first));
 assert.ok(!x.price(x.ask));
 settle(x,x.rival,.188);
 assert.equal(x.first.deal.weekly,.177);
});
