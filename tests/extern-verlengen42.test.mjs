import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_recruitment:R,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const money=x=>Math.round(x*1000)/1000;
function club(scores=[64]){
 const w=structuredClone(sample);w.day=172;w.finished=true;
 w.globe20.nations={nBEL:w.globe20.nations.nBEL};
 const t=B.employer42(w,'extBEL'),players=w.teams.c0.roster.splice(0,scores.length);
 t.roster.splice(0,t.roster.length,...players);
 for(const [i,p] of players.entries()){
  const score=scores[i];
  Object.assign(p,{age:27,contract:1,week17:money(Q.scale11(score)),power:score,aim:score,stamina:score,mass:score});
  D.reset17(p,2,t.id,w.year);
 }
 t.cash=t.opening42=2000;t.receipts42=1000;t.market42=64;t.board20.finance=.5;t.board20.youth=.3;
 return {w,t,players};
}
function offer(w,t,p){
 const q=D.proposal(w,t,p,t,3);
 return D.bid42(w,t,p,D.negotiate20(w,t,p,q,{}),p,{renew:true});
}
test('Een schaarse prof kan verlengen zonder verzonnen speelminuten of aanvulling',()=>{
 const {w,t,players:[p]}=club();
 const {share,gain,bench}=R.impact42(w,t,p,'next');
 assert.deepEqual([share,gain,bench],[0,0,0]);
 const cash=money(t.cash+t.receipts42-B.tuition(t)-52*p.week17),growth=structuredClone(p.growth12);
 const bid=D.bid42;
 let d;
 D.bid42=(...args)=>d=bid(...args);
 try{B.close42(w);B.close42(w)}finally{D.bid42=bid}
 assert.ok(d);
 assert.deepEqual(t.roster,[p]);assert.equal(w.free.includes(p),false);
 assert.equal(p.week17,d.weekly);assert.equal(p.contract,d.years);
 assert.equal(t.cash,money(cash-d.fee));assert.equal(t.fees42,d.fee);
 assert.equal(R.minutes42(w,t,p).minutes,0);assert.deepEqual(p.growth12,growth);
});
test('Een vacature verdringt geen geldgebrek, jeugdbeleid of afwijzing',()=>{
 for(const why of ['kas','beleid','weigering']){
  const {w,t,players:[p]}=club();
  if(why==='kas')t.cash=t.opening42=-t.receipts42;
  if(why==='beleid'){p.age=30;t.board20.youth=.99;t.board20.finance=.99}
  const bid=D.bid42;
  if(why==='weigering')D.bid42=()=>null;
  else assert.ok(offer(w,t,p),why);
  try{B.close42(w)}finally{D.bid42=bid}
  assert.equal(t.roster.length,0,why);assert.ok(w.free.includes(p),why);assert.equal(t.fees42,0);
 }
});
test('Gelijktijdige vacatures houden rekening met betere kandidaten en de prijs van hun voorstellen',()=>{
 for(const reverse of [false,true])for(const expensive of [false,true]){
  const {w,t,players}=club([54,64,61,72,65,66]);
  const [third,b,c,first,second,a]=players;
  for(const p of [a,b,c])p.contract=2;
  t.receipts42=2200;t.board20.youth=.8;
  if(reverse)t.roster.reverse();
  const bid=D.bid42;
  D.bid42=(_w,_t,p,q)=>({...q,weekly:expensive&&p===first?100:p.week17,fee:2});
  try{B.close42(w)}finally{D.bid42=bid}
  assert.ok(t.roster.includes(second));
  assert.equal(t.roster.includes(first),!expensive);
  assert.equal(t.roster.includes(third),expensive);
  assert.equal(t.fees42,4);
 }
});
test('Een echt beter aanbod verhoogt de inzet voor behoud, een onbetaalbare belofte doet dat niet',()=>{
 const bids=[];
 for(const situation of ['no-room','cash','receipts']){
  const funded=situation!=='no-room';
  const {w,t,players:[p]}=club();
  w.globe20.nations.nSEN=structuredClone(sample.globe20.nations.nSEN);
  const rival=B.employer42(w,'extSEN');
  const fixed=w.teams.c1.roster.splice(0,4);
  for(const x of fixed)x.contract=2;
  rival.roster.splice(0,rival.roster.length,...fixed);
  rival.cash=rival.opening42=20000;rival.receipts42=10000;
  const q=B.contract42(w,rival,null,p);
  assert.ok(q.willing);
  const salary=money(3*q.weekly);
  w.expiring42=[{id:p.id,from:t.id,to:rival.id,year:w.year,day:88,fee:0,years:q.years,
   weekly:salary,role:q.role,sign:q.fee,expiry:true}];
  // The cash-poor employers both end with exactly the signing fee.
  // Only one of them has receipts left after paying the incumbents.
  const payroll=money(B.tuition(rival)+fixed.reduce((s,x)=>s+52*Q.wage(x),0));
  if(!funded)rival.receipts42=payroll;
  if(situation!=='cash')rival.cash=rival.opening42=money(q.fee-rival.receipts42+payroll);
  const bid=D.bid42;
  D.bid42=(...args)=>{
   const reply=bid(...args);
   if(args[2]===p){
    assert.equal(B.preRoom42(w,rival).annual>=money(q.fee+52*salary),funded);
    bids.push([args[5].urgency,reply.weekly]);
   }
   return reply;
  };
  try{B.close42(w)}finally{D.bid42=bid}
  assert.ok(!rival.roster.includes(p));
  if(situation!=='cash')assert.equal(rival.cash,q.fee);
  if(funded){
   assert.equal(t.fees42,0);assert.ok(w.free.includes(p));
   assert.equal(p.prior20.club,t.id);
  }else{
   assert.equal(rival.cash,q.fee);assert.ok(t.roster.includes(p));
  }
 }
 assert.equal(bids.length,3);assert.deepEqual(bids[2],bids[1]);
 assert.equal(bids[0][0],0);assert.ok(bids[1][0]>0);assert.ok(bids[1][1]>bids[0][1]);
});
