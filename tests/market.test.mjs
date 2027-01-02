import {oudeBeginstand} from './beginstand.mjs';
// De vier vaste onderhandelings- en huurgrenzen horen bij de toenmalige spelers. De andere gevallen gebruiken de nieuwe selectie.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {core_players:Q,world_career:C,world_deals:D,world_market:M,world_prices:P,world_recruitment:R,world_incoming:I,world_loans:L,world_finance:F,world_licence:V}=await engine();

// Amounts use thousands of euros. Only tests fast-forward the calendar
// between market events. No substitute match or transfer model is used.
function world(w=C.createWorld('c0',123)){
  // Keep the four bidders' reserves from the original market scenario.
  // The deficit and withdrawal cases still change their actual cash.
  for(const [id,cash] of Object.entries({c0:8766.396,c1:7925.013,c2:5707.959,c3:3149.226})){
    const t=w.teams[id];
    t.cash=t.opening=cash;
    t.start9=F.balance9(w,t).equity;
  }
  return w;
}
function owner(w,p){
  const found=Object.values(w.teams).filter(t=>t.roster.some(x=>x.id===p.id));
  const all=[...found.flatMap(t=>t.roster),...w.free].filter(x=>x.id===p.id);
  assert.equal(all.length,1);
  return found[0]?.id??'free';
}
function deferred(w,signing) {
  const {c0:buyer,c1:seller}=w.teams,p=seller.roster.at(-1);
  w.day=51;
  const price=P.askingPrice(w,seller,p,0,buyer),start=buyer.cash;
  assert.ok(M.offer(w,seller.id,p.id,price,3,10,undefined,undefined,{today14:true,sign28:signing}));
  M.settleOffers(w);
  const x=M.agreement14(w,p);
  assert.equal(x.fee,price);
  assert.equal(x.signing,signing);
  assert.equal(owner(w,p),seller.id);
  assert.equal(F.round9(buyer.cash),F.round9(start-price-signing));
  assert.equal(M.commitments14(w,buyer).weekly,x.weekly);
  assert.equal(F.wagePlan10(w,buyer).committed14,x.weekly);
  assert.equal(w.moves,0);
  assert.equal(M.offer(w,seller.id,p.id,price),false);
  return x;
}

test('Uitgesteld akkoord na herladen – eenmalige betaling en juiste historische aankoopkosten',()=>{
  for (const signing of [5,0]) {
    const initial=world(), x=deferred(initial,signing);
    const w=JSON.parse(JSON.stringify(initial));
    const buyer=w.teams[x.to],seller=w.teams[x.from],before=[buyer.cash,seller.cash];
    w.day=x.start-1;
    M.processForward14(w);
    assert.equal(owner(w,x),x.from);
    w.day++;
    M.processForward14(w);
    M.processForward14(w);
    assert.equal(owner(w,x),x.to);
    assert.equal(w.moves,1);
    assert.deepEqual([buyer.cash,seller.cash],[before[0],F.round9(before[1]+x.fee)]);
    assert.equal(buyer.flows.depot14,0);
    assert.equal(buyer.flows.fees||0,signing);
    assert.equal(buyer.flows.signings,x.fee);
    assert.equal(F.refund14(w,buyer,x),false);
    const p=buyer.roster.find(a=>a.id===x.id);
    assert.equal(w.hall32.buys[x.to+'|'+x.id].signing,signing);
    assert.equal(p.purchase32.cost,x.fee+signing+52*x.weekly);
  }
});

test('Cluboptie – behoud loon en rol, alleen een verlengingsbelofte is hiermee nagekomen',()=>{
  const w=world(),t=w.teams.c0;
  for(const [i,kind] of [[0,'pay'],[2,'extend'],[5,'role']]){
    const p=t.roster[i],flags={extend:true};
    p.contract=1;
    const q=M.renewalTerms(w,p.id,2,undefined,undefined,flags);
    assert.ok(q.accept&&q.affordable);
    const cash=t.cash;
    assert.ok(M.renew(w,p.id,2,undefined,undefined,flags));
    assert.equal(t.cash,cash-q.fee);
    assert.ok(D.relations21.pact(w,t,p,kind));
    const prior=[p.week17,p.mood17.role,t.cash];
    assert.equal(M.extendOption(w,t,p),true);
    assert.equal(M.extendOption(w,t,p),false);
    assert.equal(p.contract,3);
    assert.equal(p.terms20.extend,false);
    assert.equal(p.life20.events.filter(e=>e[2]==='Optie gelicht').length,1);
    assert.deepEqual([p.week17,p.mood17.role,t.cash],prior);
    if(kind==='extend'){
      assert.equal(p.rel21.review.kept,true);
      assert.equal(p.mood17.promise20,undefined);
    }else{
      assert.equal(p.mood17.promise20.kind,kind);
      assert.equal(p.rel21.paidTalk14,undefined);
    }
  }
});

test('Drie bieders – één winnaar, tegenbod, afbreken en herbeoordelen na kasverlies',()=>{
  for (const action of ['pass','match','withdraw']){
    const w=world(oudeBeginstand(123)),{c0:b,c1:s,c2:r,c3:a}=w.teams,p=s.roster.at(-1),price=2600;
    const bids=[r,a].map((t,i)=>{
      // Submit the two deliberate wage premiums directly. A board that
      // does not like the default terms need not make a third opening
      // offer first. Both proposals face the actual permit and reply.
      const role=R.minutes42(w,t,R.report9(w,t,p)).role;
      const deal=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3,role),{},price);
      assert.ok(deal?.willing);
      deal.weekly=D.euros17(deal.weekly*(i?1.3:2));
      assert.ok(D.response42(w,t,p,deal,deal.weekly).agreed);
      assert.ok(M.permitBid11(w,t,price,deal.fee,deal.weekly).ok);
      assert.ok(D.withinOwner21(t,price,deal.weekly,w));
      assert.ok(F.sustainableSigning(w,t,{...p,week17:deal.weekly},
        price+deal.fee+D.due20(w,t),0,w.day,null,deal));
      return {seller:s,p,fee:price,deal};
    });
    assert.ok(M.offer(w,s.id,p.id,price));
    assert.ok(M.hold28(w,r,bids[0]));
    assert.ok(M.hold28(w,a,bids[1]));
    assert.equal(w.tenders28.length,2);
    w.day=w.offers[0].due;
    M.settleOffers(w); M.resolve28(w);
    assert.equal(w.offers[0].state,'counter');
    // The requested salary must match the sporting and financial
    // package. A different role can require a different weekly amount.
    // Evaluate both as submitted packages. A new enquiry would instead
    // ask the agent to reprice the deal against all its competitors.
    const counter=w.offers[0];
    const matched=M.standing14(w,b,{...counter,state:'open',week17:counter.personal17},p);
    const original=M.standing14(w,b,{...counter,state:'open'},p);
    const rival=M.live28(w,p,b);
    assert.ok(counter.personal17>counter.week17);
    assert.ok(matched&&rival&&matched.score+1e-8>=rival.score);
    assert.ok(!original||original.score<rival.score);
    assert.equal(w.moves,0);
    if(action==='withdraw')r.cash=0;
    const clubs=[b,s,r,a],before=clubs.map(t=>t.cash);
    if(action==='match')assert.ok(M.acceptCounter(w,p.id));
    M.resolve28(w,true); M.resolve28(w,true); M.settleOffers(w);
    const winner=action==='pass'?r:action==='match'?b:a;
    assert.equal(owner(w,p),winner.id);
    assert.equal(w.moves,1);
    assert.equal(w.tenders28.length+w.offers.length,0);
    assert.deepEqual(clubs.map((t,i)=>F.round9(t.cash-before[i])),clubs.map(t=>
      t===s?price:t===winner?-price-(t.flows.fees||0):0));
  }
});

test('Eerst verkopen – tekort, te lage loonruimte, geldige keten en verval',()=>{
  // Both sales cover the transfer and signing fee. The smaller sale
  // leaves too little room for wages only with the smaller reserve.
  for (const [reserveCash,sale,success] of [[1000,0,false],[1000,2200,false],[1000,9800,true],[1900,2200,true]]){
    const w=world(oudeBeginstand(123)),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),reserve=b.roster[5];
    b.cash=reserveCash;s.cash=30000;
    const price=2700;
    assert.equal(M.offer(w,s.id,p.id,price),false);
    assert.ok(M.offer(w,s.id,p.id,price,3,0,undefined,undefined,{dependent:true,today14:true}));
    const offer=w.offers[0];
    M.settleOffers(w);
    assert.equal(offer.wait20,'Wacht op verkoop');
    assert.equal(w.moves,0);
    assert.equal(b.cash,reserveCash);
    let fee=0;
    if(sale){
      const deal=D.aiDeal(w,s,reserve,b,sale);
      assert.ok(deal);
      fee=deal.fee;
      I.submit28(w,s,{seller:b,p:reserve,fee:sale,deal});
      assert.ok(I.acceptInterest(w));
      assert.equal(I.acceptInterest(w),false);
      assert.equal(b.cash,reserveCash+sale);
      assert.ok(b.cash>=price+offer.signing);
    }
    for(w.day=1;w.day<=offer.expires+1;w.day++)M.settleOffers(w);
    assert.equal(owner(w,p),success?b.id:s.id);
    assert.equal(owner(w,reserve),sale?s.id:b.id);
    assert.equal(w.moves,Number(!!sale)+Number(success));
    assert.equal(w.offers.length,0);
    assert.equal(b.cash,reserveCash+sale-(success?price+offer.signing:0));
    assert.equal(s.cash,30000-sale-fee+(success?price:0));
    if(sale&&!success){
      assert.equal(w.bidLog[0].reason17,'Er dreigt een tekort bij de jaarafrekening.');
      const letter=w.news.find(n=>n.msg.includes('Contract afgewezen')&&n.msg.includes(p.name));
      assert.ok(letter?.msg.includes(w.bidLog[0].reason17));
      assert.doesNotMatch(letter.msg,/wil meer zekerheid over de loonbetaling/);
      assert.match(letter.msg,/afrekening|seizoen|betaling|tekort|loonkosten|kas|dag/i);
    }
    if(success)assert.equal(w.news.find(n=>n.msg.includes(p.name+' tekent voor'))?.msg,p.name+' tekent voor 3 seizoenen.');
    if(!sale)assert.match(w.bidLog[0].reason17,/directe betaling/);
  }
});

test('Herstelverkoop – het bestuur zoekt een koper, alleen opbrengst lost achterstand af',()=>{
  const w=world(),{c0:b,c1:s}=w.teams;
  s.cash=-300;s.playerDue11=180;
  assert.ok(D.recoverySale11(w,s));
  D.listForRecovery11(w,s);
  const p=s.roster.find(a=>a.available20===w.year);
  assert.ok(p);
  assert.deepEqual([s.cash,s.playerDue11],[-300,180]);
  const price=P.askingPrice(w,s,p,0,b)+150;
  assert.ok(M.offer(w,s.id,p.id,price,3,0,undefined,undefined,{today14:true}));
  M.settleOffers(w);w.day=1;M.settleOffers(w);
  assert.equal(owner(w,p),b.id);
  assert.equal(s.cash,price-480);
  assert.equal(s.flows.playerPaid11,180);
  assert.equal(s.playerDue11,0);
  assert.equal(D.recoverySale11(w,s),false);
});

test('Drie overstappen – clausules ineens, doorverkoop alleen over winst en alleen aan voorganger',()=>{
  const w=world(),{c0:b,c1:s,c2:r}=w.teams,p=s.roster.at(-1);
  // Check conservation in whole euros, including the last euro of each
  // separate balance. Decimal thousands are not exact binary fractions.
  const euros=n=>Math.round(n*1000);
  const total=()=>[b,s,r].reduce((sum,t)=>sum+euros(t.cash)+euros(t.flows.fees||0),0);
  const before=total();
  w.day=26;
  for(const [from,to,fee,percent,buyout,share] of [
    [s,b,3000,20,4000,0],[b,r,4000,10,6000,200],[r,s,6000,0,0,200],
  ]){
    w.club=to.id;
    const paying=to.cash,receiving=from.cash;
    if(share){
      assert.equal(P.clause28(p),fee);
      assert.equal(M.offer(w,from.id,p.id,fee,3,0,undefined,undefined,{split:true}),false);
      assert.equal(D.resaleShare(p,from.id,p.sellOn.price-1),0);
    }
    const flags=buyout?{buyout:true,releasePrice28:buyout,today14:true}:{today14:true};
    assert.ok(M.offer(w,from.id,p.id,fee,3,percent,undefined,undefined,flags));
    const signing=w.offers[0].signing,prior=p.sellOn?.club;
    M.settleOffers(w);
    assert.equal(owner(w,p),to.id);
    assert.equal(to.cash,paying-fee-signing);
    assert.equal(from.cash,receiving+fee-share);
    assert.equal(w.deals[0].share||0,share);
    assert.equal(w.deals[0].beneficiary,prior);
    assert.equal(w.globe20.bills.length,0);
    assert.equal(p.sellOn?.percent||0,percent);
    w.day=Math.max(164,w.day+1);
  }
  assert.equal(w.moves,3);
  assert.equal(total(),before);
});

test('Termijnbetaling op de deadline – oneven bedrag, dekking en geen dubbele incasso',()=>{
  const w=world(),{c0:b,c1:s}=w.teams,p=s.roster.at(-1);
  // The new opening reserve may not convince the player. Keep the
  // payment test independent of his security check and test it separately.
  b.cash=16000;
  const before=[b.cash,s.cash];
  w.day=26;
  assert.ok(M.offer(w,s.id,p.id,3245,3,0,undefined,undefined,{split:true}));
  const o=w.offers[0];
  assert.equal(o.due,26);assert.equal(o.expires,26);
  M.settleOffers(w);
  assert.deepEqual([b.cash,s.cash].map(F.round9),[F.round9(before[0]-1623-o.signing),F.round9(before[1]+1623)]);
  assert.equal(D.due20(w,b),1622);
  assert.equal(w.globe20.bills.length,1);
  w.year++;w.day=1;
  const control=structuredClone(w);
  control.globe20.bills=[];
  D.day20(control); D.day20(w);
  assert.equal(b.cash,control.teams.c0.cash-1622);
  assert.equal(s.cash,control.teams.c1.cash+1622);
  assert.equal(D.due20(w,b),0);
  const cash=[b.cash,s.cash];
  D.day20(w);
  assert.deepEqual([b.cash,s.cash],cash);
  assert.equal(w.globe20.bills.length,0);
});

test('Faillissement verkoper – depot eenmaal terug, resterende vordering naar de boedel',()=>{
  const w=world(),{c0:b,c1:s}=w.teams,initial=b.cash;
  const x=deferred(w,5);
  D.spread20(w,b,s,s.roster[0],3200,{split:true});
  s.cash=-9e6;w.day=56;V.distress22(w);
  assert.equal(s.deadline22.day,70);
  w.day=70;V.distress22(w);
  assert.ok(s.insolvent22);
  assert.equal(w.forward14.length,0);
  assert.equal(F.round9(b.cash),F.round9(initial+1600));
  assert.equal(b.flows.depot14,0);
  assert.equal(F.refund14(w,b,x),false);
  assert.equal(owner(w,x),'free');
  const bill=w.globe20.bills[0],estate=w.estates22[bill.estate22-1];
  assert.equal(estate.id,s.id);
  assert.equal(bill.amount,1600);
  w.year++;w.day=1;
  D.day20(w);
  assert.equal(estate.received,1600);
  assert.equal(estate.paid11+estate.unpaid11,estate.claims11);
  assert.equal(w.globe20.bills.length,0);
  assert.equal(b.flows.term20,0);
});

test('Huur – loondeling, koopoptie op datum, eenmalig betalen of terugkeer',()=>{
  for(const exercise of [true,false]){
    const w=world(),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),start=[b.cash,s.cash];
    assert.equal(L.borrow(w,s.id,p.id,.5,true),false);
    b.roster.splice(4);
    const payroll=()=>F.playerCost11(w,b).payroll+F.playerCost11(w,s).payroll;
    const before=payroll();
    const [half,three,full]=[.5,.75,1].map(share=>L.loanTerms(w,s.id,p.id,share,true));
    assert.ok(half.fee>three.fee&&three.fee>full.fee);
    assert.ok(L.borrow(w,s.id,p.id,.5,true));
    assert.equal(owner(w,p),b.id);
    assert.equal(p.loan.owner,s.id);
    assert.equal(L.onLoan22(w,s).length,1);
    assert.equal(F.round9(payroll()),F.round9(before));
    assert.equal(L.buyLoan(w,p.id),false);
    assert.equal(M.renew(w,p.id),false);
    w.day=L.optionDay14(w);
    if(exercise){
      assert.ok(L.buyLoan(w,p.id));
      assert.equal(L.buyLoan(w,p.id),false);
      assert.equal(owner(w,p),b.id);
      assert.equal(p.week17,half.agreed17.weekly);
    }else{
      L.returnLoans(w);
      assert.equal(owner(w,p),s.id);
      assert.equal(F.round9(payroll()),F.round9(before));
    }
    const due=half.fee+(exercise?half.option:0);
    assert.deepEqual([b.cash,s.cash],[start[0]-due,start[1]+due]);
    assert.equal(L.onLoan22(w,s).length,0);
    assert.equal(p.loan,undefined);
  }
});

test('Terugroepen – een halve euro naar boven afronden volgens de loonkalender',()=>{
  const loan={start:13,fee:7};
  // S2, seed 32671. On the 172-day calendar there are 48 pay weeks
  // left on day 13 and 33 on day 63. EUR 7000 * 33/48 = EUR 4812.50.
  assert.equal(L.refund27({day:13},loan),7);
  assert.equal(L.refund27({day:63},loan),4.813);
  assert.equal(L.refund27({day:172},loan),0);
  // On the 320-day calendar the same dates give a ratio of 251/299.
  assert.equal(L.refund27({day:63,long16:true},loan),5.876);
  assert.equal(L.refund27({day:320,long16:true},loan),0);
});

test('Verplichte overname – volledige koopsom in depot, eenmalig uitkeren of terugbetalen',()=>{
  for(const close of [false,true]){
    const w=world(),{c0:b,c1:s}=w.teams,p=s.roster[7];
    p.contract=3;p.available20=w.year;
    const start=[b.cash,s.cash],flags={rights:0,goal:0,must28:true};
    assert.equal(L.borrow(w,s.id,p.id,.75,true,flags),false);
    b.roster.splice(4);
    assert.ok(L.borrow(w,s.id,p.id,.75,true,flags));
    const {fee,option}=p.loan;
    assert.equal(b.flows.depot14,-option);
    assert.deepEqual([b.cash,s.cash],[start[0]-fee-option,start[1]+fee]);
    if(close){
      L.returnLoans(w,s.id);
    }else{
      w.day=L.optionDay14(w);
      L.reviewLoanOptions(w);
      L.reviewLoanOptions(w);
    }
    const due=fee+(close?0:option);
    assert.equal(owner(w,p),close?s.id:b.id);
    assert.deepEqual([b.cash,s.cash],[start[0]-due,start[1]+due]);
    assert.equal(b.flows.depot14,0);
    assert.equal(p.loan,undefined);
  }
});

test('Transfervrij buiten de periode – tekengeld, geen koopsom en geen tweede inschrijving',()=>{
  const w=world(),b=w.teams.c0,start=b.cash;
  w.day=51;
  // A low wage can legitimately produce a zero signing fee. This
  // payment test needs a player actually asking for an advance.
  const p=w.free.find(x=>{
    const q=D.proposal(w,b,x,undefined,3);
    return q.willing&&q.fee>0&&M.permitBid11(w,b,0,q.fee,q.weekly).ok;
  });
  assert.ok(p);
  assert.equal(M.windowOpen(w,b.id),false);
  assert.equal(M.offer(w,'free',p.id,1),false);
  assert.equal(M.offer(w,'free',p.id,0,3,10),false);
  assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{today14:true}));
  const fee=w.offers[0].signing;
  assert.ok(fee>0);
  M.settleOffers(w);w.day++;M.settleOffers(w);
  assert.equal(owner(w,p),b.id);
  assert.equal(M.offer(w,'free',p.id,0),false);
  assert.equal(b.cash,start-fee);
  assert.equal(w.globe20.activity.free,1);
  assert.equal(w.deals[0].fee,0);
});

test('Scoutinginteresse is geen bod en vervalt. Ambitie kan een hoger loon uitsluiten',()=>{
  const w=world(oudeBeginstand(123)),{c0:b,c1:s,c2:r,c33:low}=w.teams,p=s.roster.at(-1),star=b.roster[0];
  const info=()=>D.agent28(w,b,p);
  assert.deepEqual(info().interest,[]);
  P.follow28(w,r,p,R.plans14(w,r),1);
  assert.deepEqual(info().interest,[r.id]);
  assert.equal(info().offers,0);
  w.day=w.follow28[p.id][r.id]+1;
  P.refresh28(w);
  assert.deepEqual(info().interest,[]);
  const q=D.proposal(w,low,star,b);
  assert.match(q.reason,/ambitie/);
  w.club=low.id;
  low.cash=100000;
  assert.equal(M.offer(w,b.id,star.id,40000,3,0,q.role,q.weekly*2),false);
  assert.deepEqual([w.offers.length,owner(w,star),low.cash],[0,b.id,100000]);
});

test('Promotie – premie en loonstap alleen bij stijgen, termijn alleen bij vervulde voorwaarde',()=>{
  for(const up of [false,true]){
    const w=world(),{c8:b,c1:s}=w.teams,p=b.roster[0];
    assert.equal(b.division,1);
    p.contract=2; // The promotion clause changes next season's salary.
    const x=p.terms20=D.options20(w,b,p,{adjust:true,promotion:true,extra:true});
    const start=b.cash,weekly=p.week17;
    D.spread20(w,b,s,p,1000,x);
    assert.equal(D.due20(w,b),0);
    if(up)b.division--;
    D.movement11(w,b,{division:1});
    assert.equal(p.week17,up?D.euros17(weekly*1.12):weekly);
    assert.equal(b.cash,start-(up?x.promotion:0));
    w.year++;w.day=1;
    assert.equal(D.due20(w,b),up?x.extra:0);
    D.day20(w);
    assert.equal(s.flows.term20||0,up?x.extra:0);
    assert.equal(w.globe20.bills.length,0);
  }
});

test('Activering op dag 26 – clausule drukt de vraagprijs, akkoord vereist volledige dekking',()=>{
  for(const response of ['accept','short','split']){
    const w=world(),{c0:b,c1:s}=w.teams,p=s.roster.at(-1),start=[b.cash,s.cash];
    w.day=26;
    assert.ok(P.askingPrice(w,s,p,0,b)>1000);
    p.terms20=D.options20(w,s,p,{buyout:true,releasePrice28:1000});
    assert.equal(P.askingPrice(w,s,p,0,b),1000);
    assert.ok(M.offer(w,s.id,p.id,950,3,0,undefined,undefined,{split:response==='split'}));
    M.settleOffers(w);
    const o=w.offers[0];
    assert.equal(o.ask,1000);
    assert.equal(o.state,'counter');
    assert.deepEqual([b.cash,s.cash],start);
    if(response==='short')b.cash=start[0]=1000+o.signing-1;
    const ok=response==='accept';
    assert.equal(M.acceptCounter(w,p.id),ok);
    assert.equal(owner(w,p),ok?b.id:s.id);
    assert.deepEqual([b.cash,s.cash],ok?[start[0]-1000-o.signing,start[1]+1000]:start);
    assert.equal(w.globe20.bills.length,0);
  }
});

test('Contracteinde – ongebruikte cluboptie vervalt, AI kan dezelfde optie benutten',()=>{
  // Isolate the annual contract pass with the starting order in every
  // division. These synthetic positions are never counted as league results.
  const w=world(),{c0:b,c1:s}=w.teams,p=b.roster[0],ai=s.roster[0],positions={};
  p.contract=1;
  p.terms20=D.options20(w,b,p,{extend:true});
  ai.terms20=D.options20(w,s,ai,{extend:true});
  ai.contract=1;
  w.day=172;
  M.finalReview42(w,b);
  M.finalReview42(w,s);
  assert.equal(p.contract,1);
  assert.equal(ai.contract,2);
  // An unused option cannot be taken after player development is revealed.
  const late=w.teams.c2,missed=late.roster[0];
  missed.contract=1;
  missed.terms20=D.options20(w,late,missed,{extend:true});
  w.finished=true;
  assert.equal(M.extendOption(w,late,missed),false);
  w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[
    country,w.strength[country].map((_,division)=>Object.values(w.teams)
      .filter(t=>t.country===country&&t.division===division).map((t,i)=>{
        positions[t.id]={division,place:i+1};
        return t.id;
      }))
  ]));
  M.annual(w,positions);
  assert.equal(owner(w,missed),'free');
  assert.equal(owner(w,p),'free');
  assert.equal(p.contract,0);
  assert.equal(p.terms20,undefined);
  assert.equal(M.extendOption(w,b,p),false);
  assert.equal(owner(w,ai),s.id);
  assert.equal(ai.contract,1);
  assert.equal(ai.terms20.extend,false);
  assert.equal(ai.life20.events.at(-1)[2],'Optie gelicht');
});

test('Huur van een reserve – de verwachte selectiekrapte telt één keer',()=>{
  const w=world(oudeBeginstand(123)),t=w.teams.c44;
  t.roster=t.roster.slice(0,6);
  // The receiving scout determines the projected rank. The previous
  // example now comes fourth, so select a real sixth man by that report.
  const p=w.teams.c0.roster.find(a=>{
    const level=Q.overall(R.report9(w,t,a));
    return t.roster.filter(b=>Q.overall(b)>level).length===5;
  });
  assert.ok(p);
  p.contract=3;
  const quote=L.loanDestinations(w,p.id,1,false).find(o=>o.t===t);
  assert.equal(quote?.place,6);
  const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth),report=R.report9(w,t,p);
  assert.ok(depth.pressure>0);
  const estimate={...report,potential:Q.overall(report)};
  // The receiving club evaluates minutes and cover independently of
  // what it pays. The fee still matters at the funding and tenant checks.
  const score=R.recruitScore(t,estimate,0,need,true);
  assert.ok(quote.fee>0);
  assert.ok(Math.abs(quote.interest-(score-.4))<1e-8);
  assert.equal(quote.interest,L.interest42(t,report,0,need).interest);
  assert.equal(L.interest42(t,report,R.spending44(t,depth)+1,need).interest,-Infinity);
});
