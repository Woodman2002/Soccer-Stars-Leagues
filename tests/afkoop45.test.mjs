import {oudeBeginstand} from './beginstand.mjs';
// Bij de vergelijking voor Alavés zijn speler, afkoopsom en contract vast.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_player_dialogue:G,world_deals:D,world_career:C,world_prices:P,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld('c0',123);
function fixture(){
 const w=structuredClone(sample),t=w.teams.c8,s=w.teams.c1,p=s.roster.at(-1),price=P.askingPrice(w,s,p,0,t);
 t.cash=500000;
 const report=R.report9(w,t,p),need=R.recruitmentNeed(t,R.view14(w,t));
 const buy=(sum,split=false,extra=0)=>D.aiDeal(w,t,p,s,split?Math.ceil(sum/2):sum,0,{buyout:true,release:true,split,extra},sum,report);
 return {w,t,s,p,price,report,need,buy};
}
test('De vaste koopsom telt vanaf het eerste gesprek, ook bij een oneven gespreide betaling. Een promotiebonus is geen koopsom.',()=>{
 const {w,t,s,p,price,buy}=fixture();
 const total=2*price+1;
 const free=buy(0),part=buy(Math.ceil(total/2)),cash=buy(total),split=buy(total,true),bonus=buy(total,true,total);
 assert.ok([free,part,cash,split,bonus].every(x=>x?.willing));
 const proposal=D.proposal(w,t,p,s,cash.years,cash.role);
 const manual=D.negotiate20(w,t,p,proposal,{release:true,buyout:true},total);
 for(const key of ['buyout','dropPrice42']){
  assert.ok(free.options20[key]<part.options20[key]&&part.options20[key]<cash.options20[key]);
  for(const other of [split,bonus,manual])assert.equal(other.options20[key],cash.options20[key]);
 }
 assert.equal(split.weekly,cash.weekly);
 assert.equal(bonus.options20.extra,total);
 assert.equal(w.moves,0);
});
test('Een prijsafspraak blijft staan, ook bij een andere koopsom, nieuwe toets of expliciet lagere afkoopsom.',()=>{
 const {w,t,s,p,price,buy}=fixture();
 const ask=buy(price),q=D.proposal(w,t,p,s,ask.years,ask.role);
 const saved=JSON.parse(JSON.stringify(G.snapshot(ask,ask.weekly)));
 t.board20.finance=1-t.board20.finance;
 const signed=D.negotiate20(w,t,p,q,saved.flags,3*price);
 assert.deepEqual(signed.options20,{...ask.options20,sign28:ask.fee});
 const fixed=D.negotiate20(w,t,p,q,{buyout:true,releasePrice28:1,release:true,dropPrice42:2},3*price);
 assert.equal(fixed.options20.buyout,1);
 assert.equal(fixed.options20.dropPrice42,2);
 assert.equal(D.negotiate20(w,t,p,q,{buyout:1},price).options20.buyout,1);
 assert.equal(D.negotiate20(w,t,p,q,{},price).options20.buyout,0);
 const fresh=D.negotiate20(w,t,p,q,{buyout:true},3*price);
 assert.ok(fresh.options20.buyout>1&&fresh.weekly>fixed.weekly);
});
test('Verlenging gebruikt uitsluitend de eigen aankoop. Terugkeer zonder transfersom en een andere club erven deze niet.',()=>{
 const {w,t,s,p,price}=fixture(),flags={buyout:true,release:true};
 const own=D.proposal(w,s,p,s,3,p.mood17.role),elsewhere=D.proposal(w,t,p,s,3,p.mood17.role),unsigned=D.proposal(w,t,p,null,3,p.mood17.role);
 const ask=(buyer,seller,sum)=>D.negotiate20(w,buyer,p,buyer===seller?own:seller?elsewhere:unsigned,flags,sum);
 const renewal=ask(s,s,0),free=ask(t,null,0),incoming=ask(t,s,0);
 p.life20??={};p.life20.events=[[w.year,0,'Transfer',s.id,price],[w.year,1,'Transfer',t.id,price*2]];
 const mine=ask(s,s,0);
 assert.ok(mine.renew&&mine.options20.buyout>renewal.options20.buyout);
 assert.deepEqual(mine.options20,ask(s,s,price*3).options20);
 for(const type of ['Verkoop','Koopoptie','Aankoop','Concurrerend bod']){
  p.life20.events[0][2]=type;
  assert.deepEqual(mine.options20,ask(s,s,0).options20);
 }
 p.life20.events.push([w.year,2,'Transfervrij',s.id,0]);
 assert.deepEqual(renewal.options20,ask(s,s,0).options20);
 assert.deepEqual(free.options20,ask(t,null,0).options20);
 assert.deepEqual(incoming.options20,ask(t,s,0).options20);
 assert.ok(ask(t,s,price).options20.buyout>incoming.options20.buyout);
});
test('Aankoopstrategie waardeert verzilverbare ruimte. Een lager beding blijft mogelijk en kan een grensgeval doen afvallen.',()=>{
 const {w,t,p,report,need,price,buy}=fixture(),q=buy(price);
 const grade=(buyout,sport=6,part=price)=>R.strategy42(w,t,report,need,sport,
  {fee:price,now:part,deal:{...q,options20:{buyout}}});
 const low=grade(1),mid=grade(price),open=grade(0),high=grade(500000);
 assert.ok(low.marketable<mid.marketable&&mid.marketable<=open.marketable);
 assert.ok(low.score>0&&low.score<mid.score&&mid.score<=open.score);
 assert.equal(open.score,high.score);
 // Ook bij een veel te dure aankoop is een onhaalbaar hoog beding gelijk
 // aan vrije onderhandelingen. De scout kent geen gegarandeerde winst.
 const overpriced=buyout=>R.strategy42(w,t,report,need,6,
  {fee:50*price,deal:{...q,options20:{buyout}}});
 const expensive=overpriced(0);
 assert.ok(expensive.marketable>0&&expensive.marketable<open.marketable);
 assert.equal(expensive.score,overpriced(500000).score);
 assert.equal(grade(1,6,Math.ceil(price/2)).marketable,low.marketable);
 assert.equal(low.cost,open.cost);
 assert.equal(low.free,open.free);
 assert.equal(low.upfront,open.upfront);
 assert.equal(low.sport,open.sport);
 assert.equal(low.marketable,grade(1).marketable);
 // Find the marginal sporting case without changing the bid, cash or the player.
 let lo=0,hi=6;
 for(let i=0;i<24;i++){
  const m=(lo+hi)/2;
  if(grade(0,m).score+grade(1,m).score>0)hi=m;else lo=m;
 }
 assert.ok(grade(1,hi).score<0&&grade(0,hi).score>0);
 assert.equal(p.terms20?.buyout??0,0);
 assert.equal(w.moves,0);
});
test('Een percentage op de meerwaarde telt alleen boven de vaste koopsom. De scout raamt zonder verborgen kenmerken.',()=>{
 const {w,t,report,need,price,buy}=fixture(),q=buy(price);
 const plan=need.depth.plan;
 const fee=100;
 const run=(buyout,sellOn=0)=>R.strategy42(w,t,report,need,6,{fee,sellOn,deal:{...q,options20:{buyout}}});
 assert.equal(run(fee,20).marketable,run(fee).marketable);
 assert.equal(run(50,20).marketable,run(50).marketable);
 const share=D.resaleShare({sellOn:{price:fee,percent:20,holder:t.id}},t.id,200);
 assert.equal(share,20);
 assert.ok(Math.abs(run(200,20).marketable/run(200).marketable-(200-share)/200)<1e-10);
 const open=R.resale45(report,plan),low=R.resale45(report,plan,{buyout:50});
 assert.equal(open.reference,low.reference);
 assert.equal(open.available,open.reference);
 assert.equal(low.available,50);
 assert.equal(R.resale45(report,plan,{release:true,dropPrice42:1}).available,open.available);
 assert.ok(open.reference>=Q.valueFrom(Q.overall(report)));
 assert.ok(run(0,20).score<run(0).score);
});
test('Aandelen volgen het actuele verkooprecht. Het prijskaartje, de sportieve kracht en het banksaldo blijven gelijk.',()=>{
 const {w,s,p,price}=fixture(),mark=()=>D.ownerValue21(w,s),before=mark();
 const value=Q.value(p),level=Q.overall(p),cash=s.cash;
 p.terms20={...p.terms20,buyout:10,releasePrice28:10};
 const cap=mark();
 assert.ok(cap.players<before.players&&cap.value<before.value);
 p.exit20=3;
 assert.equal(mark().players,cap.players-7);
 p.exit20=20;
 assert.equal(mark().players,cap.players);
 p.terms20.buyout=p.terms20.releasePrice28=price;
 assert.equal(mark().players,cap.players+10);
 assert.equal(Q.value(p),value);assert.equal(Q.overall(p),level);assert.equal(s.cash,cash);
});
test('Alavés weegt bij dezelfde vraagprijs aan AZ het loonvoordeel van een laag afkoopbeding af tegen het verkooprecht.',()=>{
 const w=oudeBeginstand(123),t=w.teams.c113,s=w.teams.c3,p=s.roster.find(q=>q.id==='p2fqihf-8');
 assert.equal(p.name,'Mees van der Meer');
 const cash=t.cash,price=P.askingPrice(w,s,p,0,t);
 const need=R.recruitmentNeed(t,R.view14(w,t)),report=R.report9(w,t,p);
 const fit=R.recruitScore(t,report,0,need);
 const offer=flags=>R.payment42(w,t,s,p,{first:price,limit:price,split:false,alternate:false,sellOn:0,conditional:false},({fee,now})=>{
  const deal=D.aiDeal(w,t,p,s,now,0,flags,fee,report);
  assert.ok(deal?.willing);
  const rating=R.strategy42(w,t,report,need,fit,{fee,now,deal});
  if(rating.score>0)return {fee,deal,rating};
 });
 const low=offer({buyout:true,releasePrice28:Math.round(price/4)}),open=offer({});
 assert.ok(low&&open);
 assert.equal(low.fee,price);assert.equal(open.fee,price);
 assert.equal(low.deal.role,open.deal.role);
 assert.equal(low.deal.years,open.deal.years);
 assert.equal(low.deal.fee,open.deal.fee);
 assert.ok(low.deal.options20.buyout<price&&low.deal.weekly<open.deal.weekly);
 assert.ok(low.rating.cost<open.rating.cost);
 assert.ok(low.rating.score<open.rating.score);
 assert.equal(t.cash,cash);assert.equal(w.moves,0);
});
test('De werkelijk toegezegde tekenpremie telt één keer, ook bij nul of een afwijkende premie. Een beding in een aanvaard pakket blijft staan.',()=>{
 const {w,t,s,p,price,buy}=fixture();
 const offer=buy(price),q=D.proposal(w,t,p,s,offer.years,offer.role);
 const ask=(flags,sum=price)=>D.negotiate20(w,t,p,q,{buyout:true,release:true,...flags},sum);
 const standard=ask({}),zero=ask({sign28:0}),custom=ask({sign28:price});
 assert.ok(q.fee>0&&q.fee<price);
 for(const key of ['buyout','dropPrice42']){
  assert.ok(zero.options20[key]<standard.options20[key]&&standard.options20[key]<custom.options20[key]);
  assert.equal(ask({sign28:q.fee}).options20[key],standard.options20[key]);
  // The signing payment is part of the player's package. The player
  // cannot also claim the buyer's separate payment to the former club.
  assert.equal(D.clauseAmounts42(w,t,p,{...q,fee:0},price)[key],zero.options20[key]);
  assert.equal(D.clauseAmounts42(w,t,p,{...q,fee:price},price)[key],custom.options20[key]);
  const locked=G.snapshot(zero,zero.weekly).flags;
  assert.equal(ask({...locked,sign28:price}).options20[key],zero.options20[key]);
 }
 const ai=D.aiDeal(w,t,p,s,price,0,{buyout:true,release:true,sign28:0},price,R.report9(w,t,p));
 assert.ok(ai?.willing&&ai.fee===0);
 assert.deepEqual(ai.options20,zero.options20);
 assert.equal(ask({sign28:-1}),null);
});
