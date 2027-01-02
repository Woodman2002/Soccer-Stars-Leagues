import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};

const {world_career:C,world_deals:D,world_jobs:J,world_loans:L}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld('c218',23901);
const id='pwmeeum-8';
const euro=x=>Math.round(x*1000);
function loan(kind,trigger='date',handover=false){
  const w=structuredClone(start),{c218:s,c221:t}=w.teams,p=s.roster.find(x=>x.id===id);
  assert.equal(p.name,'Jonas Dahl');
  assert.ok(D.relations21.answer(w,s,p,'yes-'+kind));
  const pending=structuredClone(p.mood17.promise20);
  assert.deepEqual([pending.kind,pending.club,pending.coach,pending.hard],[kind,s.id,'me',true]);
  const buyerCash=t.cash,sellerCash=s.cash;
  // A fixed sale has no expected return to Beveren. With a European
  // condition the parent can still benefit from Dahl's development.
  const rent=trigger==='date'?26:0;
  assert.equal(L.loanFee12(w,p,.75,false,s,t,null,0),26);
  assert.equal(L.loanFee12(w,p,.75,false,s,t,null,1),0);
  assert.ok(L.lend(w,id,t.id,.75,true,{rights:0,goal:0,must28:true,security42:'full',trigger42:trigger}));
  assert.deepEqual([p.loan.fee,p.loan.option,p.loan.purchase42.deposit],[rent,492,492]);
  assert.equal(euro(buyerCash-t.cash),492000+euro(rent));
  assert.equal(euro(s.cash-sellerCash),euro(rent));
  assert.equal(euro(buyerCash+sellerCash-t.cash-s.cash),492000);
  assert.deepEqual(p.loan.paused17.promise20,pending);
  assert.equal(p.mood17.promise20,undefined);
  assert.equal(p.life20.pacts34?.length??0,0);
  if(handover){
    J.changeEmployer(w,'c32',false,true);
    assert.equal(w.club,'c32');
    assert.notEqual(s.boss20.id,'me');
  }
  assert.ok(S.validWorld(w));
  const saved=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(saved));
  const {c218:seller,c221:buyer}=saved.teams,player=buyer.roster.find(x=>x.id===id);
  assert.deepEqual(player.loan.paused17.promise20,pending);
  return {w:saved,s:seller,t:buyer,p:player,pending};
}
function settle({w,s,t,p},trigger,met){
  // The actual two award paths. Only jump to the decision date and
  // supply the European qualification in that conditional scenario.
  const cash=[s.cash,t.cash];
  w.day=L.optionDay14(w);
  if(trigger==='europe'){
    assert.deepEqual(L.reviewLoanOptions(w),[]);
    assert.ok(p.loan);
    w.finished=true;w.nextEntries41=[met?[t.id]:[],[],[]];
  }
  const run=()=>trigger==='date'?L.reviewLoanOptions(w):L.resolve42(w,{});
  run();
  assert.ok(!p.loan);
  assert.equal(t.roster.includes(p),met);
  assert.equal(s.roster.includes(p),!met);
  assert.equal(p.mood17.club,met?t.id:s.id);
  assert.deepEqual([euro(s.cash-cash[0]),euro(t.cash-cash[1])],met?[492000,0]:[0,492000]);
  assert.equal(L.memory27(w,s,t).n,0,'Geen inzetbare minuten in deze gerichte proef');
  const log=structuredClone([p.life20.pacts34,p.life20.events,s.cash,t.cash]);
  run();
  assert.deepEqual([p.life20.pacts34,p.life20.events,s.cash,t.cash],log);
}
for(const kind of ['leave','sale','extend','promotion']){
  for(const [trigger,handover] of [['date',false],['europe',true]]){
    test('Beveren en Kortrijk · definitieve koop sluit de afspraak van de verhuurder één keer af · '+kind+' · '+trigger,()=>{
      const a=loan(kind,trigger,handover);
      settle(a,trigger,true);
      const {p,s}=a;
      const events=p.life20.pacts34?.filter(x=>x.club===s.id&&x.kind===kind)??[];
      assert.equal(events.length,1,kind+' · '+trigger);
      const [event]=events;
      assert.equal(event.coach,'me');
      assert.ok(event.reason);
      if(kind==='leave'||kind==='sale')assert.equal(event.kept,true);
      else assert.ok(event.cancelled&&!event.kept);
      assert.equal(p.mood17.promise20,undefined);
    });
  }
}
test('Geen Europese plaats bij Kortrijk · Dahl keert terug met zijn oorspronkelijke clubafspraak',()=>{
  for(const kind of ['leave','sale','extend','promotion']){
    const a=loan(kind,'europe');
    settle(a,'europe',false);
    assert.deepEqual(a.p.mood17.promise20,a.pending);
    assert.equal(a.p.life20.pacts34?.length??0,0);
  }
});

for(const kind of ['minutes','start']){
 test('De club houdt de speler. Persoonlijke afspraken, contact en onderling vertrouwen lopen door · '+kind,()=>{
  const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7],R=D.relations21;
  t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
  assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:95,must28:true,security42:'full'}));
  w.day=L.optionDay14(w);
  assert.ok(R.answer(w,t,p,'yes-'+kind));
  const pending=structuredClone(p.mood17.promise20),relation=p.rel21;
  p.life20.trust=64;
  L.reviewLoanOptions(w);
  assert.ok(!p.loan&&t.roster.includes(p));
  assert.equal(p.rel21,relation);
  assert.equal(p.life20.trust,64);
  assert.deepEqual(p.mood17.promise20,pending);
  assert.ok(!p.life20.pacts34?.some(a=>a.kind===kind));
  const count=kind==='start'?1:pending.left;
  for(let i=0;i<count;i++)R.check(w,t,p,'match',1,{started:true,minutes:90,available:90});
  assert.equal(p.mood17.promise20,undefined);
  assert.equal(p.life20.pacts34.filter(x=>x.kind===kind&&x.club===t.id&&x.kept).length,1);
 });
}
