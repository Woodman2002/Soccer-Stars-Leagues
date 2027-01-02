// Meet uitsluitend de twee vensters waar een volledige beginwereld van 2.41 bewaard bleef.
// Vergelijk registratiedag, speler, club en transfersom één voor één met de bestaande doorloop.
import {open} from './opening.mjs';
import {observer} from './observer.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2],seed=23901;
const digest=s=>createHash('sha256').update(s).digest('hex');
const hash=o=>digest(JSON.stringify(o));
const emit=(...args)=>console.error(new Date().toISOString(),...args);
const measure=process.env.MEET==='ja';
for(const year of process.argv.slice(3).map(Number)){
 const o=await open('363bb09',seed);
 const key='v241s'+year;
 const origin=year>1?read(dir+'/after-'+(year-1)+'.v8'):null;
 if(origin){
  const archive=deserialize(origin);
  assert.equal(archive.build,o.pkg[3]);assert.equal(archive.half,20);
  o.w=archive.w;
 }
 const {w,C,V}=o;
 assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[year,0,23901,20]);
 const rows=w.free.map(p=>({p,id:p.id,name:p.name,rating:V.overall(p)}));
 const check={key,source:origin&&digest(origin),worker:o.pkg[3],n:rows.length,start:hash(w)};
 const extra=measure?observer(o,rows):null;
 emit(key,'start',rows.length);
 for(const until of [13,26]){
  await C.advance(w,{until,stop:false});
  assert.equal(w.day,until+1);
  check['d'+w.day]={n:rows.length-rows.filter(({p})=>w.free.includes(p)).length,hash:hash(w),matches:w.fixtures.filter(f=>f.sc).length};
  emit(key,'dag',w.day,check['d'+w.day].n);
 }
 const extract=a=>a.filter(t=>t[0]===year&&t[1]<=26);
 const source=read(dir+'/season-'+year+'-players.json.gz');
 const decisions=extract(JSON.parse(gunzipSync(source)).market);
 const actual=extract(w.globe20.transfers);
 assert.deepEqual(actual,decisions);
 const free=decisions.filter(t=>t[7]==='Transfervrij');
 check.sourceRegistry=digest(source);check.registry=hash(decisions);
 check.deals=decisions.length;check.free=free.length;
 if(measure){
  const result=extra.end();
  const measured=result.players.filter(p=>p.signed).map(p=>[p.id,p.name,...p.signed]).sort();
  assert.deepEqual(measured,free.map(t=>[t[2],t[3],t[1],t[5]]).sort());
  write('bewijs/'+key+'.json',JSON.stringify(result));
 }
 console.log(JSON.stringify(check));
}
