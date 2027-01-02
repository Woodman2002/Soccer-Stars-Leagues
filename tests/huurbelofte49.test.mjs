import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_loans:L,world_career:C,world_deals:D,world_recruitment:R}=await engine();
const start=C.createWorld('c0',123);
function example(){
 const w=structuredClone(start),{c0:t,c1:s}=w.teams,p=s.roster[7];
 t.roster.splice(4);p.contract=3;p.available20=w.year;
 return {w,s,t,p};
}
test('De huursom verwerkt ontwikkeling en loonbesparing één keer. Een relatie of minutendoel koopt geen korting',()=>{
 const {w,s,t,p}=example();
 const fee=L.loanFee12(w,p,.5,false,s,t);
 assert.ok(fee>1&&L.loanFee12(w,p,1,false,s,t)<fee);
 const samples=[];
 for(const sign of [-1,0,1]){
  s.loanLinks27={[t.id]:[w.year,sign*.9,1,1]};
  const terms=L.loanTerms(w,s.id,p.id,.5,false);
  assert.equal(terms.fee,fee);
  for(const goal of [0,1,100])for(const side of [0,2]){
   const offer=fee28=>L.priced28(w,t,p,terms,{rights:0,goal,fee28},side);
   assert.ok(offer(fee));
   assert.equal(offer(fee-1),null);
  }
  const review=L.review42(w,s,t,p);
  const pact=L.offer27(w,s,t,p,.5,false,{rights:0,goal:0},0,review);
  const grade=L.tenant42(w,t,p,pact,terms,review);
  samples.push([pact.preference,pact.ownerValue,pact.tenantValue,grade.score]);
 }
 assert.deepEqual(samples[0],samples[1]);assert.deepEqual(samples[2],samples[1]);
});
test('Een schorsing verkort de mogelijke huur. Alleen inzetbare officiële minuten tellen voor het percentage',()=>{
 for(const mode of ['volledig','geschorst','te weinig spelers','oefenwedstrijd','alleen oefenen']){
  const {w,s,t,p}=example();
  w.fixtures=[28,35].map((day,i)=>({h:t.id,a:'c2',day,
   type:mode==='alleen oefenen'||mode==='oefenwedstrijd'&&!i?'friendly':'league'}));
  if(mode==='geschorst')p.suspended20=30;
  if(mode==='te weinig spelers')t.roster[0].suspended20=30;
  const review=L.review42(w,s,t,p);
  const ask=goal=>L.offer27(w,s,t,p,1,false,{goal,rights:0},0,review);
  const zero=ask(0),full=ask(100);
  const answer=D.proposal(w,t,p,s,2,undefined,'loan');
  const forecast=R.minutes42(w,t,p,undefined,'now');
  assert.equal(full.preference,L.preference42(w,s,t,p,{fee:10,pact:full},answer).player);
  assert.equal(full.minutesAway,mode==='volledig'?180:mode==='alleen oefenen'?0:90);
  if(mode==='alleen oefenen'){
   assert.equal(forecast.official49.available,0);
   assert.equal(full.goalChance49,0);assert.equal(full.proposed.goal,0);
   assert.ok(full.preference<=zero.preference&&full.ownerValue<=zero.ownerValue);
  }else{
   assert.equal((forecast.official49??forecast).available,mode==='volledig'?2:1);
   assert.equal(full.goalChance49,1);
   assert.ok(full.preference>zero.preference&&full.ownerValue>zero.ownerValue);
  }
 }
});
test('Speler en verhuurder beoordelen dezelfde belofte met hun eigen eerdere ervaringen',()=>{
 const {w,s,t,p}=example();
 const ask=goal=>L.offer27(w,s,t,p,1,false,{goal,rights:0});
 const neutral=ask(75);
 const empty=ask(0);
 p.life20.coach21=[[t.boss20.id,12,w.year,t.id]];
 const personal=ask(75);
 assert.ok(personal.preference<neutral.preference);
 assert.equal(personal.ownerValue,neutral.ownerValue);
 delete p.life20.coach21;
 s.loanLinks27={[t.id]:[w.year,-.9,1,1]};
 const institutional=ask(75);
 assert.equal(institutional.preference,neutral.preference);
 assert.ok(institutional.ownerValue<neutral.ownerValue);
 delete s.loanLinks27;
 t.playerDue11=76;t.watch11={level:4};
 const risk=ask(75);
 assert.ok(risk.preference<neutral.preference&&risk.ownerValue<neutral.ownerValue);
 assert.equal(ask(0).preference,empty.preference);
 assert.equal(ask(0).ownerValue,empty.ownerValue);
});
function signed(goal=95){
 const {w,t,s,p}=example();
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal,rights:0}));
 D.relations21.ensure(w,t,p);
 w.day=22;
 const a=p.loan.pact27;
 const row=[w.year,t.id,'*',0,0,0,0,0,0,0];
 p.usage14={rows:[row],recent:[]};
 return {w,s,t,p,a,row};
}
test('Alleen de extra belofte boven de rol telt apart. Geen dubbele afrekening, ook na opnieuw laden',()=>{
 for(const goal of [0,5,95]){
  const {w,t,s,p,a,row}=signed(goal);
  const before=p.life20.trust,mood=p.mood17.state;
  L.review27(w);
  assert.equal(p.life20.trust,before);
  row[8]=720;row[7]=Math.round(row[8]*D.target17[p.mood17.role]);
  L.review27(w);
  const now=p.life20.trust;
  if(goal===95)assert.ok(now<before);else assert.equal(now,before);
  assert.equal(p.mood17.state,mood);
  L.review27(w);
  assert.equal(p.life20.trust,now);
  const v=JSON.parse(JSON.stringify(w)),copy=v.teams[t.id],x=copy.roster.find(y=>y.id===p.id);
  L.review27(v);
  assert.equal(x.life20.trust,now);
  assert.ok(L.end27(v,copy,x));
  assert.equal(D.relations21.bond(copy,x),Math.round(now));
  assert.equal(L.memory27(v,v.teams[s.id],copy).n,1);
  assert.ok(!L.end27(v,copy,x));
  if(goal===95){
   assert.ok(L.valid42(p.loan));
   assert.ok(!L.valid42({...p.loan,pact27:{...a,reaction49:['me',1000]}}));
  }
 }
});
test('Herstel van minuten en ontwikkeling verzachten de reactie. De opvolger erft geen persoonlijk verwijt',()=>{
 const {w,t,p,row}=signed();
 const prior=p.life20.trust;
 row[8]=360;row[7]=180;
 L.review27(w);const low=p.life20.trust;
 assert.ok(low<prior);
 const copy=structuredClone(w),other=copy.teams[t.id],x=other.roster.find(q=>q.id===p.id);
 other.boss20={...other.boss20,id:'ander'};
 D.relations21.ensure(copy,other,x);
 const trust=x.life20.trust;
 x.usage14.rows[0][8]+=360;L.review27(copy);
 assert.equal(x.life20.trust,trust);
 for(const skill of ['power','aim','mass','stamina'])p[skill]+=4;
 row[8]+=90;row[7]+=45;
 L.review27(w);
 assert.ok(p.life20.trust>low&&p.life20.trust<=prior);
 row[8]+=3600;row[7]+=3600;L.review27(w);
 assert.equal(p.life20.trust,prior);
});
test('Dezelfde speelminuten tellen één keer. Een symbolische belofte levert geen betere clubrelatie op',()=>{
 function result(goal,minutes,extra=false){
  const {w,t,s,p,a,row}=signed(goal);
  row[8]=900;row[7]=minutes;
  if(extra)a.pledge=[0,0,goal];
  assert.ok(L.end27(w,t,p));
  const value=L.memory27(w,s,t);
  w.year+=10;
  const older=L.memory27(w,s,t);
  assert.equal(value.n,1);assert.equal(older.n,1);
  assert.ok(Math.abs(older.trust)<Math.abs(value.trust));
  return value.trust;
 }
 assert.equal(result(0,540),result(1,540));
 assert.equal(result(95,180),result(95,180,true));
 assert.ok(result(95,810)>result(95,180));
 assert.ok(result(95,180)<result(0,180));
});
test('Geen beschikbare minuten, geen afrekening van de belofte. Een eerdere huur bij dezelfde club telt niet mee',()=>{
 const {w,t,s,p}=example();
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,90,540,6]],recent:[]};
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:95,rights:0}));
 D.relations21.ensure(w,t,p);
 const trust=p.life20.trust;
 w.day=30;
 assert.equal(L.progress27(w,t,p).available,0);
 L.review27(w);
 assert.equal(p.life20.trust,trust);
 assert.ok(L.end27(w,t,p));
 assert.equal(L.memory27(w,s,t).n,0);
 assert.equal(D.relations21.bond(t,p),Math.round(trust));
});

test('Dezelfde kandidaat en voorwaarden. Een club kan een onrealistisch doel laten vallen bij het eerste gesprek',async()=>{
 // Isolate the original high suggestion by fixing only the scout's
 // uncertainty. No ability, opinion, price, permission or bid changes.
 const {world_career:C,world_loans:L,world_deals:D,world_recruitment:R}=await engine();
 const report=R.report9;
 R.report9=(...args)=>({...report(...args),margin49:0});
 const world=C.createWorld(null,23901);
 for(const [owner,id,buyer,goal,fee] of [['c83','pnf1hcl-5','c5',51,278],['c87','p1bpjw1u-8','c10',67,93]]){
  for(const vacancy of [false,true]){
   const w=structuredClone(world),s=w.teams[owner],p=s.roster.find(a=>a.id===id),t=w.teams[buyer];
   if(vacancy)t.roster.splice(4);
   assert.ok(R.known42(w,t,p,s));
   const depth=R.bidDepth44(w,t,R.view14(w,t)),need=R.recruitmentNeed(t,depth);
   const review=L.review42(w,s,t,p);
   const first=L.offer27(w,s,t,p,0,false,null,0,review);
   const custom={...first.proposed,goal:0};
   if(owner==='c87'){
    // Schalke wants recall only if the stated share is missed. A human
    // negotiator must remove that right too, never silently widen it.
    assert.deepEqual([custom.rights,custom.cause42],[1,'minutes']);
    assert.match(L.offer27(w,s,t,p,0,false,custom,2,review).reason,/speelbelofte/);
    custom.rights=0;custom.cause42='any';
   }else assert.deepEqual([custom.rights,custom.cause42],[1,'any']);
   const zero=L.offer27(w,s,t,p,0,false,custom,0,review);
   const seen=new Set([id]),order={seen,choices:[],pledged:new Set(),held:0,heldPay:0,discussed:seen};
   const search=D.loanSearch42(w);
   const bids=search.shortlist(t,depth,need,order);
   assert.ok(zero.ok&&first.preference>=0);
   assert.equal(bids.length,1);assert.equal(bids[0].p,p);
   if(vacancy){
    // Both sides value a genuine route to minutes. It survives the new choice.
    assert.ok(first.ok&&first.goal>0);
    assert.equal(bids[0].pact.goal,first.goal);
    continue;
   }
   assert.equal(first.goal,goal);
   assert.ok(!first.ok&&first.reason.includes(s.name));
   assert.ok(review.goalChance49>goal/100&&review.pathway.playableShare49<goal/100);
   assert.ok(review.pathway.minutesAway>review.pathway.minutesHome);
   assert.equal(L.loanFee12(w,p,0,false,s,t),fee);
   assert.deepEqual([bids[0].share,bids[0].fee,bids[0].pact.goal],[0,fee,0]);
   const v=structuredClone(w);v.club=t.id;v.unemployed20=false;
   const user=v.teams[t.id],candidate=v.teams[s.id].roster.find(a=>a.id===id);
   assert.equal(L.borrow(v,s.id,id,0,false,first.proposed),false);
   assert.ok(L.borrow(v,s.id,id,0,false,custom));
   search.settle(new Map([[t,order]]));
   assert.ok(t.roster.includes(p)&&user.roster.includes(candidate));
   assert.deepEqual(p.loan.pact27,candidate.loan.pact27);
   assert.deepEqual([p.loan.share,p.loan.fee,p.loan.pact27.goal,t.cash],[0,fee,0,user.cash]);
   assert.equal(s.cash,v.teams[s.id].cash);
   assert.deepEqual([...order.discussed],[id]);
  }
 }
});
