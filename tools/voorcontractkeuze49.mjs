// Expose the competing external proposals in a temporary test module.
// The ordinary worker must produce the exact same complete world.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {engine} from '../tests/bundle.mjs';
import {voorLoonstap49} from '../tests/startloon49.mjs';
import {voorKasduur49} from '../tests/startkas49.mjs';

const file='world/game-worker.js';
const code=readFileSync(resolve(process.env.SSL_SITE||'dist/site',file));
const sha=raw=>createHash('sha256').update(raw).digest('hex');
const original=await engine();
const anchor='for(const x of options.sort((a,b)=>b.score-a.score)){';
const watch=await engine(file,undefined,src=>{
 assert.equal(src.split(anchor).length,2);
 return src.replace(anchor,anchor+'globalThis.reviewOffers49(t,options,x);');
});
const {world_career:C,world_finance:F,world_abroad:B,world_recruitment:R}=watch;
const pre=R.preCandidate42;
const names=x=>[x.p.name,x.p.id,x.seller?.id??null,x.pre42?'voorcontract':x.seller?'afwachten':'vrij',x.score];

function analyse(base){
 const w=structuredClone(base),ref=structuredClone(base);
 w.day=ref.day=86;
 original.world_abroad.buyers42(ref);
 const checked=[],decisions=[];
 globalThis.reviewOffers49=(club,options,top)=>{
  const choices=options.filter(x=>x.pre42&&x.seller.outside42);
  if(choices.length)decisions.push({club:club.id,choice:names(top),alternatives:choices.map(names)});
 };
 R.preCandidate42=function(...args){
  const [,buyer,seller,p]=args;
  const x=pre.apply(this,args);
  if(buyer.outside42&&seller.outside42)checked.push([buyer.id,p.id,x?.fit??null]);
  return x;
 };
 try{B.buyers42(w)}finally{R.preCandidate42=pre;delete globalThis.reviewOffers49}
 const unchanged=sha(JSON.stringify(w));
 assert.equal(unchanged,sha(JSON.stringify(ref)));
 const bids=(w.preBids42||[]).filter(o=>o.from.startsWith('ext')&&o.to.startsWith('ext'));
 for(const d of decisions){
  const [,id,,kind]=d.choice;
  if(kind==='vrij')continue;
  const actual=kind==='voorcontract'?w.preBids42:w.expiring42;
  assert.ok(actual.some(x=>x.id===id&&x.to===d.club));
 }
 return {unchanged,checked:checked.length,positive:checked.filter(x=>x[2]>0).length,
  bids:bids.map(({from,to,id})=>[from,to,id]),decisions};
}
const results={worker:sha(code),opening:analyse(C.createWorld('c0',23901))};
if(process.argv.includes('--openingen')){
 results.previousCash=analyse(voorKasduur49(C,F,'c0'));
 results.previousWages=analyse(voorLoonstap49('c0'));
}
console.log(JSON.stringify(results,null,2));
