import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_loans:L,world_finance:F,
 world_board:G,world_competitions:K,world_recruitment:R,world_prices:P,world_international:I,core_players:Q}=await engine();

// Change who answers for a club, keeping its actual coach, squad, accounts
// and opponents. Starting a new career there can change the coach as well.
function desk(w,t,human){
 if(human)w.club=t.id;
 assert.equal(D.controls42(w,t),human);
}
const cash=t=>F.round9(t.cash);
function inter(w){
 const t=w.teams.c136,b=B.employer42(w,'extBEL'),id='pz14cyd-9';
 const p=[...t.roster,...b.roster].find(x=>x.id===id);
 assert.equal(p?.name,'Bruno Araújo');
 const bid=w.crossBids42?.find(x=>x.id===id&&x.to===b.id);
 const flows=()=>w.foreignFlows42?.filter(x=>x.id===id)??[];
 const payroll=()=>[F.round9(F.playerCost11(w,t).payroll),F.round9(B.payroll42(w,b))];
 return {t,b,p,bid,flows,payroll};
}

test('12-03/H-M15 · Inter krijgt dezelfde buitenlandse huuraanvraag. Tijd, afwijzing, hercontrole, loon en terugkeer',()=>{
 const start=C.createWorld('c0',327);
 let reference,closing;
 for(const human of [false,true]){
  const w=structuredClone(start);
  desk(w,w.teams.c136,human);
  // No shortlist, player, wage split or price is given to the foreign desk.
  B.buyers42(w);
  const {t,b,p,bid,flows,payroll}=inter(w);
  assert.ok(bid?.loan);
  const {authorized,...terms}=bid;
  assert.equal(authorized,!human);
  assert.equal(bid.share,.5);
  assert.equal(bid.weekly,Q.wage(p)*bid.share);
  assert.equal(bid.fee,L.loanFee12(w,p,bid.share,false,t,b));
  assert.equal(bid.due,3);
  assert.equal(bid.day,w.day);
  assert.equal(flows().length,0);
  w.day=bid.due-1;
  B.settle42(w);
  assert.ok(t.roster.includes(p)&&!p.loan);
  // Other players may have moved before this decision.
  const before=[cash(t),cash(b)],salaries=payroll(),contract=p.contract;
  w.day=bid.due;
  if(human){
   for(const action of ['weigeren','laten verlopen']){
    const copy=structuredClone(w),x=inter(copy);
    if(action==='weigeren')assert.ok(B.decide42(copy,x.p.id,x.b.id,false));
    B.settle42(copy);
    assert.ok(x.t.roster.includes(x.p)&&!x.p.loan);
    assert.equal(x.flows().length,0);
    assert.deepEqual([cash(x.t),cash(x.b)],before);
    assert.deepEqual(x.payroll(),salaries);
    assert.ok(!B.decide42(copy,x.p.id,x.b.id,true));
   }
   assert.ok(B.decide42(w,p.id,b.id,true));
  }
  assert.ok(bid.authorized);
  const poor=structuredClone(w),z=inter(poor);
  z.b.cash=0;
  B.settle42(poor);
  assert.ok(z.t.roster.includes(z.p)&&!z.p.loan);
  assert.equal(z.flows().length,0);
  assert.deepEqual([cash(z.t),cash(z.b)],[before[0],0]);
  assert.deepEqual(z.payroll(),salaries);
  B.settle42(w);
  B.settle42(w);
  assert.ok(!t.roster.includes(p)&&b.roster.includes(p));
  assert.deepEqual([p.loan.owner,p.loan.start,p.loan.share,p.loan.fee],[t.id,w.day,bid.share,bid.fee]);
  const wage=bid.weekly*52*(1-D.portion11(w));
  const result={terms,before,salaries,after:[cash(t),cash(b)],pay:payroll(),log:flows()};
  assert.equal(result.log.length,1);
  assert.deepEqual(result.after,[F.round9(before[0]+bid.fee),F.round9(before[1]-bid.fee)]);
  assert.deepEqual(result.pay,[F.round9(salaries[0]-wage),F.round9(salaries[1]+wage)]);
  if(human)assert.deepEqual(result,reference);
  else reference=result;
  w.day=177;w.finished=true;I.finishDepth12(w);
  L.returnLoans(w);
  L.returnLoans(w);
  assert.ok(t.roster.includes(p)&&!b.roster.includes(p)&&!p.loan);
  assert.equal(p.contract,contract);
  assert.deepEqual([cash(t),cash(b)],result.after);
  assert.deepEqual(payroll(),result.pay);
  assert.equal(flows().length,1);
  // No gates or TV income are simulated here. Settle the precise wages
  // still outstanding, then provide exactly the unpaid remainder.
  F.accruePlayers11(w,t,1);
  F.settlePlayers11(w,t);
  assert.ok(t.playerDue11>0);
  assert.equal(F.round9(t.playerDue11+t.flows.playerPaid11),result.pay[0]);
  t.cash=t.playerDue11;
  for(let n=0;n<2;n++){
   F.accruePlayers11(w,t,1);
   F.settlePlayers11(w,t);
   B.close42(w);
  }
  assert.deepEqual([t.playerDue11,t.flows.playerPaid11,cash(t)],[0,result.pay[0],0]);
  const [book]=b.years42;
  assert.equal(b.years42.length,1);
  assert.equal(book.payroll,result.pay[1]);
  assert.equal(book.closing,F.round9(result.after[1]+book.receipts-book.payroll-book.teaching));
  if(human)assert.deepEqual(book,closing);
  else closing=book;
 }
 // Also check the reverse direction of contact without a competing bid.
 const {t,b,p}=inter(start);
 desk(start,t,true);
 assert.ok(B.lend44(start,t,p,reference.terms.share,b.id));
 assert.deepEqual(inter(start).bid,{...reference.terms,authorized:true});
});

let opening;
function chelsea(w){
 const t=w.teams.c37,b=w.teams.c45;
 const p=[...t.roster,...b.roster].find(x=>x.id==='p1oa0563-6');
 assert.equal(p?.name,'Rúnar Skúlason');
 return {w,t,b,p};
}
function deadline(){
 const a=chelsea(structuredClone(opening??=C.createWorld('c0',23901)));
 a.w.day=26;
 return a;
}
// A contact list for one club. Everton must pick the player, if any,
// and actually discuss the terms before a request can be sent.
function approach({w,t,b},calls49){
 const options={seen:new Set(t.roster.map(x=>x.id)),pledged:new Set(),choices:[],held:0,heldPay:0,calls49};
 const depth=R.view14(w,b),need=R.recruitmentNeed(b,depth);
 const bids=D.loanSearch42(w).shortlist(b,depth,need,options);
 delete options.calls49;
 options.discussed=new Set(bids.map(x=>x.p.id));
 D.rent20(w,new Map([[b,options]]));
 return bids;
}
function quote({w,t,b,p},trigger42,security42='none',games42=1){
 const custom={rights:0,goal:6,must28:true,trigger42,games42,security42};
 const review=L.review42(w,t,b,p);
 const basis={owner:t.id,agreed17:L.optionDeal14(w,b,p,t),option:P.terms28(w,t,p,0,b).ask,
  share:0,fee:L.loanFee12(w,p,0,true,t,b,review)};
 const pact=L.offer27(w,t,b,p,0,true,custom,0,review);
 const offer=L.priced28(w,b,p,basis,custom,0,review);
 assert.ok(pact.ok&&offer);
 const grade=L.tenant42(w,b,p,pact,offer,review);
 const permit=L.loanPermit11(w,b,p,offer);
 return {offer,pact,grade,custom,permit,review};
}

test('40-03 · de door de clubs besproken koopsom concurreert ook bij een enkele deelname met een echte termijn',()=>{
 const fixture=deadline(),{w,t,b,p}=fixture;
 const other={year:w.year+1,day:1,to:b.id,from:'c0',amount:1200};
 const regular=quote(fixture,'games');
 w.globe20.bills.push(other);
 const now=quote(fixture,'games'),many=quote(fixture,'games','none',12);
 const title=quote(fixture,'title'),europe=quote(fixture,'europe');
 const risk=now.grade.purchase49;
 assert.ok(now.permit.ok&&now.review.goalChance49>0);
 assert.equal(regular.grade.purchase49.gap,0);
 assert.equal(F.round9(regular.grade.purchase49.open-risk.open),other.amount);
 assert.equal(risk.gap,F.round9(risk.due-risk.open));
 assert.ok(risk.gap>0);
 assert.ok(!p.loan&&t.roster.includes(p));
 const bids=approach(fixture);
 assert.ok(w.globe20.bills.includes(other));
 console.log('Everton · kans en risico bij dezelfde speler',{
  deelname:now.review.goalChance49,duel: risk.chance,twaalf:many.grade.purchase49.chance,
  titel:title.grade.purchase49.chance,europa:europe.grade.purchase49.chance,
  tekort:risk.gap,risicoweging:risk.penalty,
  voorstellen:bids.map(x=>[x.p.name,x.share,x.fee,x.option,x.purchase42?.trigger])
 });
 assert.ok(risk.chance>0&&risk.chance<=1&&risk.penalty>0);
 assert.ok(many.grade.purchase49.chance>=0&&many.grade.purchase49.chance<risk.chance);
 assert.ok(title.grade.purchase49.chance>0&&title.grade.purchase49.chance<1);
 assert.ok(europe.grade.purchase49.chance>0&&europe.grade.purchase49.chance<1);
});

test('12-03/H-M15 · titelafspraak, vooruitbetaling en depot met dezelfde druk op de loonbetaling',()=>{
 const expected=new Map();
 for(const security of ['half','part','full','paid']){
  const fixture=deadline(),{w,t,b,p}=fixture;
  // A dated stress case, before offers and before any salary is paid.
  t.cash=0;
  t.playerDue11=1250;
  const before=cash(b);
  const {offer,grade,permit,custom}=quote(fixture,'title',security);
  assert.ok(grade.score>0&&permit.ok);
  const {fee,option,purchase42:{advance,deposit}}=offer;
  const paid=advance+deposit;
  assert.equal(paid,['half','part'].includes(security)?Math.ceil(option/2):option);
  assert.equal(advance>0,['paid','part'].includes(security));
  desk(w,b,true);
  const terms=L.loanTerms(w,t.id,p.id,0,true,custom);
  assert.deepEqual(terms.purchase42,offer.purchase42);
  assert.equal(terms.option,option);
  assert.equal(terms.fee,fee);
  assert.ok(L.borrow(w,t.id,p.id,0,true,custom));
  F.settlePlayers11(w,t);
  assert.equal(cash(b),F.round9(before-fee-paid));
  assert.equal(F.balance9(w,t).optional,advance);
  assert.equal(t.playerDue11,advance?0:1250-fee);
  assert.ok(advance?cash(t)>0:t.playerDue11>0);
  for(const champion of [true,false]){
   const {w:z,b:a,t:s,p:q}=chelsea(structuredClone(w));
   z.day=L.optionDay14(z);
   L.reviewLoanOptions(z);
   L.returnLoans(z);
   assert.ok(q.loan&&!q.loan.must28);
   z.finished=true;
   const places={[a.id]:{division:a.division,place:champion?1:2}};
   assert.equal(L.resolve42(z,places).has(q.id),champion);
   assert.equal(L.resolve42(z,places).size,0);
   assert.ok(!q.loan);
   assert.equal(a.roster.includes(q),champion);
   assert.equal(s.roster.includes(q),!champion);
   const price=fee+(champion?option:0);
   assert.equal(cash(a),F.round9(before-price));
   assert.equal(F.round9(cash(s)-s.playerDue11),price-1250);
   assert.equal(F.balance9(z,s).optional,0);
   const end=[cash(a),F.round9(cash(s)-s.playerDue11),q.contract,Q.wage(q)];
   if(expected.has(champion))assert.deepEqual(end,expected.get(champion));
   else expected.set(champion,end);
  }
 }
});

function usePlayer({w,b,p},fixture,plays){
 // Match-clock inputs only. Let the official usage register determine
 // whether a friendly, a place on the bench or an appearance counts.
 const teammates=b.roster.filter(q=>q!==p);
 const roster=plays?[p,...teammates]:[...teammates,p];
 const match={teams:[{roster}],clock:{regular:240,elapsed:240},on:[[0,1,2,3,4]]};
 w.day=fixture.day;
 C.usage14.record(w,fixture,b,match,0);
 assert.ok(C.usage14.valid(p));
 L.reviewLoanOptions(w);
}

test('12-03/40-03 · Chelsea en Everton wisselen van beheer. Van de laatste dag tot de eerste officiële deelname of terugkeer',()=>{
 let reference;
 for(const role of ['beide AI','verhuurder','huurder']){
  const fixture=deadline(),{w,t,b,p}=fixture;
  desk(w,t,role==='verhuurder');
  desk(w,b,role==='huurder');
  assert.ok(R.known42(w,b,p,t));
  const before=[cash(t),cash(b)],salary=Q.wage(p);
  const {offer,custom}=quote(fixture,'games');
  if(role==='huurder'){
   const terms=L.loanTerms(w,t.id,p.id,offer.share,true,custom);
   assert.equal(terms.option,offer.option);
   assert.equal(terms.fee,offer.fee);
   assert.ok(L.borrow(w,t.id,p.id,offer.share,true,custom));
  }else{
   if(role==='verhuurder')assert.ok(L.advertise49(w,p.id,true));
   const [chosen]=approach(fixture);
   assert.equal(chosen?.p,p);
   if(role==='verhuurder'){
    const [r]=L.requests49(w);
    assert.deepEqual([r.id,r.buyer,r.day,r.until],[p.id,b.id,26,26]);
    assert.deepEqual([cash(t),cash(b)],before);
    for(const action of ['weigeren','te laat','onbetaalbaar']){
     const {w:z,b:a,t:s,p:q}=chelsea(structuredClone(w));
     if(action==='te laat')z.day++;
     if(action==='onbetaalbaar')a.cash=0;
     const refusal=action==='weigeren';
     assert.equal(L.replyRequest49(z,r,!refusal).ok,refusal);
     assert.ok(!q.loan&&s.roster.includes(q)&&!a.roster.includes(q));
     assert.equal(cash(s),before[0]);
     assert.equal(cash(a),action==='onbetaalbaar'?0:before[1]);
    }
    assert.ok(L.replyRequest49(w,r,true).ok);
    assert.ok(!L.replyRequest49(w,r,true).ok);
   }
  }
  assert.ok(!t.roster.includes(p)&&b.roster.includes(p));
  const l=p.loan,x=l.purchase42;
  assert.ok(x&&!l.must28&&!L.optionalPurchase49(w,p));
  assert.equal(x.trigger,'games');
  assert.equal(x.games,1);
  assert.equal(l.fee,offer.fee);
  assert.equal(l.option,offer.option);
  assert.equal(l.pact27.goal,custom.goal);
  assert.equal(l.agreed17.weekly,offer.agreed17.weekly);
  const result={share:l.share,fee:l.fee,option:l.option,terms:x,goal:l.pact27.goal,rights:l.pact27.rights,
   salary:l.agreed17.weekly,start:l.start,cash:[cash(t),cash(b)]};
  if(reference)assert.deepEqual(result,reference);
  else reference=result;
  assert.deepEqual(result.cash,[F.round9(before[0]+l.fee),F.round9(before[1]-l.fee)]);
  for(const plays of [false,true]){
   const f=chelsea(structuredClone(w)),{w:z,b:a,t:s,p:q}=f;
   usePlayer(f,{type:'friendly',day:z.day},true);
   assert.ok(!q.loan.must28);
   const league=R.fixtures14(z,a).find(o=>o.type==='league'&&o.day>z.day&&(o.h===a.id||o.a===a.id));
   usePlayer(f,league,plays);
   assert.equal(!!q.loan.must28,plays);
   assert.deepEqual([cash(s),cash(a)],result.cash);
   z.day=L.optionDay14(z);
   L.reviewLoanOptions(z);
   L.returnLoans(z);
   z.finished=true;
   L.resolve42(z,{});
   L.resolve42(z,{});
   assert.ok(!q.loan);
   assert.equal(a.roster.includes(q),plays);
   assert.equal(s.roster.includes(q),!plays);
   assert.equal(Q.wage(q),plays?l.agreed17.weekly:salary);
   const total=l.fee+(plays?l.option:0);
   assert.deepEqual([cash(s),cash(a)],[F.round9(before[0]+total),F.round9(before[1]-total)]);
  }
 }
});

function browser(){
 globalThis.window={addEventListener(){}};
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.localStorage={getItem:()=>null};
}

test('H-M15 · dezelfde speler en staf op de openbare huurlijst en bij de gesprekken van Everton',async()=>{
 browser();
 const {ui_market_filters:M,world_recruitment:recruit,world_loans:loans}=await engine('ui/game.js','ui/career.js');
 const {w,t,b,p}=deadline();
 const report=R.report9(w,b,p);
 const depth=R.view14(w,b),need=R.recruitmentNeed(b,depth);
 const deskAI=D.loanSearch42(w);
 assert.ok(deskAI.offers.some(x=>x.p===p));
 const fees=[],read=L.loanFee12;
 let shortlist;
 try{
  L.loanFee12=function(world,player,share,option,seller,buyer){
   const fee=read.apply(this,arguments);
   if(player===p&&buyer===b&&share===1&&!option)fees.push(fee);
   return fee;
  };
  shortlist=deskAI.shortlist(b,depth,need);
 }finally{L.loanFee12=read}
 desk(w,b,true);
 assert.deepEqual(R.report9(w,b,p),report);
 // The old controlled club can advertise again after switching desks.
 const offered=D.loanSearch42(w).offers.filter(x=>x.t!==b);
 const active=offered.filter(x=>L.interest42(b,R.report9(w,b,x.p),0,need).interest>0);
 assert.ok(active.some(x=>x.p===p));
 const card=M.marketQuote(w,t.id,p,true,false);
 const standard=L.loanFee12(w,p,1,false,t,b);
 assert.deepEqual([card.weekly,card.fee],[Q.wage(p),standard]);
 assert.equal(fees[0],card.fee,'Voor de eerste rangschikking kent de AI dezelfde openbare huurprijs.');
 console.log('Everton · openbare naam en gesprekken',{
  gezien:offered.length,belang:active.length,rapport:report.confidence,loonkaart:card.weekly,
  loonrapport:report.week17,standaard:card.fee,voorstellen:shortlist.map(x=>x.p.name)
 });
 if(process.env.SSL_MARKET_BENCH!=='1')return;
 // Optional diagnostic. Absolute timings depend on CPU load. Compare
 // the same work with fresh per-round caches, never assert on a speed.
 const plain=(p,t)=>loans.loanFee12(w,p,1,false,t,b);
 const generic=p=>loans.loanFee12(w,p,1,false);
 const current=(p,t)=>M.marketQuote(w,t.id,p,true);
 let count=0,same=0,base=0,different=0;
 recruit.withViews14(w,()=>{
  for(const {p,t} of offered){
   const fee=plain(p,t),ordinary=M.marketQuote(w,t.id,p,true,false);
   if(fee!==generic(p))different++;
   if(ordinary){
    count++;
    if(ordinary.fee===fee&&ordinary.weekly===Q.wage(p))same++;
   }
   if(current(p,t)?.fee===ordinary?.fee)base++;
  }
 });
 console.log('Everton · vergelijking van openbare kaarten',{count,same,base,different});
 for(const rows of [active,offered]){
  const timings={};
  for(const [name,read] of Object.entries({rapport:p=>recruit.report9(w,b,p).week17,
   zonderClub:p=>generic(p)+Q.wage(p),standaard:(p,t)=>plain(p,t)+Q.wage(p),kaart:(p,t)=>current(p,t)?.fee})){
   const sample=[];
   for(let i=0;i<6;i++){
    const start=performance.now();
    const total=recruit.withViews14(w,()=>rows.reduce((n,x)=>n+(read(x.p,x.t)??0),0));
    if(i)sample.push(performance.now()-start);
    assert.ok(Number.isFinite(total));
   }
   timings[name]=Number(sample.sort((a,b)=>a-b)[2].toFixed(2));
  }
  console.log('Everton · mediaan in ms',rows.length,timings);
 }
});

// Reassess the existing price after a sporting result. The contract still
// has to be delivered. A forecast may neither transfer nor pay the player.
function chance({w,b,t,p},{offer,pact}){
 return L.tenant42(w,b,p,pact,offer,L.review42(w,t,b,p)).purchase49.chance;
}
test('40-03 · de definitieve titel en het Europese ticket zijn afzonderlijke gebeurtenissen',()=>{
 const fixture=deadline(),{w,t,b,p}=fixture;
 const title=quote(fixture,'title'),europe=quote(fixture,'europe');
 const before=[cash(t),cash(b)];
 const others=K.standings(w,b.country,b.division).map(x=>x.id).filter(id=>id!==b.id);
 w.pyramid={[b.country]:[]};
 for(const top of [false,true])for(const qualified of [true,false]){
  w.pyramid[b.country][b.division]=top?[b.id,...others]:[others[0],b.id,...others.slice(1)];
  w.nextEntries41=[[],[qualified?b.id:others[0]],[]];
  assert.equal(chance(fixture,title),Number(top));
  assert.equal(chance(fixture,europe),Number(qualified));
 }
 assert.deepEqual([cash(t),cash(b)],before);
 assert.ok(!p.loan&&t.roster.includes(p));
});

test('40-03 · de bekerwinnaar uit een hogere divisie kan al geplaatst zijn',()=>{
 const fixture=deadline(),{w,b}=fixture;
 const europe=quote(fixture,'europe');
 assert.equal(b.division,1);
 const c=b.country,rank=K.ranking(w).findIndex(x=>x.country===c);
 const places=K.slots[rank].reduce((n,x)=>n+x,0);
 const upper=K.standings(w,c,0).map(x=>x.id);
 const through=upper.slice(0,places-1);
 for(const id of upper.slice(through.length))w.teams[id].licence={action:'refuse',year:w.year+1};
 const order=[...through,b.id];
 // The last place can go to the highest eligible team in Everton's
 // division if the cup winner already occupies one of the first places.
 w.winners[c]=through[0];
 assert.ok(K.tickets(order,rank,w.winners[c]).some(x=>x.includes(b.id)));
 const possible=chance(fixture,europe);
 assert.ok(possible>0&&possible<1);
 // A different cup winner from a lower division uses that place.
 w.winners[c]=K.standings(w,c,2)[0].id;
 assert.ok(!K.tickets(order,rank,w.winners[c]).some(x=>x.includes(b.id)));
 assert.equal(chance(fixture,europe),0);
});

test('12-03 · Inter bespreekt zelf een titelclausule bij uitval. De eindrang bepaalt de afrekening',()=>{
 const scenario=absent=>{
  const {w}=deadline(),t=w.teams.c48,b=w.teams.c136;
  const goal=G.currentGoal45(w,b);
  assert.deepEqual([goal.type,goal.target],['rank',1]);
  const first=b.roster.slice().sort((x,y)=>Q.overall(y)-Q.overall(x))[0];
  if(absent)first.injuredUntil=w.day+9;
  const before=[cash(t),cash(b)];
  const bids=approach({w,t,b});
  return {w,t,b,before,first,bids};
 };
 const control=scenario(false);
 assert.equal(control.bids.length,0);
 const {w,t,b,before,first,bids}=scenario(true);
 const p=bids[0]?.p,l=p?.loan;
 assert.equal(l?.owner,t.id);
 assert.equal(l.purchase42.trigger,'title');
 assert.ok(b.roster.includes(p)&&!l.must28);
 console.log('Inter · opdracht, uitval en keuze',first.name,p.name,l.share,l.fee,l.option);
 for(const champion of [true,false]){
  const z=structuredClone(w),a=z.teams[b.id],s=z.teams[t.id];
  const q=a.roster.find(y=>y.id===p.id);
  z.day=L.optionDay14(z);
  L.reviewLoanOptions(z);
  L.returnLoans(z);
  assert.ok(q.loan&&!q.loan.must28);
  z.finished=true;
  const signed=L.resolve42(z,{[a.id]:{division:a.division,place:champion?1:2}});
  assert.equal(signed.has(p.id),champion);
  assert.equal(a.roster.includes(q),champion);
  assert.equal(s.roster.includes(q),!champion);
  const total=l.fee+(champion?l.option:0);
  assert.deepEqual([cash(s),cash(a)],[F.round9(before[0]+total),F.round9(before[1]-total)]);
 }
});

function delayedReceipt(delayed,human=false){
 const f=deadline(),{w,t,b}=f,start=[cash(t),cash(b)];
 desk(w,t,human);
 w.day--;
 // Keep the receivable and its counterparty. The earlier the wages
 // fall due, the less cash can be used until this instalment arrives.
 t.cash=F.round9(t.cash-delayed);
 w.globe20.bills.push({year:w.year,day:125,from:t.id,to:'c34',amount:delayed});
 F.accruePlayers11(w,t,D.portion11(w));
 F.settlePlayers11(w,t);
 const owed=t.playerDue11,wages=t.flows.playerCost11;
 assert.ok(owed>0&&F.budgetForecast(w,t).prudent29>0);
 return {...f,start,owed,wages};
}

test('12-03 · een latere ontvangst bij Chelsea kan tot een voorschot leiden. Na terugkeer blijft alleen de huursom',()=>{
 const advances=new Set(),ends=[];
 for(const delayed of [4500,6500]){
  const {w,t,b,start,wages,owed}=delayedReceipt(delayed);
  // Same employer, whole roster and ordinary memory of failed calls.
  // No named player, suggested clause, pay allocation or security.
  const calls={entries:[]};
  assert.equal(approach({w,t,b},calls).length,0);
  assert.ok(calls.entries.length);
  w.day++;
  const [bid]=approach({w,t,b},calls);
  const p=bid?.p,l=p?.loan;
  assert.equal(l?.owner,t.id);
  const {advance}=l.purchase42;
  assert.ok(advance>0&&advance<=l.option);
  advances.add(advance===l.option?'heel':'deel');
  assert.equal(t.playerDue11,0);
  assert.equal(F.balance9(w,t).optional,advance);
  assert.equal(cash(t),F.round9(start[0]-delayed-wages+l.fee+advance));
  assert.equal(cash(b),F.round9(start[1]-l.fee-advance));
  console.log('Chelsea · ontvangst, achterstand, huur, koop en vooruitbetaling',delayed,owed,p.name,l.fee,l.option,advance);
  w.day=125;
  D.day20(w);
  assert.equal(t.flows.term20,delayed+advance);
  w.day=L.optionDay14(w);
  L.reviewLoanOptions(w);
  L.returnLoans(w);
  w.finished=true;
  L.resolve42(w,{});
  L.resolve42(w,{});
  assert.ok(t.roster.includes(p)&&!p.loan);
  assert.equal(t.flows.term20,delayed);
  assert.equal(F.balance9(w,t).optional,0);
  const end=[cash(t),cash(b)];
  assert.deepEqual(end,[F.round9(start[0]-wages+l.fee),F.round9(start[1]-l.fee)]);
  ends.push(end);
 }
 assert.equal(advances.size,2);
 assert.deepEqual(ends[0],ends[1]);
});

test('H-M15 · een AI-aanvraag met voorschot blijft na bewaren vrij te beantwoorden. Een andere som is geen akkoord',async()=>{
 browser();
 const {world_storage:S}=await engine('ui/game.js','ui/month.js');
 const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 const forms=new Set();
 for(const amount of [4500,6500]){
  const f=delayedReceipt(amount,true);
  // No public rental advert here. The other manager can contact a
  // known player and the parent can take a day to think about it.
  const prior=[cash(f.t),cash(f.b),f.owed];
  approach(f);
  const [offer]=L.requests49(f.w);
  assert.deepEqual([offer.day,offer.until],[25,26]);
  const {security42,purchase42:x}=offer;
  forms.add(security42);
  assert.equal(x.advance,security42==='part'?Math.ceil(offer.option/2):offer.option);
  assert.equal(x.deposit,0);
  assert.ok(S.validWorld(f.w));
  const {w,t,b,p}=chelsea(await reload(f.w));
  assert.equal(offer.id,p.id);
  assert.deepEqual(L.requests49(w),[offer]);
  assert.deepEqual([cash(t),cash(b),t.playerDue11],prior);
  // Reject changed copies of a live request and inconsistent saved data.
  for(const changed of [{security42:'none'},{security42:'invalid'},
    ...[{advance:x.advance-1},{advance:x.advance+1},{deposit:1},{later:1}].map(fields=>({purchase42:{...x,...fields}}))]){
   const wrong={...offer,...changed};
   assert.equal(L.replyRequest49(w,wrong,true).ok,false);
   const saved={...w,rentRequests49:[wrong]};
   assert.equal(L.validRequests49(saved),false);
   assert.equal(S.validWorld(saved),false);
  }
  for(const action of ['weigeren','verlopen']){
   const {w:z,t:s,b:a,p:q}=chelsea(structuredClone(w));
   z.day=offer.until;
   if(action==='weigeren')assert.ok(L.replyRequest49(z,offer,false).ok);
   else{z.day++;L.pruneRequests49(z)}
   assert.equal(L.requests49(z).length,0);
   assert.equal(L.replyRequest49(z,offer,true).ok,false);
   assert.deepEqual([cash(s),cash(a),s.playerDue11],prior);
   assert.ok(s.roster.includes(q)&&!q.loan);
  }
  w.day=offer.until;
  assert.ok(L.replyRequest49(w,offer,true).ok);
  assert.equal(L.replyRequest49(w,offer,true).ok,false);
  const {w:z,t:s,b:a,p:q}=chelsea(await reload(w));
  assert.equal(L.requests49(z).length,0);
  assert.equal(L.replyRequest49(z,offer,true).ok,false);
  assert.ok(a.roster.includes(q)&&!s.roster.includes(q));
  assert.equal(q.loan.start,offer.until);
  assert.deepEqual([q.loan.fee,q.loan.share,q.loan.option,q.loan.purchase42.advance],
   [offer.fee,offer.share,offer.option,x.advance]);
  assert.equal(s.playerDue11,0);
  assert.equal(cash(s),F.round9(prior[0]+x.advance+offer.fee-prior[2]));
  assert.equal(cash(a),F.round9(prior[1]-offer.fee-x.advance));
  console.log('Aanvraag · voor en na laden',security42,offer.fee,offer.option,x.advance);
 }
 assert.deepEqual(forms,new Set(['part','paid']));
});
