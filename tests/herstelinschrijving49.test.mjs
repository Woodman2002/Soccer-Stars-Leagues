import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_licence:L,world_competitions:T,world_facilities:G,world_training:Z,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);

// Four contracts, real fixed income already paid and outstanding wages.
// A bank offer covers the shortfall, but this board declines to draw it.
function fixture(day,count=4){
 const w=structuredClone(sample),t=w.teams.c25,b=t.board20;
 w.day=day;
 t.roster=t.roster.slice(-count);
 for(const p of t.roster)p.week17=.3;
 Object.assign(b,{debt:.124,finance:.065,risk:.651});
 const through=(day===7?2:4)/52,playerCost11=F.playerCost11(w,t,through).payroll;
 const fixed11=F.round9(F.settlement(w,t).income*through);
 t.cash=F.round9(-30.754-2+fixed11);
 t.licenceYear9=w.year;t.playerDue11=playerCost11;
 t.flows={playerCost11,fixed11,licence9:-2};
 return {t,w,b};
}
for(const day of [7,14]){
 test('Dag '+day+' · het bestuur gebruikt voor de noodverkoop de gemelde hersteltijd',()=>{
  const read=Z.health21.interval14;
  for(const due of [16,17,18,19]){
   const {w,t}=fixture(day,5),p=t.roster[0];
   p.injuredUntil=due;
   const q=L.report11(w,t),estimate=read(t,p,day);
   let readings=0;
   Z.health21.interval14=function(team,player,today){
    if(t===team&&player===p&&today===day)readings++;
    return read(...arguments);
   };
   let action;
   try{action=G.earlyReview42(w,t,q)}finally{Z.health21.interval14=read}
   assert.ok(readings>0);
   assert.equal(action,day+estimate.estimate>17);
   assert.equal(!!t.flows.liquidation,action);
  }
 });
 test('Dag '+day+' · een getekende overgang telt op de ingangsdag, een gerucht telt niet',()=>{
  // Exercise an already saved queue at both sides of the cut-off.
  // Normal immediate transfers need no hypothetical delivery date.
  for(const count of [4,5])for(const start of [17,18]){
   const {w,t}=fixture(day,count);
   const arriving=count===4,p=arriving?w.teams.c0.roster[0]:t.roster[0];
   const x={id:p.id,from:arriving?'c0':t.id,to:arriving?t.id:'c0',
    weekly:.3,years:1,fee:0,signing:0,start};
   w.tenders28=[{...x,owner:x.from,buyer:x.to,due:day+1,until:day+2,year:w.year}];
   assert.equal(R.entryGap44(w,t),arriving?1:0);
   w.tenders28=[];w.forward14=[x];
   const gap=arriving?Number(start>17):Number(start<=17);
   assert.equal(R.entryGap44(w,t),gap);
   const action=G.earlyReview42(w,t,L.report11(w,t));
   assert.equal(action,gap===1);
   assert.equal(t.flows.liquidation||0,gap?(day===7?41:27):0);
   assert.deepEqual(w.forward14,[x]);
  }
 });
}
