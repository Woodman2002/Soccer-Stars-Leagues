// Fixed sporting inputs for the paired tests only. No career results are overwritten.
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
export const {world_career:C,world_competitions:K,world_finance:F,world_licence:V}=await engine();
export const sample=C.createWorld('c0',23901),c='Nederland';
export const mine=id=>f=>[f.h,f.a].includes(id);
export function setup(){
 const w=structuredClone(sample),clubs={},champions={};
 for(const country of Object.keys(K.initialCo)){
  const tiers=w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  tiers.forEach((g,division)=>g.forEach((id,i)=>clubs[id]={place:i+1,division,next:division}));
  champions[country]=tiers[0][0];w.winners[country]=tiers[0][0];
 }
 const low=w.pyramid[c][1][0],final=K.fixture(w,150,'c3',low,'cup',c,5,true);
 w.day=150;C.commitMatch(w,final,[0,1],1);K.afterDomestic(w,150);
 assert.equal(w.winners[c],low);
 const h={year:1,clubs,champions,winners:w.winners,scores:[[final.h,low,0,1,150,'cup',c,5]],reports:[],club:w.club};
 w.history=[h];K.updateEurope(w);
 assert.deepEqual(w.entries.map(g=>g.length),[16,8,8]);
 const savedGroups=w.natGroups,fold=w.teams.c1;
 w.year++;K.setupSeason(w);w.natGroups=savedGroups;
 for(const t of Object.values(w.teams)){
  t.flows={};t.prize=0;
 }
 for(const p of fold.roster.slice(4))p.injuredUntil=18;
 w.day=17;
 return w;
}
export function admit(w){
 const prior=structuredClone(w.entries);
 assert.ok(prior[0].includes('c1'));
 K.registration22(w);w.registered42=w.year;
 assert.ok(w.teams.c1.pending22);
 const local=g=>g.filter(id=>w.teams[id].country===c);
 assert.deepEqual(w.entries.map(local),[['c0','c2'],['c8'],['c3']]);
 assert.equal(w.entries.flat().length,new Set(w.entries.flat()).size);
 assert.ok(!w.entries.flat().includes('c1'));
 w.day=18;F.saleDay9(w);
}
export function play(w,day,order=id=>Number(id.slice(1))){
 w.day=day;
 for(const f of w.fixtures.filter(f=>f.type==='euro'&&f.day===day&&!f.sc)){
  const home=order(f.h)<order(f.a);
  assert.ok(C.commitMatch(w,f,home?[2,0]:[0,2],home?0:1));
 }
 K.afterDomestic(w,day);
}
export function full(){
 const w=setup();admit(w);
 for(const d of K.euDays)play(w,d);
 w.day=w.prepared=144;
 return w;
}
