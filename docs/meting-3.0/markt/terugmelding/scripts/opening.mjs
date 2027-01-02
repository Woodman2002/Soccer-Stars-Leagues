import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
globalThis.self={};
const hash=d=>createHash('sha256').update(d).digest('hex');
export async function open(path,seed=23901){
 const raw=read(path+'/worker.js');
 const pkg=read(path+'/controle.txt','utf8').trim().split(' ');
 const ref=JSON.parse(read(path+'/bundles.json'))['world/game-worker.js'];
 assert.equal(hash(raw),pkg[3]);
 const paths={Y:'world/birthdays',X:'core/random',B:'world/licence',C:'world/career',D:'world/deals',R:'world/recruitment',A:'world/abroad',M:'world/market',P:'world/prices',V:'core/players',L:'world/loans'};
 const aliases=Object.entries(paths).map(([v,f])=>[v,ref.indexOf(f+'.js')]).filter(([,n])=>n>=0);
 const code=process.env.MEET==='ja'?(await import('./observer.mjs')).instrument(raw.toString()):raw;
 const src=code+'\nexport const data={'+aliases.map(([v,n])=>v+':module'+n).join(',')+'}';
 const {data}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
 const w=data.C.createWorld('c0',seed);
 w.perHalf=20;
 return {...data,w,pkg}
}
if(process.argv[2]==='--open'){
 for(const path of process.argv.slice(3)){
  const {w,V,pkg}=await open(path);
  const a=w.free.map(p=>V.overall(p));
  console.log(JSON.stringify({version:path,worker:pkg[3],n:a.length,top:Math.max(...a),above70:a.filter(x=>x>=70).length,opening:hash(JSON.stringify(w.free)),top5:w.free.sort((a,b)=>V.overall(b)-V.overall(a)).slice(0,5).map(p=>[p.id,p.name,V.overall(p)])}));
 }
}
