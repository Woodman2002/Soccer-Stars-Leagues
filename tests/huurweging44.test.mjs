import {oudeBeginstand} from './beginstand.mjs';
// Herhaal de concrete huur- en minutenafwegingen met de oude concurrenten in de selectie.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_deals:D,world_loans:L,world_recruitment:R}=await engine();
const sample=oudeBeginstand(23901,null);
function desk(from='c262',to='c226',id='p6hsh8b-8',stronger=true){
 const w=structuredClone(sample),s=w.teams[from],t=w.teams[to],p=s.roster.find(a=>a.id===id);
 // Two extra points for the competing fifth player keep the 45/50%
 // boundary test meaningful. Also check the unchanged squad below.
 if(to==='c226'&&stronger){
  const claes=t.roster.find(a=>a.id==='p1g3yuon-4');
  for(const key of ['power','aim','mass','stamina'])claes[key]+=2;
 }
 const report=R.report9(w,t,p),review=L.review42(w,s,t,p,report);
 const answer=D.proposal(w,t,p,s,2,undefined,'loan');
 assert.ok(answer.willing);
 const seen=new Set([id]),order={seen,choices:[],pledged:new Set(),held:0,heldPay:0,discussed:seen};
 return {w,s,t,p,review,answer,order};
}
test('Huurweging 1. De inschatting van Eupen kan het belang van Renato Pires niet vervangen',()=>{
 const {w,s,t,p,review,answer}=desk();
 assert.ok(review.chance>.72&&answer.share42<.43);
 for(const side of [0,1,2])for(const goal of [50,45]){
  const pact=L.offer27(w,s,t,p,1,false,{goal,rights:1},side,review);
  const x=L.preference42(w,s,t,p,{fee:12,pact},answer);
  const high=L.preference42(w,s,t,p,{fee:130,pact},answer);
  assert.equal(x.player,high.player);
  assert.ok(high.ownerScore>x.ownerScore);
  assert.ok(goal===50?x.player<0:x.player>0);
  // A second correction for the same shortfall would also reject 45%.
  assert.equal(pact.preference,x.player);
  assert.equal(pact.ok,goal===45);
 }
});
for(const tenant of [true,false])test('Huurweging 2. '+(tenant?
 'De gebruiker kan als huurder wel 45% toezeggen, maar 50% wijst de speler af':
 'De verhuurder kan de speler overtuigen, maar de andere club ziet verlies van speeltijd voor de eigen selectie'),()=>{
 const {w,s,t,p,review}=desk();
 w.unemployed20=false;w.club=tenant?t.id:s.id;
 const act=goal=>tenant?L.borrow(w,s.id,p.id,1,false,{goal,rights:1}):L.lend(w,p.id,t.id,1,false,{goal,rights:1});
 const cash=t.cash,home=s.cash,count=t.roster.length;
 assert.equal(act(50),false);
 assert.equal(p.loan,undefined);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,cash);assert.equal(s.cash,home);
 if(!tenant){
  // The receiving side still weighs lost playing time in its own
  // squad. The player accepts this goal but Eupen can still decline.
  const pact=L.offer27(w,s,t,p,1,false,{goal:45,rights:1},1,review);
  const terms=L.loanDestinations(w,p.id,1,false).find(a=>a.t===t);
  assert.ok(pact.ok&&pact.preference>0);
  assert.equal(terms.fee,12);
  const result=L.tenant42(w,t,p,pact,terms,review);
  assert.ok(result.score<0&&result.score+result.opportunity>0);
  assert.equal(act(45),false);
  assert.equal(p.loan,undefined);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
  assert.equal(t.cash,cash);assert.equal(s.cash,home);
  return;
 }
 assert.ok(act(45));
 assert.equal(t.roster.length,count+1);assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(p.loan.pact27.goal,45);assert.equal(p.loan.fee,12);
 assert.equal(t.cash,cash-12);assert.equal(s.cash,home+12);
});
// The earlier shortlist treated Pires as an immediate improvement.
// With no absences the report leaves enough doubt to keep the nine.
// A temporary absence makes cover useful without altering the fee.
function absence(t){
 const reserve=t.roster.find(a=>a.id==='p1cs3mcz-8');
 assert.equal(reserve.name,'Lander Janssens');
 reserve.injuredUntil=24;
}
test('Huurweging 2b. Renato wil komen, maar met de volledige groep kan Eupen het risico afwijzen',()=>{
 const {w,s,t,p,review,order}=desk('c262','c226','p6hsh8b-8',false);
 const depth=R.view14(w,t),search=D.loanSearch42(w);
 const terms={share:1,fee:L.loanFee12(w,p,1,false,s,t,review)};
 const pact=L.offer27(w,s,t,p,1,false,{goal:45,rights:1},1,review);
 const cost=L.tenant42(w,t,p,pact,terms,review);
 assert.ok(pact.ok&&pact.preference>0&&review.report.margin49>0);
 assert.equal(terms.fee,10);
 assert.ok(cost.score<0);
 // A diagnostic on the same estimate, excluding only the downside.
 const noRange={...review,report:{...review.report,margin49:0}};
 const certain=L.tenant42(w,t,p,pact,terms,noRange);
 assert.equal(certain.opportunity,cost.opportunity);
 assert.ok(certain.score>0);
 const old=[t.cash,s.cash,t.roster.length,s.roster.length];
 assert.equal(search.shortlist(t,depth,R.recruitmentNeed(t,depth),order).length,0);
 search.settle(new Map([[t,order]]));
 w.unemployed20=false;w.club=s.id;
 assert.equal(L.lend(w,p.id,t.id,1,false,{goal:45,rights:1}),false);
 assert.deepEqual([t.cash,s.cash,t.roster.length,s.roster.length],old);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p)&&!p.loan);
});
test('Huurweging 2c. Bij uitval op de bank sluit dezelfde verhuurder voor 45% een akkoord',()=>{
 const {w,s,t,p}=desk('c262','c226','p6hsh8b-8',false);
 absence(t);
 w.unemployed20=false;w.club=s.id;
 const cash=t.cash,home=s.cash,count=t.roster.length;
 assert.ok(L.lend(w,p.id,t.id,1,false,{goal:45,rights:1}));
 assert.equal(t.roster.length,count+1);assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(p.loan.pact27.goal,45);assert.equal(p.loan.fee,10);
 assert.equal(t.cash,cash-10);assert.equal(s.cash,home+10);
});
test('Huurweging 3. Een club kan zonder huurder achterblijven of een ander akkoord voor dezelfde speler vinden',()=>{
 for(const [option,held] of [[false,0],[true,0],[true,312.609]]){
  const {w,s,t,p,order}=option?desk('c14','c225','pd9t2b7-7'):desk();
  // A concurrent bid can leave only €5,000 for the rental fee.
  // This is a reservation in the shortlist, not a payment.
  if(held)order.held=order.heldBids=held;
  const search=D.loanSearch42(w),depth=R.view14(w,t);
  const payroll=club=>Math.round(1000*F.playerCost11(w,club).payroll);
  const before=[payroll(t),payroll(s),s.cash];
  assert.ok(search.offers.some(x=>x.p===p));
  const bids=search.shortlist(t,depth,R.recruitmentNeed(t,depth),order);
  assert.ok(bids.every(x=>x.player>=0&&x.pact.ok));
  assert.equal(bids.length,Number(option));
  const cash=t.cash;
  search.settle(new Map([[t,order]]));
  if(!option){
   assert.equal(t.cash,cash);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
  }else{
   assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
   // With only €5,000 free today the optional deal no longer fits.
   // The club can instead accept the risk if it wins promotion.
   assert.equal(p.loan.option,held?340:348);
   assert.equal(p.loan.option,bids[0].option);
   assert.equal(!!p.loan.must28,false);
   if(held)assert.deepEqual(p.loan.purchase42,{trigger:'promotion',games:0,advance:0,deposit:0,later:170,base:0});
   else assert.equal(p.loan.purchase42,undefined);
   assert.equal(p.week17,.836);
   if(held)assert.equal(Math.round((cash-held)*1000),5000);
   const fee=held?0:6,share=.75,wage=32604;
   assert.deepEqual([p.loan.share,p.loan.fee],[share,fee]);
   assert.deepEqual([t.cash,s.cash],[cash-fee,before[2]+fee]);
   assert.deepEqual([payroll(t)-before[0],payroll(s)-before[1]],[wage,-wage]);
   assert.equal(fee*1000+wage,held?32604:38604);
  }
 }
});
test('Huurweging 4. Einddatum geldt bij de huurder ook voor de inschatting en het minutendoel',()=>{
 const {w,s,t,p}=desk('c120','c62','p18uaat8-8');
 assert.equal(p.contract,1);
 const until=L.halfLoanEnd42(w);
 const set=day=>{
  for(const x of t.roster.slice(0,3))x.suspended20=day;
  R.invalidate14(t);
  const r=L.review42(w,s,t,p),q=L.offer27(w,s,t,p,1,false,null,0,r);
  const window=R.minutes42(w,t,r.report,undefined,'now',undefined,until);
  const full=R.minutes42(w,t,r.report,undefined,'now');
  assert.equal(window.games,7);assert.equal(full.games,14);
  assert.equal(r.chance,window.share);
  assert.equal(r.pathway.away,D.proposal(w,t,p,s,2,undefined,'loan').share42);
  return {chance:q.chance,goal:q.goal,full:full.share};
 };
 const a=set(until),b=set(until+34);
 assert.notEqual(a.full,b.full);
 assert.equal(a.chance,b.chance);assert.equal(a.goal,b.goal);
 p.contract=2;
 assert.equal(L.review42(w,s,t,p).chance,b.full);
});

test('Een gemiste belofte levert geen voordeel op als de huurder nog minder minuten kan bieden',()=>{
 const w=oudeBeginstand(123),t=w.teams.c0,s=w.teams.c1,p=s.roster[7];
 p.contract=3;p.available20=w.year;
 assert.equal(p.name,'Jens de Groot');
 const path=L.pathway42(w,s,t,p);
 assert.ok(path.minutesHome>4&&path.minutesAway<.1&&path.training>0&&!path.request);
 const target=D.target17[p.mood17.role];
 assert.ok(target>path.home);
 p.mood17.eligible=1;p.mood17.recent=[target];
 assert.equal(L.pathway42(w,s,t,p).player,path.player);
 p.mood17.recent=[0];
 // Missing a job also increases his personal priority for playing.
 // With fewer minutes ahead, this can only hurt the candidate.
 assert.ok(L.pathway42(w,s,t,p).player<path.player);
 assert.equal(path.willing,false);
 assert.equal(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true}),false);
 t.roster.splice(4);
 assert.ok(L.pathway42(w,s,t,p).willing);
 assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true}));
});

test('Een huurder kan het gemis van de speler gedeeltelijk of helemaal goedmaken',()=>{
 const {w,s,t,p}=desk();
 p.mood17.eligible=1;p.mood17.role=4;
 const target=D.target17[4],u=D.persona20(p);
 const path=lost=>{
  p.mood17.recent=[target-lost];
  const x=L.pathway42(w,s,t,p);
  // Compare only the extra motivation. Playing time itself becomes more
  // important as the arrears in his promised role increase.
  return {gain:x.gain,player:x.player-x.gain*D.persona20(p).minutes};
 };
 const start=path(0),earned=start.gain;
 assert.ok(earned>.05&&earned<target);
 assert.ok(path(.05).player>start.player);
 assert.ok(Math.abs((path(.05).player-start.player)-.05*u.fight*(1-u.patience))<1e-10);
 assert.ok(path(earned).player>path(.05).player);
 assert.ok(Math.abs(path(target).player-path(earned).player)<1e-10);
});

test('Bij uitval bij Eupen wegen huursom en loon tegen elkaar op. RKC kiest een pakket zonder koopoptie',()=>{
 for(const [to,from,id,share,fee,decline] of [
  ['c226','c262','p6hsh8b-8',0,39],
  ['c226','c262','p6hsh8b-8',.75,17,true],
  ['c21','c14','pd9t2b7-7',.75,0]]){
  const {w,s,t,p,order}=desk(from,to,id,false);
  if(to==='c226')absence(t);
  // A prior decline is visible to the employer. It changes the value of
  // development for that club without changing current skills or pay.
  if(decline)p.development=[{year:w.year-1,club:s.id,before:51,after:49,minutes:120}];
  const payroll=club=>Math.round(F.playerCost11(w,club).payroll*1000);
  const old=[payroll(t),payroll(s)];
  const initial=[t.cash,s.cash],search=D.loanSearch42(w),depth=R.view14(w,t);
  const bids=search.shortlist(t,depth,R.recruitmentNeed(t,depth),order);
  assert.equal(bids.length,1);
  assert.ok(bids[0].player>0&&bids[0].pact.ok);
  if(to==='c226'){
   const quotes=[1,.75,.5,0].map(part=>Math.round(1000*(
    L.loanFee12(w,p,part,false,s,t)+part*52*L.remaining42(w,p)*p.week17)));
   assert.equal(p.week17,.573);
   assert.equal(D.potential12(w,s,p).estimate,decline?54:55);
   assert.deepEqual(quotes,[39796,39347,39898,decline?40000:39000]);
   assert.equal([1,.75,.5,0][quotes.indexOf(Math.min(...quotes))],share);
   assert.deepEqual([bids[0].share,bids[0].fee],[share,fee]);
  }
  search.settle(new Map([[t,order]]));
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.deepEqual([p.loan.owner,p.loan.option,p.loan.share,p.loan.fee],[from,null,share,fee]);
  assert.deepEqual([t.cash,s.cash],[initial[0]-fee,initial[1]+fee]);
  if(to==='c226'){
   const paid=decline?22347:0;
   assert.deepEqual([payroll(t)-old[0],payroll(s)-old[1]],[paid,0-paid]);
   assert.equal(fee*1000+paid,decline?39347:39000);
  }
 }
});

test('Een teruggehaalde huurling staat niet opnieuw te koop, ook na een oudere opslag',async()=>{
 const {world_listings:A}=await engine();
 for(const previous of [false,true]){
  const {w,s,t,p}=desk('c262','c226','p6hsh8b-8',false);
  w.unemployed20=false;w.club=s.id;
  absence(t);
  assert.ok(A.invite49(w,p.id));
  assert.ok(L.lend(w,p.id,t.id,1,false,{goal:45,rights:1}));
  assert.equal(p.available20,undefined);
  if(previous){
   p.available20=w.year;p.recovery43={year:w.year,day:0,club:s.id};p.review29=w.year;
  }
  w.day=19;
  assert.ok(L.end27(w,t,p,1));
  assert.ok(s.roster.includes(p));
  assert.equal(A.saleListings(w).length,0);
  assert.equal(p.available20,undefined);
  assert.equal(p.recovery43,undefined);
  assert.equal(p.review29,undefined);
 }
});
