// Look only at real decisions, never interchangeable archive labels.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_competitions:K,world_deals:D,core_ai:A}=await engine();
const sample=C.createWorld(null,23901);
sample.exact=true;sample.perHalf=20;
const nav=sample.club;
function snapshot(w){
 const clubs=Object.values(w.teams).map(t=>[t.id,t.cash,t.salaryDue22,t.licence,t.flows,t.manager,t.boss20?.id,t.offers22,
  t.roster.map(p=>[p.id,p.contract,p.week17,p.injuredUntil,p.suspended20,p.seasonStats,p.fit,p.loan?.owner,p.mood17?.recent])]);
 return {clubs,offers:w.offers,free:w.free.map(p=>p.id),orders:w.globe20.bills,transfers:w.globe20.transfers,foreign:w.foreignFlows42,seed:w.seed};
}
function run(id){
 const w=structuredClone(sample);w.club=id;
 assert(Object.keys(w.teams).every(c=>!D.controls42(w,c)));
 const stage=[];
 for(const day of [0,17]){
  w.day=day;C.advance(w,{until:day,stop:false});stage.push(snapshot(w));
 }
 const f=K.fixture(w,18,nav,'c0','cup','Proef',1,true);w.day=18;
 const m=A.simulate(C.matchFor(w,f));C.commitMatch(w,f,m.score,m.winner,m);
 stage.push({state:snapshot(w),score:f.sc,stats:f.stats,expected:f.expected,injuries:f.injuries21,changes:f.changes});
 console.log(id,stage.map(s=>createHash('sha256').update(JSON.stringify(s)).digest('hex')),f.sc);
 return JSON.parse(JSON.stringify(stage));
}
const normal=run(nav);
for(const id of ['c0','c100']){
 const alternative=run(id);
 for(let i=0;i<3;i++){
  const a=normal[i],b=alternative[i];
  for(const key in a){
   if(JSON.stringify(a[key])===JSON.stringify(b[key]))continue;
   if(key==='clubs'||key==='state'){
    const original=a[key].clubs||a[key],twin=b[key].clubs||b[key];
    for(let j=0;j<original.length;j++)if(JSON.stringify(original[j])!==JSON.stringify(twin[j]))console.log('verschil',i,j);
   }
   assert.equal(false,true,key+' stap '+i);
  }
 }
}
