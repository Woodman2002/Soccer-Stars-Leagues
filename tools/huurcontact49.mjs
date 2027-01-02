// Isolate one AI search on a copy. No matches, auctions, sanctions,
// external bids or paydays between calls. This is not a season replay.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base]=process.argv.slice(2);
const build=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const {world_recruitment:R,core_random:{random,hash}}=await engine(undefined,undefined,s=>{
 for(const [a,b] of [
  ['function research(buyer){','if(buyer.id!==globalThis.me49)return;'],
  ['const answer=proposal(w,buyer,p,t,2,undefined,\'loan\');','globalThis.g49.calls.push([p.id,p.name,t.name,p.age,!!answer?.willing]);'],
  [s.includes('inspect29(options,Math.max(reference')?'inspect29(options,Math.max(reference,ambition),borrowing,consider,buyer,seen,focus,profile,staff,network);':'if(borrowing)inspect29(loans.offers,Math.max(reference,ambition),borrowing,consider,buyer,seen,focus,profile,staff,network);','globalThis.g49.contacts=borrowing;'],
  ['const reach=2+Math.floor(scout.market/34),choices=[];','globalThis.g49.pool=dossiers.length;']
 ]){
  assert.equal(s.split(a).length,2,a);s=s.replace(a,a+b)
 }
 return s
});
for(const [marker,id] of [['5-0','c26'],['6-0','c22'],['6-17','c19']]){
 const {w,build:input}=deserialize(unpack(file(base+'/before-'+marker+'.v8.gz')));
 globalThis.me49=id;
 const a=w.teams[id];
 for(let i=0;i<6&&w.day<=17;i++,w.day++){
  const g=globalThis.g49={build,input,day:w.day,club:a.name,marker,calls:[]};
  const orders=R.recruitBetweenSeasons(w,random(hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
  g.decision=[...(orders.get(a)?.discussed||[])];console.log(JSON.stringify(g));
 }
}
