import {oudeBeginstand} from './beginstand.mjs';
// Herhaal Nuno Mendes bij het oorspronkelijke loon en de toenmalige kas van Plymouth.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_market:M,world_prices:P,world_deals:D,world_loans:L,world_recruitment:R,world_competitions:K,world_abroad:B,core_random:r}=await engine();

// Use the ordinary transfer desk on day 0. No calendar advance,
// isolated candidate list, rigged draw, wage override or price override.
const original=oudeBeginstand(23901,null);
// The original market loaned Willy to Seraing on day 0. Check that outcome
// in a separate world using the owner desk and its ordinary consent and
// affordability checks. Leave Plymouth's bid and the main market untouched.
function afterLoan(w,t,parent,p,cash){
 const twin=structuredClone(w),seraing=twin.teams.c231,seller=twin.teams[parent.id],buyer=twin.teams[t.id];
 const player=seller.roster.find(a=>a.id===p.id),willy=seller.roster.find(a=>a.id==='p1r2z610-7');
 assert.equal(willy.name,'Willy');
 const originalOwner=twin.owner21;
 twin.owner21={active:seraing.id,portfolio:{[seraing.id]:{pct:51}}};
 assert.ok(D.ownerDesk22(twin,seraing,desk=>L.borrow(desk,seller.id,willy.id,.5,false)));
 twin.owner21=originalOwner;
 assert.ok(seraing.roster.includes(willy)&&!seller.roster.includes(willy));
 assert.deepEqual([willy.loan.owner,willy.loan.share,willy.loan.fee,willy.loan.option],[seller.id,.5,0,null]);
 assert.equal(seller.cash,parent.cash);
 assert.equal(seller.roster.length,parent.roster.length-1);
 assert.equal(buyer.cash,cash);
 assert.equal(twin.day,0);
 const open=()=>twin.tenders28.filter(o=>o.buyer===buyer.id);
 assert.equal(open().length,1);
 const x=open()[0];
 assert.deepEqual(x,w.tenders28.find(o=>o.buyer===t.id));
 twin.day=x.due;
 const price=P.acceptance28(twin,seller,player,buyer,{sellOn:x.sellOn,flags:x.deal.options20});
 assert.ok(x.fee<price.min&&P.buyerLimit28(twin,buyer,player)<price.ask);
 M.resolve28(twin,true);
 assert.equal(open().length,0);
 assert.ok(seller.roster.includes(player)&&!player.loan&&!buyer.roster.includes(player));
 assert.ok(!twin.globe20.bills.some(b=>b.to===buyer.id&&b.from===seller.id));
 assert.ok(!twin.globe20.transfers.some(m=>m[0]===twin.year&&(m[2]===p.id||m[5]===t.id)));
 assert.equal(buyer.cash,cash);
 assert.equal(buyer.roster.length,4);assert.equal(K.registrationGap42(twin,buyer),1);
 assert.ok(buyer.pending22);assert.ok(K.registrationOpen42(twin,buyer));
 return [price.min,price.ask];
}

function ordinary(past,mark=.62){
 const w=structuredClone(original),t=w.teams.c67,parent=w.teams.c268;
 const p=parent.roster.find(a=>a.id==='p1rcyrpz-6');
 assert.equal(p.name,'Nuno Mendes');
 t.pending22=true;
 t.roster.splice(4);
 w.fixtures=w.fixtures.filter(f=>![f.h,f.a].includes(t.id));
 p.mood17.request='Verhuur';
 p.available20=w.year;
 // Compare zero, one and two successful prior loans, stored as in
 // settle27. No preference or index of a named player is set at the buyer.
 if(past)parent.loanLinks27={[t.id]:[0,mark*past,.75*past,past]};
 assert.ok(K.registrationOpen42(w,t));
 assert.equal(K.registrationGap42(w,t),1);
 assert.equal(t.cash,372.925);
 assert.equal(p.week17,.43);
 assert.ok(!t.search28?.[p.id]&&!t.eyes29?.[p.id]);
 for(const club of Object.values(w.teams))D.openingRecovery45(w,club);
 B.migrate42(w);B.activate42(w);B.buyers42(w);
 D.planWindow20(w);
 // Observe only the actual result of the desk call.
 const method=D.loanSearch42,grade=R.strategy42,purchases=[];
 // Observe the two competing voluntary purchase options before the
 // transfer choice. A lower fee can be worth the higher share of wages.
 const evaluate=L.tenant42,optional=[];
 L.tenant42=function(g,club,q,pact,terms,review){
  const result=evaluate.apply(this,arguments);
  if(club===t&&q===p&&terms.option&&!terms.purchase42)
   optional.push({option:terms.option,share:terms.share,fee:terms.fee,score:result.score,
    idle:result.idle,timing:result.timing?.penalty??0,burden:result.burden,
    cost:Math.round(1000*result.burden*(1+result.resources)),finance:review.depth.plan.finance});
  return result;
 };
 R.strategy42=function(g,club,player,need,sport,offer){
  const result=grade.apply(this,arguments);
  if(club===t&&[p.id,'psfqz45-8'].includes(player.id)&&Number.isFinite(result.score))
   purchases.push({id:player.id,club:t.id,name:player.name,fee:offer.fee,years:offer.deal.years,
    score:result.score,exposed:result.exposed,cost:result.cost});
  return result;
 };
 let contact,orders;
 D.loanSearch42=function(...args){
  const desk=method(...args),shortlist=desk.shortlist;
  desk.shortlist=function(...args){
   const bids=shortlist.apply(this,args);
   const [club,,,options]=args;
   if(club===t){
    const fixed=options.choices[0],loan=bids[0];
    contact={seen:options.seen.size,permanent:fixed?.p.name,price:fixed?.fee,score:fixed?.fit,role:fixed?.deal?.role,
     player:loan?.p.name,preference:loan?.player,rent:loan?.score,fee:loan?.fee,askedShare:loan?.share,
     option:loan?.option};
   }
   return bids;
  };
  return desk;
 };
 try{
  orders=R.recruitBetweenSeasons(w,r.random(r.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
 }finally{D.loanSearch42=method;R.strategy42=grade;L.tenant42=evaluate}
 L.review27(w);D.day20(w);D.careerDay21(w);D.relations21.day(w);
 const payroll=()=>Math.round(1000*F.playerCost11(w,t).payroll);
 const cash=t.cash,before=payroll();
 // Other offers can still change the option price. Compare the signed
 // terms to the newly evaluated and actually selected offer.
 const matches42=L.matches42;
 let selected;
 L.matches42=function(){
  const result=matches42.apply(this,arguments);
  for(const x of result)if(x.buyer===t){
   assert.equal(selected,undefined);
   selected=[x.p.id,x.share,x.fee,x.option];
  }
  return result;
 };
 try{D.rent20(w,orders)}finally{L.matches42=matches42}
 const matches=w.fixtures.filter(f=>[f.h,f.a].includes(t.id)).length;
 const joined=t.roster.includes(p); // Day 0 loan arrival, before resolving the purchase.
 const arrivals=w.globe20.transfers.filter(m=>m[0]===w.year&&m[1]===w.day&&m[5]===t.id);
 const options=purchases.sort((a,b)=>b.score-a.score);
 console.log('Koopafweging',JSON.stringify(options));
 console.log(JSON.stringify({past,mark,...contact,chosen:orders.has(t),joined,feePaid:cash-t.cash,
  share:p.loan?.share,weekly:p.week17,players:t.roster.length,fixtures:matches,pending:!!t.pending22}));
 assert.equal(w.day,0);
 assert.ok(contact.seen>1&&contact.preference>0);
 assert.equal(options.length,2);
 assert.equal(options[0].name,contact.permanent);
 assert.equal(options[0].score,contact.score);
 const nuno=options.find(q=>q.id===p.id),marco=options.find(q=>q.id==='psfqz45-8');
 assert.equal(nuno.years,3);assert.equal(marco.years,1);
 assert.ok(nuno.exposed>marco.exposed&&nuno.cost>marco.cost);
 assert.equal(contact.permanent,p.name);
 assert.equal(contact.player,p.name);
 const full=optional.find(x=>x.share===1),shared=optional.find(x=>x.share===.75);
 assert.ok(full&&shared&&full.score!==shared.score);
 assert.equal(full.option,shared.option);
 assert.equal(full.option,contact.option);
 assert.equal(full.fee,0);
 assert.deepEqual([full.cost,shared.cost],[22360,16770+shared.fee*1000]);
 assert.deepEqual([full.idle,shared.idle,full.timing,shared.timing],[0,0,0,0]);
 // Same playing opportunity, same buyout. At this club no alternative
 // signing is lost and the entire difference is this season's burden.
 const difference=(full.burden-shared.burden)*(1+full.finance);
 assert.ok(difference>0&&Math.abs(shared.score-full.score-difference)<1e-10);
 const winner=full.score>shared.score?full:shared;
 assert.deepEqual([contact.askedShare,contact.fee],[winner.share,winner.fee]);
 assert.equal(orders.has(t),contact.rent>contact.score);
 const open=()=>w.tenders28.filter(o=>o.buyer===t.id);
 if(contact.rent>contact.score){
  assert.ok(orders.has(t)&&joined&&!parent.roster.includes(p));
  assert.equal(open().length,0);
  assert.equal(arrivals.length,1);
  assert.deepEqual(arrivals[0].slice(2,8),[p.id,p.name,parent.id,t.id,contact.fee,'Huur']);
  assert.deepEqual(selected,[p.id,p.loan.share,p.loan.fee,p.loan.option]);
  assert.ok(p.loan.option>0&&!p.loan.must28&&!p.loan.purchase42);
  assert.equal(p.loan.owner,parent.id);
  assert.equal(p.loan.fee,contact.fee);
  assert.equal(t.cash,cash-contact.fee);
  assert.equal(p.loan.share,contact.askedShare);
  assert.equal(payroll()-before,16770);
  assert.equal(p.week17,.43);
  assert.equal(t.roster.length,5);
  assert.equal(K.registrationGap42(w,t),0);
  assert.equal(matches,3);
  assert.ok(!t.pending22);
 }else{
  // Compare only the actual bids on the next decision date. This is
  // not a simulation of the rest of tomorrow's transfer market.
  assert.equal(selected,undefined);
  assert.ok(!orders.has(t)&&!joined&&parent.roster.includes(p));
  assert.ok(contact.score>contact.rent);
  assert.equal(arrivals.length,0);assert.equal(open().length,1);
  const x=open()[0];
  assert.deepEqual([x.owner,x.id,x.fee,x.due],[parent.id,p.id,nuno.fee,1]);
  assert.equal(t.roster.length,4);assert.equal(K.registrationGap42(w,t),1);
  assert.ok(t.pending22&&!matches);
  assert.deepEqual(w.tenders28.filter(o=>o.id===p.id),[x]);
  assert.ok(!w.crossBids42?.some(o=>o.id===p.id));
  const alternate=afterLoan(w,t,parent,p,cash);
  w.day=x.due;
  const price=P.acceptance28(w,parent,p,t,{sellOn:x.sellOn,flags:x.deal.options20});
  assert.ok(x.fee>=price.min&&x.fee===price.ask);
  assert.deepEqual([price.min,price.ask,...alternate],[192,208,212,230]);
  assert.deepEqual([x.deal.options20.split,x.deal.fee,x.sellOn],[true,1,10]);
  M.resolve28(w,true);
  assert.equal(open().length,0);
  assert.ok(t.roster.includes(p)&&!parent.roster.includes(p)&&!p.loan);
  const moves=w.globe20.transfers.filter(m=>m[0]===w.year&&(m[2]===p.id||m[5]===t.id));
  assert.equal(moves.length,1);
  assert.deepEqual(moves[0].slice(0,8),[w.year,1,p.id,p.name,parent.id,t.id,208,'Transfer']);
  assert.deepEqual([p.contract,p.week17,p.sellOn],[3,.43,{club:parent.id,holder:t.id,price:208,percent:10}]);
  assert.equal(t.cash,F.round9(cash-104-x.deal.fee));
  assert.deepEqual(w.globe20.bills.filter(b=>b.to===t.id),
   [{year:w.year+1,day:1,to:t.id,from:parent.id,amount:104,name:p.name}]);
  assert.equal(t.roster.length,5);assert.equal(K.registrationGap42(w,t),0);
  assert.ok(!t.pending22);
  assert.equal(w.fixtures.filter(f=>[f.h,f.a].includes(t.id)).length,3);
  contact.purchase=[price.min,price.ask,...alternate];
 }
 return {...contact,joined,cash:t.cash,nuno,marco,shared};
}
test('Dezelfde afweging bij Plymouth zonder automatische korting of voorrang na een goede verhuur',()=>{
 const outcomes=[ordinary(0),ordinary(1,.4),ordinary(1),ordinary(2)];
 for(const x of outcomes){
  assert.equal(x.joined,false);
  assert.deepEqual(x.purchase,[192,208,212,230]);
  assert.deepEqual([x.option,x.nuno.fee,x.shared.fee,x.fee,x.askedShare],[192,208,2,2,.75]);
  assert.deepEqual(x,outcomes[0]);
 }
});
