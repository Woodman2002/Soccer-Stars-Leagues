import {open} from './opening.mjs';
import {createHash} from 'node:crypto';
import {writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
const digest=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex');
for(const v of process.argv.slice(2)){
 const start=Date.now();
 const o=await open(v),{w,C,V}=o;
 const rows=w.free.map(p=>({p,id:p.id,name:p.name,rating:V.overall(p)}));
 const measure=process.env.MEET==='ja';
 const result={v,worker:o.pkg[3],n:rows.length,start:digest(w)};
 const extra=measure?(await import('./observer.mjs')).observer(o,rows):null;
 for(const until of [13,26]){
  await C.advance(w,{until,stop:false});
  assert.equal(w.day,until+1);
  result['d'+w.day]={n:rows.length-rows.filter(({p})=>w.free.includes(p)).length,hash:digest(w),matches:w.fixtures.filter(f=>f.sc).length};
 }
 if(measure)write('bewijs/'+v+'.json',JSON.stringify(extra.end()));
 console.log(JSON.stringify({...result,ms:Date.now()-start}));
}
