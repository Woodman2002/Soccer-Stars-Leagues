import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
// Het bod voor Hermans berust op zijn oorspronkelijke loon, contract en de bezetting van beide clubs.
const {world_career:C,world_competitions:K,world_market:M,world_deals:D,world_incoming:I,
 world_listings:A,world_recruitment:R,world_finance:F,world_prices:P,core_random:X}=await engine();

const id='pwg68g8-6',sample=oudeBeginstand(23901,'c225');
sample.day=17;K.registration22(sample);sample.registered42=sample.year;
sample.day=20;F.month11(sample,6/52);D.payroll21(sample,6/52);
// Isolate one buying desk, the selling manager and an existing solvent
// debtor. The applicant has four players and has already seen Hermans.
const {c225,c128,c1}=sample.teams;
sample.day=21;
sample.globe20.bills.push({year:sample.year,day:22,to:c1.id,from:c225.id,amount:400});
c1.cash=10000;c1.roster=[];sample.owner21={active:c1.id};
assert.ok(A.putOnMarket(sample,id,110));
sample.teams={c225,c128,c1};sample.free=[];sample.globe20.nations={};
c128.roster.splice(4);
c128.eyes29={[id]:[sample.year,20,c225.id]};

function desk(cash,amount){
 const w=structuredClone(sample),t=w.teams.c128,s=w.teams.c225,p=s.roster.find(a=>a.id===id);
 t.cash=cash;s.cash=amount;
 const line=F.bridgeLine44(w,s);
 assert.ok(line.backed);assert.equal(line.claims,400);
 assert.equal(P.publicAsk42(w,s,p),110);
 assert.equal(P.acceptance28(w,s,p,t,{flags:{split:true}}).ask,87);
 R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 const row=I.all28(w).find(o=>o.buyer===t.id&&o.id===id);
 return {w,t,s,p,row};
}
test('De verkoper kan bij +€ 1, nul én gedekt −€ 1 zelf een uitvoerbaar termijnbod beoordelen',()=>{
 for(const amount of [.001,-.001,0]){
  const {w,t,s,p,row}=desk(50,amount);
  assert.ok(row,'Geen voorstel bij verkoperssaldo '+amount*1000);
  assert.equal(row.price,55);assert.equal(row.deal17.fee,1);
  assert.ok(row.deal17.options20.split);
  const hold=F.liveOffers44(w,t);
  assert.equal(hold.held,29);assert.equal(hold.heldLater,27);
  assert.equal(M.permitBid11(w,t,row.price,1,row.deal17.weekly).ok,false);
  assert.ok(M.permitBid11(w,t,row.price,1,row.deal17.weekly,false,false,27).ok);
  assert.equal(M.saleQuote(w,id)?.price,55);
  assert.equal(s.cash,amount);assert.equal(t.cash,50);assert.equal(w.globe20.bills.length,1);
  const refusal=structuredClone(w);
  assert.ok(I.decline42(refusal));assert.equal(refusal.globe20.bills.length,1);
  assert.equal(refusal.teams.c225.cash,amount);assert.equal(refusal.teams.c128.cash,50);
  assert.ok(M.sell(w,id));assert.equal(M.sell(w,id),false);
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.equal(t.cash,21);assert.equal(Math.round(s.cash*1000),28000+amount*1000);
  // A promotion bonus remains conditional, separate from the guaranteed balance.
  const fixed=w.globe20.bills.filter(x=>!x.conditional);
  assert.equal(fixed.length,2);
  assert.deepEqual(w.globe20.bills.filter(x=>x.conditional).map(x=>x.amount),[row.deal17.options20.extra]);
  assert.deepEqual(fixed.at(-1),{year:w.year+1,day:1,to:t.id,from:s.id,amount:27,name:p.name});
 }
});
test('Ruime eigen kas laat direct betalen toe. Onvoldoende ruimte blokkeert ook de eerste termijn',()=>{
 // Hermans remains the first choice at this balance and the full fee fits.
 const direct=desk(250,-.001);
 assert.ok(direct.row&&!direct.row.deal17.options20.split);
 assert.ok(M.sell(direct.w,id));assert.equal(direct.w.globe20.bills.filter(x=>!x.conditional).length,1);
 const scarce=desk(5,.001);
 assert.equal(scarce.row,undefined);
 const {w,t,s,p,row}=desk(50,.001);
 assert.ok(row?.deal17.options20.split);
 t.cash=28;
 assert.equal(M.saleQuote(w,id),null);assert.equal(M.sell(w,id),false);
 assert.equal(t.cash,28);assert.equal(s.cash,.001);assert.ok(s.roster.includes(p));
 assert.equal(w.globe20.bills.length,1);
});

test('Met de oorspronkelijke € 500.000 kan Leganés ook een duurdere speler kiezen en in termijnen betalen',()=>{
 const {w,t,s}=desk(500,-.001);
 const other=I.all28(w).find(o=>o.buyer===t.id);
 assert.equal(other?.id,'pxu48x3-3'); // Matisse Dumont
 assert.ok(other.deal17.options20.split);
 const now=Math.ceil(other.price/2),start=t.cash,prior=s.cash;
 assert.ok(M.sell(w,other.id));
 assert.equal(F.round9(start-t.cash),now+other.deal17.fee);
 assert.equal(F.round9(s.cash-prior),now);
 const fixed=w.globe20.bills.filter(x=>!x.conditional);
 assert.equal(fixed.length,2);
 assert.equal(fixed.at(-1).amount,other.price-now);
 assert.ok(s.roster.some(x=>x.id===id));
});
