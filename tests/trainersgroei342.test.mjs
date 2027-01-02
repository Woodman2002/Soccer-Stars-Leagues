import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_coach_record:R,hall32:H,core_strategy:S,core_random:rng}=await engine();
const sample=C.createWorld('c0',123);
const fields=Object.keys(H.me(sample).craft32);
function trial(level=60,n=12,net=0,seed=123,id='me'){
 const b={id,style:.42,year:1,craft32:Object.fromEntries(fields.map(k=>[k,level])),
    values32:S.traits22(H.me(sample),.42),reputation:level};
 const t={id:'c0',roster:[],boss20:b,manager:level,style:b.style};
 const w={seed,year:1,teams:{c0:t},club:'c0',history:[],globe20:{coaches:[],nations:{}},
    hall32:{people:{[id]:{}}}};
 const y=H.current(w);
 y.form[id]=Array.from({length:n},(_,i)=>[i,'c0','league/Nederland/0',1,1,net,60,0,60,'c2']);
 return {b,t,w,y};
}
test('Zes neutrale beoordelingen mogen geen blinde beweging naar niveau 60 opleveren',()=>{
 for(const level of [35,60,85]){
  const {w,t,b}=trial(level,6),prior=structuredClone(b.craft32);
  H.development(w);
  assert.deepEqual(b.craft32,prior);
  assert.equal(t.manager,level);
  assert.equal(R.samples(w).management.n,6);
  assert.equal(R.samples(w).management.qualified,true);
 }
});
test('Werkervaring kan voor beide trainers groei, stilstand en verlies geven. Dezelfde trekking geeft per vak dezelfde verandering',()=>{
 const ai='coach-342',progress=new Set();
 // Find a pair with the same random stream by observing the two genuine
 // yearly calls below instead of comparing outcomes for unrelated seeds.
 const original=rng.hash;
 let calls=0,stream;
 try{
  rng.hash=x=>{if(typeof x==='string'&&x.endsWith('/1/vak')){calls++;return original('gedeeld/'+stream)}return original(x)};
  for(let i=1;i<=128;i++){
   stream=i;
   const one=trial(65,14,0,i),two=trial(65,14,0,i,ai);
   for(const {b,w,y} of [one,two]){
    y.grade[b.id]=[.35,2];
    H.review(w);
    assert.equal(b.learn32,1);
    const saved=JSON.parse(JSON.stringify(b)),before=structuredClone(saved);
    H.grow(w,saved,65,.42,14);
    assert.deepEqual(saved,before);
   }
   assert.deepEqual(one.b.craft32,two.b.craft32);
   assert.equal(one.t.manager,two.t.manager);
   assert.equal(one.b.reputation,two.b.reputation);
   assert.equal(one.t.style,.42);
   const after=structuredClone(one.b.craft32);
   H.development(one.w);H.development(one.w);
   assert.deepEqual(one.b.craft32,after);
   progress.add(Math.sign(one.t.manager-65));
  }
 }finally{rng.hash=original}
 assert.equal(calls,256);
 assert.deepEqual(progress,new Set([-1,0,1]));
});
test('Voor eenzelfde trainer verschillen de beoordeling en reputatie bij betere resultaten, ook zonder tweede leerbeurt',()=>{
 const good=trial(72,12,80),bad=trial(72,12,-80);
 for(const a of [good,bad]){H.review(a.w);H.development(a.w)}
 assert.equal(good.b.learn32,1);
 assert.ok(good.b.reputation>bad.b.reputation);
 assert.ok(good.y.progress.me[2]>bad.y.progress.me[2]);
 assert.deepEqual(good.b.craft32,bad.b.craft32);
 assert.ok(good.y.skills34.management[1]>bad.y.skills34.management[1]);
});
test('Een stil jaar en een al afgeronde oude beoordeling veranderen de trainer niet opnieuw',()=>{
 const idle=trial(55,0);
 const old=trial(62,10);
 old.y.skills34={management:[10,0]};
 for(const {w,b} of [idle,old]){
  const prior=structuredClone(b.craft32);
  H.review(w);H.development(w);
  assert.deepEqual(b.craft32,prior);
 }
});
