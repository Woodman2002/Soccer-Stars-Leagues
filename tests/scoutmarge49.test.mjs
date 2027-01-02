import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_market:M,world_recruitment:R,core_players:U}=await engine();
const sample=oudeBeginstand(23901);
const attrs=['power','aim','mass','stamina'];
const cohort=Object.values(sample.teams).filter(t=>t.id!==sample.club).flatMap(t=>t.roster);
test('Schatting · een onbekende kan ook buiten de marge vallen en de uiteinden verraden zijn niveau niet',()=>{
 const w=sample;
 const rows=cohort.map(p=>{
  const [a,b,m]=M.guess20(w,p,'rating',40);
  return {a,b,m,real:U.overall(p)};
 });
 const common=new Map();
 for(const {a,b,m,real} of rows){
  assert.ok(a<=m&&m<=b);
  const key=a+'-'+b;
  if(!common.has(key))common.set(key,new Set());
  common.get(key).add(real);
 }
 assert.ok(rows.some(x=>x.real<x.a)&&rows.some(x=>x.real>x.b),'de grenzen zijn geen garantie');
 assert.ok(rows.some(x=>x.a+x.b!==2*x.m),'geen vast symmetrisch interval rond de afgeronde schatting');
 assert.ok([...common.values()].some(set=>set.size>=5),'identieke schatting, uiteenlopende werkelijke niveaus');
});
test('Schatting · een grondige waarneming blijft onzeker en 85, 92 en 97 geven niet hetzelfde dossier',()=>{
 const stats=[40,70,85,92,97].map(n=>{
  const r=cohort.map(p=>{
   const [a,b,m]=M.guess20(sample,p,'rating',n);
   assert.ok(1<=a&&a<=m&&m<=b&&b<=99&&a<b);
   assert.equal(m,U.overall(M.estimates38(sample,p,n)));
   return {d:m-U.overall(p),width:b-a};
  });
  assert.ok(r.some(x=>x.d>0)&&r.some(x=>x.d<0));
  return {n,error:r.reduce((s,x)=>s+Math.abs(x.d),0),width:r.reduce((s,x)=>s+x.width,0)};
 });
 for(const [i,x] of stats.entries())if(i){
  assert.ok(x.error<stats[i-1].error&&x.width<stats[i-1].width,JSON.stringify(stats));
 }
});
test('Schatting · de eigen selectie is bekend, de AI en het filter rekenen met dezelfde waarneming',()=>{
 const w=structuredClone(sample),t=w.teams[w.club],rival=w.teams.c1;
 const exact=t.roster[0];
 for(const k of [...attrs,'rating']){
  const val=k==='rating'?U.overall(exact):exact[k];
  assert.deepEqual(M.guess20(w,exact,k),[val,val,val]);
 }
 for(const team of [t,rival])for(const p of w.teams.c2.roster){
  const x=R.report9(w,team,p),desk={...w,club:team.id};
  for(const k of attrs)assert.equal(M.guess20(desk,p,k,x.confidence)[2],x[k]);
  assert.equal(M.guess20(desk,p,'rating',x.confidence)[2],U.overall(x));
 }
});
test('Schatting · bij gelijke informatie wordt er op veel speelminuten minder sterk op één indruk geleund',()=>{
 const w=sample;
 let first=0,established=0;
 for(const p of cohort){
  const error=min=>Math.abs(M.guess20(w,{...p,life20:{min}},'rating',40)[2]-U.overall(p));
  first+=error(0);established+=error(1800);
 }
 assert.ok(established<first);
});
