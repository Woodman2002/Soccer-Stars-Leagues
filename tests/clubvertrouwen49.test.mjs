import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R}=await engine();
const start=C.createWorld('c0',123);

function dossier(from,to){
 const w=structuredClone(start),s=w.teams[from],t=w.teams[to],p=s.roster[7];
 D.relations21.ensure(w,s,p);
 assert.notEqual(s.boss20.id,t.boss20.id);
 function assess(current,earlier){
  p.life20.trust=current;
  p.life20.coach21=earlier==null?[]:[[t.boss20.id,earlier,w.year,t.id]];
  assert.equal(D.relations21.bond(s,p),current);
  assert.equal(D.relations21.bond(t,p),earlier??50);
  const review=L.review42(w,s,t,p);
  const offer=L.offer27(w,s,t,p,.75,false,{goal:20,rights:0},2,review);
  const calendar=R.minutes42(w,t,p,3);
  const loan=D.proposal(w,t,p,s,2,undefined,'loan');
  const purchase=D.proposal(w,t,p,s,3,3);
  return {
   own:R.minutes42(w,s,p,3).credibility,
   newClub:[calendar.credibility,purchase.credibility42,loan.credibility42,review.pathway.credibility],
   observed:[calendar.minutes,calendar.overload,review.pathway.minutesAway,
    R.minutes42(w,t,R.report9(w,t,p),3).credibility],
   player:offer.preference,owner:offer.ownerValue
  };
 }
 return assess;
}

for(const [side,from,to] of [['AI','c0','c46'],['mens','c1','c0']]){
 test(side+' als koper of huurder erft het vertrouwen in de huidige trainer niet',()=>{
  const assess=dossier(from,to);
  const low=assess(20),high=assess(80);
  assert.ok(high.own>low.own);
  assert.deepEqual(high.observed,low.observed);
  // Vertrouwen thuis kan zijn geduld beïnvloeden. Vergelijk hier alleen
  // de geloofwaardigheid van de nieuwe club, niet zijn hele afweging.
  assert.deepEqual(high.newClub,low.newClub);
 });
 test(side+' als koper of huurder wordt beoordeeld op de eigen eerdere band',()=>{
  const assess=dossier(from,to);
  const low=assess(50,20),neutral=assess(50),high=assess(50,80);
  for(const a of [low,high]){
   assert.equal(a.own,neutral.own);
   assert.deepEqual(a.observed,neutral.observed);
   assert.equal(a.owner,neutral.owner);
  }
  assert.ok(high.player>low.player);
  for(const [i,value] of neutral.newClub.entries()){
   assert.ok(low.newClub[i]<value&&value<high.newClub[i]);
  }
 });
}
