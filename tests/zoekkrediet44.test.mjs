import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_finance:F,world_career:C,world_competitions:K,world_recruitment:R,world_deals:D,core_random:r}=await engine();

test('Open zoekdag na inschrijving beoordeelt krediet ook bij een kleine plus zonder geld te boeken',()=>{
 const w=C.createWorld(null,23901);
 w.day=17; K.registration22(w);w.registered42=w.year;
 w.day=18;
 const teams=Object.values(w.teams);
 for(const [i,t] of teams.entries())if(i%4!==3)t.cash=[-1,0,1][i%4];
 D.planWindow20(w);
 const quote=F.bridgeRoom44,seen=new Set();
 F.bridgeRoom44=function(world,t,...terms){
  const before=t.cash,room=quote(world,t,...terms);
  assert.equal(t.cash,before);
  assert.ok(Number.isFinite(room)&&room>=before-1e-6);
  if(terms[1]>before)seen.add(before);
  return room;
 };
 try{
  const orders=R.recruitBetweenSeasons(w,r.random(r.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
  assert.ok(orders instanceof Map);
  assert.ok(seen.has(1));
  assert.ok(teams.every(t=>Number.isFinite(t.cash)));
  for(const [buyer,{choices}] of orders){
   assert.ok(w.teams[buyer.id]===buyer);
   assert.ok(choices.every(c=>Number.isFinite(c.fee)&&c.fee>=0));
  }
 }finally{F.bridgeRoom44=quote}
});

test('Na een betaling vervalt de oude kredietindicatie bij een reeds geopende verkenning',()=>{
 const w=C.createWorld(null,23901),t=w.teams.c0;
 for(const p of t.roster){p.week17=.1;p.contract=2}
 w.day=1;F.saleDay9(w);w.day=17;K.registration22(w);w.registered42=w.year;w.day=18;F.saleDay9(w);
 w.day=20;F.month11(w,6/52);D.payroll21(w,6/52);w.day=21;t.cash=-200;
 w.teams.c1.cash=10000;
 w.globe20.bills=[{year:w.year,day:22,to:'c1',from:t.id,amount:1000}];
 R.withViews14(w,()=>{
  const d=R.view14(w,t),need=R.recruitmentNeed(t,d),p=R.report9(w,t,w.free[0]);
  assert.ok(d.spendable44>1);
  assert.ok(Number.isFinite(R.recruitScore(t,p,1,need)));
  t.cash-=1000;
  assert.equal(F.bridgeRoom44(w,t),t.cash);
  assert.equal(R.recruitScore(t,p,1,need),-Infinity);
  assert.equal(R.view14(w,t).spendable44,t.cash);
 });
});
