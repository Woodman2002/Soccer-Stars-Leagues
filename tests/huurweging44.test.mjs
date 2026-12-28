import {oudeBeginstand} from './beginstand.mjs';
// Herhaal de concrete huur- en minutenafwegingen met de oude concurrenten in de selectie.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R}=await engine();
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
for(const tenant of [true,false])test('Huurweging 2. '+(tenant?'Huurder':'Verhuurder')+' ziet dezelfde weigering en kan een geloofwaardige afspraak maken',()=>{
 const {w,s,t,p}=desk();
 w.unemployed20=false;w.club=tenant?t.id:s.id;
 const act=goal=>tenant?L.borrow(w,s.id,p.id,1,false,{goal,rights:1}):L.lend(w,p.id,t.id,1,false,{goal,rights:1});
 const cash=t.cash,home=s.cash,count=t.roster.length;
 assert.equal(act(50),false);
 assert.equal(p.loan,undefined);assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,cash);assert.equal(s.cash,home);
 assert.ok(act(45));
 assert.equal(t.roster.length,count+1);assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(p.loan.pact27.goal,45);assert.equal(p.loan.fee,12);
 assert.equal(t.cash,cash-12);assert.equal(s.cash,home+12);
});
test('Huurweging 3. Een club kan zonder huurder achterblijven of een ander akkoord voor dezelfde speler vinden',()=>{
 for(const option of [false,true]){
  const {w,s,t,p,order}=option?desk('c14','c225','pd9t2b7-7'):desk();
  const search=D.loanSearch42(w),depth=R.view14(w,t);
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
   assert.equal(p.loan.option,348);assert.equal(p.loan.share,1);
   assert.equal(p.loan.fee,0);assert.equal(t.cash,cash);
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

test('Zonder extra concurrentie gaat Renato Pires wél op de huur in en kiest RKC een pakket zonder koopoptie',()=>{
 for(const [to,from,id,share,fee] of [['c226','c262','p6hsh8b-8',1,10],['c21','c14','pd9t2b7-7',.75,0]]){
  const {w,s,t,p,order}=desk(from,to,id,false);
  const initial=[t.cash,s.cash],search=D.loanSearch42(w),depth=R.view14(w,t);
  const bids=search.shortlist(t,depth,R.recruitmentNeed(t,depth),order);
  assert.equal(bids.length,1);
  assert.ok(bids[0].player>0&&bids[0].pact.ok);
  search.settle(new Map([[t,order]]));
  assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
  assert.deepEqual([p.loan.owner,p.loan.option,p.loan.share,p.loan.fee],[from,null,share,fee]);
  assert.deepEqual([t.cash,s.cash],[initial[0]-fee,initial[1]+fee]);
 }
});
