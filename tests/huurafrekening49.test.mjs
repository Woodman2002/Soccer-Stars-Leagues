import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_finance:F,world_emergency:E,core_players:Q}=await engine();
const sample=C.createWorld('c0',123);
function hire(terms={}){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[7];
 p.available20=w.year;p.contract=3;
 t.cash=8766.396;
 const pact={goal:55,rights:3,refund42:'rest',penalty42:2,...terms};
 assert.ok(!L.borrow(w,s.id,p.id,.75,false,pact));
 t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,false,pact));
 return {w,s,t,p,l:p.loan};
}
// Compute usage one pay week at a time as a rational number. An ordinary
// campaign contains weeks of 3 or 4 days, a long one 6 or 7 days.
function units(start,end,length){
 let total=0n;
 for(let week=1;week<=52;week++){
  const first=Math.round(length*(week-1)/52),last=Math.round(length*week/52);
  const worked=Math.max(0,Math.min(end,last)-Math.max(start,first));
  total+=BigInt(worked)*84n/BigInt(last-first);
 }
 return total;
}
function refund(fee,first,last,day,length){
 const rest=units(Math.min(last,Math.max(first,day)),last,length);
 const span=units(first,last,length);
 return Number((BigInt(fee*1000)*rest*2n+span)/(span*2n))/1000;
}
test('12-37 · iedere dag van de gewone, korte en vroegere lange huur, gecontroleerd op een hele euro',()=>{
 let checked=0;
 for(const length of [172,320]){
  const w={long16:length===320};
  for(const start of [0,1,13,26,Math.floor(length/2)-1]){
   for(const end42 of [undefined,length/2]){
    for(const fee of [1,7,742,100003]){
     const l={fee,start,end42,pact27:{refund42:'rest',penalty42:2}};
     for(w.day=start;w.day<=length;w.day++){
      const expected=refund(fee,start,end42??length,w.day,length);
      assert.equal(L.refund27(w,l),expected);
      for(const side of [1,2]){
       assert.equal(L.settlement42(w,l,side).net,F.round9(expected+(side===1?2:-2)));
       assert.equal(L.settlement42(w,l,side,true).net,expected);
      }
      checked++;
     }
    }
   }
  }
 }
 console.log(checked,'dagen en bedragen exact in hele euro’s');
});
test('12-19/37 · rond de helft sluit de som in beide kasboeken, met vroegtijdige terugkeer en zonder dubbele loonlast',()=>{
 const records=[];
 for(const side of [1,2])for(const mode of ['none','full','half','rest'])for(const day of [85,86,87]){
  const {w,s,t,l,p}=hire({refund42:mode});
  w.day=day;
  // Deze proef is voor de contractuele teruggave na eerste inzetbaarheid.
  // Een datum alleen bewijst niet dat de huurder al een speelgelegenheid kreeg.
  p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,90,1]],recent:[]};
  const before=[s.cash,t.cash];
  const repay=mode==='rest'?refund(l.fee,l.start,172,day,172):mode==='half'?l.fee/2:mode==='full'?l.fee:0;
  const net=F.round9(repay+(side===1?2:-2));
  assert.equal(l.pact27.refund42,mode);
  assert.equal(l.pact27.rights,3);
  assert.ok(L.end27(w,t,p,side));
  assert.equal(s.cash,F.round9(before[0]-net));
  assert.equal(t.cash,F.round9(before[1]+net));
  assert.ok(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
  assert.ok(E.playable(w,s,p));
  assert.ok(Math.abs(s.payAdjustment+t.payAdjustment)<1e-8);
  assert.ok(Math.abs(t.payAdjustment-Q.wage(p)*.75*Number(units(l.start,day,172))/84)<1e-8);
  const after=[s.cash,t.cash,s.payAdjustment,t.payAdjustment];
  assert.ok(!L.end27(w,t,p,side));
  assert.deepEqual([s.cash,t.cash,s.payAdjustment,t.payAdjustment],after);
  if(mode==='rest')records.push([side,day,l.fee,repay,net]);
 }
 console.log('opzegger, dag, huursom, teruggaaf, netto aan huurder',records);
});
test('12-19 · beloofde minuten tellen vanaf het overleg. Prestatie, groei en relatie na terugkeer blijven gekoppeld',()=>{
 const {w,s,t,l,p}=hire();
 w.day=32;
 const row=[w.year,t.id,'*',0,0,0,0,0,180,2];
 p.usage14={rows:[row],recent:[]};
 assert.ok(L.talk27(w,t,p,2,'commit'));
 const pledge=l.pact27.pledge;
 assert.deepEqual(pledge.slice(0,2),[0,180]);
 assert.ok(!L.talk27(w,t,p,2,'commit'));
 const outcomes=[];
 for(const extra of [0,180]){
  const copy=JSON.parse(JSON.stringify(w)),rental=copy.teams[t.id],owner=copy.teams[s.id],x=rental.roster.find(a=>a.id===p.id);
  copy.day+=10;
  x.usage14.rows[0][7]=extra;
  x.usage14.rows[0][8]+=180;
  const start=x.loan.pact27.start;
  const state=L.progress27(copy,rental,x);
  assert.equal(state.follow,extra/180);
  assert.equal(state.share,extra/360);
  assert.ok(L.end27(copy,rental,x,1));
  assert.deepEqual(x.life20.events.at(-1)[6].slice(0,7),[55,extra,360,Q.overall(x)-start,'recall',pledge[2],100*extra/180]);
  const memory=L.memory27(copy,owner,rental);
  assert.equal(memory.n,1);
  outcomes.push(memory.trust);
 }
 assert.ok(outcomes[0]<outcomes[1]);
 console.log('afspraak, vertrouwen bij nul en alle volgende minuten',pledge,outcomes);
});
