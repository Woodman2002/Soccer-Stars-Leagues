import {oudeBeginstand} from './beginstand.mjs';
// AI en trainer gebruiken dezelfde oude loonlijst en perspectieven van de gelijke kandidaten.
import {originalApplicants} from './original-applicants.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_international:I,world_deals:D,world_loans:L,world_abroad:A,
 world_recruitment:R,world_market:M,core_players:Q,world_prices:P,world_finance:F}=await engine();

test('Verhuur – volledig aandeel van één wedstrijd kan veel minder waard zijn dan blijven',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[0];
 t.roster.splice(4);
 t.division=4;
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 w.fixtures.push({day:3,h:t.id,a:'c123',type:'cup'});
 const route=L.pathway42(w,s,t,p);
 assert.equal(route.away,1);
 assert.ok(route.away>route.home&&route.minutesHome>10*route.minutesAway);
 assert.equal(route.minutesAway,90);
 assert.ok(route.gain<0&&route.prospect<0&&route.stage<0);
 assert.equal(route.willing,false);assert.match(route.reason,/90 minuten/);
 const proposal=L.offer27(w,s,t,p,1,false,{rights:1,goal:100});
 assert.equal(proposal.ok,false);
 assert.ok(proposal.ownerValue<0&&proposal.preference<0);
 // A different training environment changes the evaluation without
 // changing the number of matches or promising another shirt.
 t.facilities.training=0;
 const poor=L.pathway42(w,s,t,p);
 assert.equal(poor.minutesAway,90);
 assert.ok(poor.training<route.training&&poor.prospect<route.prospect&&poor.player<route.player);
});

test('Huur – twee speeldagen in de wachtkamer kunnen genoeg zijn. Dezelfde inschrijving op dag 26 door mens en computer',()=>{
 const id='pnf7wj2-6';
 const w=oudeBeginstand(123),{c32:t,c19:s}=w.teams,p=s.roster.find(q=>q.id===id);
 // The same funded waiting-room team on each desk.
 t.cash=183.254;
 w.day=26;
 const path=L.pathway42(w,s,t,p);
 assert.equal(t.division,4);
 assert.equal(R.minutes42(w,t,p,undefined,'now').games,2);
 assert.ok(path.minutesAway>path.minutesHome&&path.willing);
 const seen=new Set([id]),order={seen,discussed:seen,held:0,heldPay:0,pledged:new Set(),choices:[]};
 const asking=()=>[Q.value(p),D.potential12(w,s,p).estimate,P.terms28(w,s,p,0,t).ask];
 assert.deepEqual(asking(),[118,50,91]);
 // The public reference and the owner's own report don't inherit the
 // internal projection still present on this old roster.
 const previous=p.potential;
 p.potential=99;
 assert.deepEqual(asking(),[118,50,91]);
 p.potential=previous;
 const before=t.cash,agreed=D.proposal(w,t,p,s,3,undefined,'option');
 const payroll=(world,a,b)=>[a,b].map(x=>Math.round(F.playerCost11(world,x).payroll*1000));
 const cost=payroll(w,t,s),homeCash=s.cash;
 D.rent20(w,new Map([[t,order]]));
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(p.loan.start,26);assert.equal(p.loan.owner,s.id);
 assert.equal(before-t.cash,p.loan.fee);
 assert.equal(w.deals.filter(x=>x.id===id).length,1);
 // The manager can sign the same terms or omit the right to buy.
 // Exercising the right would be a later, separate transaction.
 assert.deepEqual([p.loan.fee,p.loan.share,p.loan.option],[13,1,91]);
 assert.equal(s.cash,homeCash+13);
 assert.deepEqual(payroll(w,t,s).map((v,i)=>v-cost[i]),[11308,-11308]);
 assert.ok(!p.loan.must28&&p.loan.agreed17);
 assert.equal(p.loan.agreed17.weekly,agreed.weekly);
 for(const option of [false,true]){
  const manual=oudeBeginstand(123,'c32'),club=manual.teams.c32,owner=manual.teams.c19;
  const home=owner.cash,fee=option?p.loan.fee:6;
  club.cash=before;manual.day=26;
  const player=owner.roster.find(q=>q.id===id);
  // A different manager can change the player's request for the
  // subsequent employment contract. Honour each actual quoted wage.
  const quoted=D.proposal(manual,club,player,owner,3,undefined,'option');
  const costs=payroll(manual,club,owner);
  const terms=L.loanTerms(manual,s.id,id,p.loan.share,option);
  assert.deepEqual([terms.fee,terms.option],[fee,option?91:null]);
  assert.ok(L.borrow(manual,s.id,id,p.loan.share,option));
  assert.deepEqual(payroll(manual,club,owner).map((v,i)=>v-costs[i]),[11308,-11308]);
  assert.equal(player.loan.start,26);assert.equal(player.loan.fee,fee);
  assert.equal(player.loan.option,option?p.loan.option:null);
  assert.equal(club.cash,before-fee);assert.equal(owner.cash,home+fee);
  assert.equal(manual.deals.filter(x=>x.id===id).length,1);
  if(option){
   assert.equal(club.cash,t.cash);
   assert.ok(quoted.willing);
   assert.equal(player.loan.agreed17.weekly,quoted.weekly);
   assert.equal(player.loan.agreed17.years,p.loan.agreed17.years);
  }
  const late=oudeBeginstand(123,'c32');
  late.teams.c32.cash=before;late.day=27;
  assert.equal(M.windowOpen(late),false);
  assert.equal(L.borrow(late,s.id,id,p.loan.share,option),false);
  assert.ok(late.teams.c19.roster.some(q=>q.id===id));
  assert.equal(late.teams.c32.cash,before);
 }
});

test('MVV kan de optie pas later lichten. De prijs blijft staan en een weigering vermeldt de beslissende reden',()=>{
 const id='pnf7wj2-6';
 for(const ask of [91,96]){
  const start=oudeBeginstand(123,'c32'),{c32:t,c19:s}=start.teams,p=s.roster.find(x=>x.id===id);
  start.day=26;t.cash=183.254;
  const pact=L.offer27(start,s,t,p,1,true,null,2);
  // Also sign for the former amount by choice. No editing after signing.
  const offer=ask===96?{goal:pact.goal,rights:pact.rights,price28:ask}:null;
  assert.ok(L.borrow(start,s.id,id,1,true,offer));
  assert.deepEqual([p.loan.fee,p.loan.option],[13,ask]);
  // Isolate the option date. Vary only the cash available that day.
  for(const cash of [t.cash,300,350,400]){
   const w=structuredClone(start),club=w.teams[t.id],owner=w.teams[s.id],player=club.roster.find(x=>x.id===id);
   club.cash=cash;
   const day=L.optionDay14(w),before=owner.cash,terms=player.loan.agreed17;
   w.day=day-1;
   assert.equal(L.buyLoan(w,id),false);
   w.day=day;
   const q=L.optionPermit14(w,club,player);
   assert.equal(q.ok,cash===400||cash===350&&ask===91);
   if(!q.ok)assert.match(q.reason,cash>=300?/bestuur.*reserve.*seizoen 2/:/tekort.*jaarafrekening/);
   assert.equal(L.buyLoan(w,id),q.ok);
   assert.equal(L.buyLoan(w,id),false);
   const charge=q.ok?ask:0;
   assert.deepEqual([club.cash,owner.cash],[cash-charge,before+charge]);
   const deals=w.deals.filter(x=>x.id===id).map(x=>[x.day,x.type,x.fee]);
   assert.deepEqual(deals,q.ok?[[day,'Koopoptie',ask],[26,'Huur',13]]:[[26,'Huur',13]]);
   if(q.ok){
    assert.ok(!player.loan);
    assert.deepEqual([player.week17,player.contract],[terms.weekly,terms.years+1]);
   }else assert.deepEqual([player.loan.option,player.week17],[ask,.257]);
  }
 }
});

test('Buitenlandse huur – actuele vergelijking, afrekening op dag 26 en geen tweede boeking',()=>{
 const w=originalApplicants(C,I,123),t=w.teams.c0,s=A.employer42(w,'extESP');
 t.cash=8766.396; // Match the original funded deadline scenario.
 const starter=s.roster.find(x=>x.id==='pephq8d-5');
 const p=s.roster.find(x=>x.id==='p7npy9b-14');
 w.day=26;
 // The regular starter declines a modest gain. His understudy has a
 // different opportunity even though the proposed employer is the same.
 const staying=L.pathway42(w,s,t,starter);
 assert.ok(!staying.willing&&staying.minutesAway>staying.minutesHome);
 const route=L.pathway42(w,s,t,p);
 assert.ok(route.willing&&route.minutesAway>route.minutesHome);
 assert.ok(Number.isFinite(route.training+route.prospect+route.player));
 const q=A.quote42(w,s,p,t,true,1),before=t.cash;
 assert.equal(A.submit42(w,t,s,p,{fee:q.ask,loan:true,share:1}).due,26);
 A.settle42(w);A.settle42(w);
 assert.equal(w.crossBids42.length,0);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(t.cash,before-q.ask);
 assert.equal(p.loan.start,26);assert.equal(p.loan.owner,s.id);
});

test('Huurbeleid – kas eenmaal gebruiken, getekende schulden reserveren en geen verkoop inboeken',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.cash=100;
 const room=D.careerSupport21(w,t).room;
 const depth={...R.depth12(w,t),wageRoom:(100*room+52)/52};
 const before=L.resources42(w,t,depth);
 assert.equal(before.resources,152);
 assert.equal(L.resources42(w,t,depth,40).resources,112);
 w.saleListings={[t.roster[1].id]:{ask:5000}};
 assert.deepEqual(L.resources42(w,t,depth),before);
 t.roster[0].loan={must28:true,option:80,purchase42:{deposit:20,advance:10,later:20}};
 assert.equal(L.resources42(w,t,depth).funds,50);
 delete t.roster[0].loan;
 t.roster.splice(4);
 const report=R.report9(w,t,p);
 for(const key of ['power','aim','mass','stamina'])report[key]=90;
 const context=L.review42(w,s,t,p,report);
 const pact=L.offer27(w,s,t,p,1,false,null,0,context);
 const judge=wageRoom=>L.tenant42(w,t,p,pact,{share:1,fee:10},
  {...context,depth:{...R.depth12(w,t),wageRoom},options:[]});
 const solvent=judge(2*Q.wage(p)),deficit=judge(-5);
 assert.ok(solvent.score>0&&!solvent.unfunded);
 assert.ok(deficit.interest>0&&deficit.unfunded&&deficit.score<0);
 assert.ok(deficit.extra>0&&deficit.burden>solvent.burden);
});

test('Alternatieven voor huur – vrije speler heeft tekengeld, een echt voorstel kan dezelfde minuten of kas vergen',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster.at(-1),x=w.free[0];
 const set=(player,level)=>Object.assign(player,{power:level,aim:level,mass:level,stamina:level,fit:100,week17:1});
 t.roster.splice(6);for(const q of t.roster)set(q,52);
 set(x,81);t.search28={[x.id]:['free',28]};
 const report=set(R.report9(w,t,p),75),context=L.review42(w,s,t,p,report);
 const pact=L.offer27(w,s,t,p,1,false,null,0,context);
 const alternatives=L.foregone42(w,t,report);
 assert.equal(alternatives.length,1);
 assert.equal(alternatives[0].fee,D.contractQuote({...R.report9(w,t,x),contract:0}).fee);
 assert.ok(alternatives[0].fee>0);
 const score=options=>L.tenant42(w,t,p,pact,{fee:1,share:0},{...context,options});
 const open=score([]),competing=score(alternatives);
 assert.ok(competing.continuity>0&&competing.score<open.score);
 const other={fee:t.cash,weekly:1,score:10,competes:0};
 assert.ok(score([other]).continuity>0);
 assert.equal(score([{...other,fee:0}]).continuity,0);
 t.cash=alternatives[0].fee-1;
 assert.deepEqual(L.foregone42(w,t,report),[]);
});

test('Een ontbrekende vervanger weegt per resterend duel. De verhuurder kan met vier doorgaan',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[4];
 s.roster.splice(6);t.roster.splice(4);
 p.contract=3;p.mood17.request='Verhuur';
 Object.assign(s.board20,{immediate:.05,risk:.98,finance:.95});
 const reserve=s.roster[5];
 const risk=()=>L.review42(w,s,t,p).pathway.shortage;
 const dates=w.fixtures.filter(f=>f.h===s.id||f.a===s.id).map(f=>f.day).sort((a,b)=>a-b);
 reserve.suspended20=dates[0];
 assert.equal(risk(),0);
 reserve.suspended20=dates[0]+1;
 const partial=risk();assert.ok(partial>0);
 reserve.suspended20=dates.at(-1)+1;
 const all=risk();assert.ok(all>partial);
 s.roster.pop();assert.equal(risk(),all);
 s.cash=2000;
 assert.ok(D.canRelease11(w,s,p));
 const ordinary=L.offer27(w,s,t,p,1,false);
 assert.ok(ordinary.preference>0&&!ordinary.ok);
 assert.equal(L.borrow(w,s.id,p.id,1,false),false);
 s.cash=-1000;
 const urgent=L.offer27(w,s,t,p,1,false);
 assert.ok(urgent.ok&&urgent.ownerValue>ordinary.ownerValue);
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(s.roster.length,4);assert.equal(t.roster.length,5);
 assert.equal(s.cash,-1000+p.loan.fee);
});

test('Vroegtijdige teruggave – de laatste plaats laten vallen blijft een keuze van de huurclub',()=>{
 const w=C.createWorld('c0',123),{c0:s,c1:t}=w.teams,p=t.roster[5];
 t.roster.splice(4);t.roster.push(p);
 p.loan={owner:s.id,year:w.year,start:1,fee:8,share:1,
  pact27:{goal:10,rights:0,refund42:'none',start:Q.overall(p),home:0}};
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,1800,0,20]]};w.day=60;
 Object.assign(t.board20,{immediate:.8,finance:.75,risk:.4});
 assert.equal(L.mutual42(w,t,p,1),false);
 // Sending the only available fifth player back can still be worthwhile
 // to an impatient board paying a very high salary under a return clause.
 const other=structuredClone(w),club=other.teams.c1,x=club.roster.at(-1);
 x.loan.pact27.rights=2;x.week17=100;
 Object.assign(club.board20,{patience:0,immediate:.3,finance:1,risk:1});
 L.review27(other);
 assert.equal(club.roster.length,4);
 assert.ok(other.teams.c0.roster.includes(x)&&!x.loan);
 // Now that a serious injury precludes the remaining matches there is
 // no extra sporting loss for the borrower from agreeing a termination.
 p.injuredUntil=365;
 assert.equal(L.end27(w,t,p,1),false);
 assert.ok(L.mutual42(w,t,p,1)&&L.end27(w,t,p,1,false,true));
 assert.equal(t.roster.length,4);assert.ok(s.roster.includes(p));
});

test('Eigen opdracht tot verhuur met vier overblijvers kan tegen het sportieve advies ingaan',()=>{
 const w=C.createWorld('c1',123),{c0:t,c1:s}=w.teams,p=s.roster[4];
 s.roster.splice(5);t.roster.splice(4);
 p.contract=3;p.mood17.request='Verhuur';
 const offer=L.offer27(w,s,t,p,1,false,null,1);
 assert.ok(offer.ok&&offer.ownerValue<0&&offer.standby>0);
 assert.ok(L.lend(w,p.id,t.id,1,false));
 assert.equal(s.roster.length,4);assert.equal(t.roster.length,5);
 assert.equal(p.loan.owner,s.id);
});
