import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_tactic_library:L,core_formations:G,core_random:R}=await engine('ui/game.js','ui/app.js');
function incoming(points,idea=''){
 const buf=Buffer.alloc(80);
 points.flat().forEach((v,i)=>buf.writeDoubleBE(v,8*i));
 const data=buf.toString('base64url'),body=idea?idea+'.'+data:data;
 return (idea?'SSL2.':'SSL1.')+body+'.'+R.hash(body).toString(16).padStart(8,'0');
}
test('04-14 · herstellen doet geen stille import en laat geldige posities ongemoeid',()=>{
 for(const idea of ['','druk']){
  for(const [x,y] of [[.72,.5],[.465,.011],[-12.6,.01],G.forms.Breed[0]]){
   const f=structuredClone(G.forms.Breed);f[2]=[x,y];
   const input=incoming(f,idea);
   assert.equal(L.readCode(input),null);
   assert.equal(L.decode(input),null);
   const repair=L.repair(input);
   assert.deepEqual(repair.moved,[2]);
   assert.equal(repair.idea,idea);
   assert.ok(G.legal(repair.points));
   for(const i of [0,1,3,4])assert.deepEqual(repair.points[i],f[i]);
   const code=L.share(repair.points,idea);
   assert.deepEqual(L.readCode(code),{points:repair.points,idea});
  }
 }
});
test('04-14 · één speler overlapt twee andere, vijf op dezelfde plek en alle vijf over de lijn',()=>{
 const f=[[.2,.5],[.14,.5],[.26,.5],[.36,.1],[.36,.9]];
 const repaired=L.repair(incoming(f));
 assert.deepEqual(repaired.moved,[0]);assert.deepEqual(repaired.points.slice(1),f.slice(1));
 for(const [x,y] of [[.2,.5],[1,1],[0,1],[.465,0],[.5,.5],[-1e200,1e200]]){
  const block=incoming(Array(5).fill([x,y])),draft=L.repair(block);
  assert.ok(G.legal(draft.points));
  assert.deepEqual(draft,L.repair(block));
  assert.equal(L.readCode(block),null);
 }
});
test('04-14 · geen herstel van beschadigde, onbekende, onbegrensde of niet-eindige invoer',()=>{
 const f=Array(5).fill([.23,.5]),code=incoming(f,'band');
 for(const bad of [false,null,{},'x'.repeat(1e6),incoming(G.forms.Ruit),incoming(f,'toString'),incoming(f,'tekst'),code.replace('band','druk'),
  code.slice(0,-1),code+'.5412',code.replace('SSL2','SSL4'),incoming(Array(5).fill([NaN,.3])),incoming(Array(5).fill([.1,Infinity]))]){
   assert.equal(L.repair(bad),null);
 }
});
