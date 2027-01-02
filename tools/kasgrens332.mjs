// Losse controle op de oude openingen van 257. Tussenliggende dagen
// worden overgeslagen en leveren dus geen bewijs voor dagboekingen.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {kasmeting332} from './kasmeting332.mjs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {readFileSync as file,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {join} from 'node:path';
const [root,year]=process.argv.slice(2);
const y=Number(year);
assert(root&&Number.isSafeInteger(y)&&y>0);
const site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const digest=w=>hash(JSON.stringify(w));
const source={build:hash(file(site+'/world/game-worker.js')),seed:23901};
const archive=(tag,refer=y)=>JSON.parse(gunzipSync(file(join(root,'season-'+refer+'-'+tag+'.json.gz'))));
function world(tag){
 const x=deserialize(gunzipSync(file(join(root,'before-'+y+'-'+tag+'.v8.gz'))));
 assert(x.build===source.build&&x.w.seed===source.seed&&x.w.year===y&&x.w.exact&&x.w.perHalf===20);
 return x.w;
}
async function modules(){
 const {world_career:C,world_deals:deals,world_finance:finance,world_loans:loans,world_licence:licence}=await engine();
 return {C,deals,finance,loans,licence};
}
async function close(w,observer){
 const m=await modules();
 const q=observer?.(w,m);
 q?.slot();q?.slot();
 assert(w.finished&&m.C.newSeason(w)&&w.year===y+1&&w.day===0);
 q?.close();q?.close();q?.opening();
 return digest(w);
}
const original=await close(world('172-close'));
const dir=mkdtempSync('dist/kasgrens-'),path=join(dir,'kas-'+y+'.json.gz');
try{
 const before=kasmeting332(world('0'),await modules(),dir,source);
 before.opening();
 const candidate=await close(world('172-close'),(w,m)=>kasmeting332(w,m,dir,source,before.state));
 assert.equal(candidate,original);
 const bytes=file(path);
 const q=JSON.parse(gunzipSync(bytes));
 const cash=archive('cash'),next=archive('opening',y+1);
 assert.equal(Object.keys(q.following.clubs).length,272);
 for(const [k,t] of Object.entries(q.following.clubs)){
  assert.equal(t.cash,cash.clubs[k].cash);
  assert.equal(t.debt,next.clubs[k].debt);
 }
 assert.deepEqual(q.following.bills,cash.bills);
 const restarts=[];
 for(const a of q.following.estates)if(a.year===y){
  const k=a.id,l=cash.clubs[k].ledger;
  const debt=q.opening.clubs[k].debt;
  assert.equal(debt+(l.principal20||0)-a.debt,q.following.clubs[k].debt);
  restarts.push({id:k,begin:debt,mutatie:l.principal20||0,boedel:a.debt,krediet:a.loan,slot:q.following.clubs[k].debt});
 }
 console.log(JSON.stringify({bron:source.build,jaar:y,wereld:original,clubs:272,boedels:q.following.estates.length,restarts},null,2));
}finally{
 try{unlinkSync(path)}catch(e){if(e.code!=='ENOENT')throw e}
 rmdirSync(dir);
}
