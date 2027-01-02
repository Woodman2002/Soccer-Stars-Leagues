import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_season_record:Y,world_finance:F,world_prestige:P,
 world_competitions:K,core_players:Q}=await engine();
const sample=C.createWorld('c23',23618);
const observed=['c32','c103'];
function position(w,id,d,first){
 const t=w.teams[id];
 if(t.division!==d){
  const u=Object.values(w.teams).find(x=>x.country===t.country&&x.division===d);
  u.division=t.division;t.division=d;
 }
 const list=w.pyramid[t.country]=[0,1,2,3,4].map(level=>K.division(w,t.country,level));
 const order=list[d];order.splice(order.indexOf(id),1);
 if(first)order.unshift(id);else order.push(id);
}
function campaign(w,year){
 w.finished=true;w.day=172;w.fixtures=[];
 for(const country of Object.keys(K.initialCo))w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
 position(w,'c32',Math.max(4-year,0),true);
 position(w,'c103',Math.min(4,year),false);
 for(const country of Object.keys(K.initialCo))w.winners[country]=w.pyramid[country][0][0];
 for(const [id,level] of [['c32',84],['c103',47]]){
  w.globe20.clubs[id]={minutes42:90,quality42:level*90};
 }
}
test('19-04 / V-3.13 · opmars van MVV en terugval van Real Madrid. Slechts de onderbouwde herinnering gaat mee',()=>{
 // This is a sensitivity test. Carry only the measured reputation through
 // repeated evaluations. Keep the two original squads and private terms
 // identical until the final call of the actual year transition.
 const trail=observed.map(id=>[sample.teams[id].rep20]);
 for(let step=0;step<9;step++){
  const w=structuredClone(sample);campaign(w,step);
  for(const [i,id] of observed.entries())w.teams[id].rep20=structuredClone(trail[i].at(-1));
  const clubs=Y.clubSeasonRecords(w);
  w.history=[{year:w.year,clubs,board:{trust:50},winners:w.winners}];
  D.season20(w,Object.fromEntries(observed.map(id=>[id,clubs[id]])));
  for(const [i,id] of observed.entries()){
   const t=w.teams[id];trail[i].push(t.rep20);
   assert.equal(Q.quality(t),Q.quality(sample.teams[id]));
   assert.equal(t.cash,sample.teams[id].cash);
  }
 }
 for(const [i,sign] of [[0,1],[1,-1]]){
  const rows=trail[i],before=rows[0],end=rows.at(-1);
  assert.equal(rows[1].history,before.history);
  for(const key of ['history','sport','world'])assert.ok(sign*(end[key]-before[key])>0);
 }
 assert.ok(trail[0].at(-1).sport>trail[1].at(-1).sport);
 assert.ok(trail[0].at(-1).world>trail[1].at(-1).world);
 const w=structuredClone(sample);campaign(w,9);
 for(const [i,id] of observed.entries())w.teams[id].rep20=trail[i].at(-1);
 assert.ok(C.newSeason(w));
 for(const [i,sign] of [[0,1],[1,-1]]){
  const id=observed[i],t=w.teams[id],initial=sample.teams[id],p=w.free[0];
  const before={...t,prestige:initial.prestige,rep20:initial.rep20};
  const old=D.outlook(w,before,p,null).diff,now=D.outlook(w,t,p,null).diff;
  const low=F.marketIncome(w,before),actual=F.marketIncome(w,t);
  assert.ok(sign*(t.prestige-before.prestige)>0);
  assert.ok(sign*(actual-low)>0);assert.ok(sign*(old-now)>0);
  const copy=structuredClone(w.prestige36);
  const quote=D.outlook(w,t,p,null);
  P.table(w).reverse();
  assert.deepEqual(D.outlook(w,t,p,null),quote);assert.deepEqual(w.prestige36,copy);
  console.log(t.name,'reputatie',before.prestige,t.prestige,'marktinkomen',low,actual,'afstand tot wens',old,now);
 }
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;
 w.day=18;F.saleDay9(w);w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);
 const t=w.teams.c32;
 console.log('MVV na eerste betaling',t.cash,t.flows);
 assert.ok(t.flows.fixed11>0&&t.flows.playerPaid11>0&&t.flows.coachPaid11>0);
});
