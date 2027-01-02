// Reconcile the purchase history with archived proceeds and actual payment dates.
import {engine} from '../tests/bundle.mjs';
import {resolve,join} from 'node:path';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [folder,years,output]=process.argv.slice(2);
const n=+years,src=resolve(folder),site=resolve(src,'../site');
assert.ok(Number.isInteger(n)&&n>=1&&output&&!resolve(output).startsWith(src+'/'));
process.env.SSL_SITE=site;
const {world_finance:F}=await engine();
const build=createHash('sha256').update(readFileSync(join(site,'world/game-worker.js'))).digest('hex');
function load(path,year,day){
 const raw=readFileSync(join(src,path));
 const saved=deserialize(path.endsWith('.gz')?gunzipSync(raw):raw);
 assert.deepEqual([saved.build,saved.w.year,saved.w.day],[build,year,day]);
 assert.ok(!saved.w.estates22?.length,'Controleer termijnen bij een boedel afzonderlijk.');
 return saved.w;
}
const bills=[],moves=[],sales=[];
for(let y=1;y<=n;y++){
 const summer=load('after-'+y+'.v8',y+1,0);
 const next=load('before-'+(y+1)+'-17.v8.gz',y+1,17);
 const record=summer.history.find(h=>h.year===y).track32;
 moves.push(...record.moves.filter(r=>!r.loan&&r.year===1&&r.day<27));
 sales.push(...record.sales||[]);
 for(const b of summer.globe20.bills){
  if(b.year!==y+1||(b.day??1)>17)continue;
  const key=s=>[s.year,s.day,s.name,s.from,s.to,s.amount,s.conditional];
  assert.ok(!next.globe20.bills.some(r=>JSON.stringify(key(r))===JSON.stringify(key(b))));
  bills.push({...b,due:F.billDue29(summer,b)});
 }
 console.log(y,'aankoopregels',moves.length,'afzonderlijke verkoopregels',sales.length,'termijnen',bills.length);
}
const key=r=>[r.c,r.p,r.start].join(':');
assert.equal(new Set(moves.map(key)).size,moves.length);
for(const [id,club,start,net] of sales){
 const past=moves.find(r=>r.p===id&&r.c===club&&r.start===start);
 if(!past)continue;
 assert.equal(past.sale,undefined);
 past.sale=net;
}
writeFileSync(output,gzipSync(JSON.stringify({build,n,moves,bills})),{flag:'wx'});
