// Herhaal de drie echte speldagen inclusief wedstrijden. Vraag vervolgens
// andere clubs naar dezelfde speler op een afzonderlijk bewaarde ochtend.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {join} from 'node:path';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import {deserialize} from 'node:v8';
const {world_career:C,world_deals:D,world_abroad:B,world_market:M,world_finance:F,core_players:Q}=await engine();
const folder=process.argv[2],id='p1lxeqj1-2';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js')));
function load(d){
 const x=deserialize(unzip(file(join(folder,'before-3-'+d+'.v8.gz'))));
 assert.equal(x.build,build);assert.equal(x.w.day,d);assert.equal(x.w.year,3);return x.w;
}
const w=load(19),p=w.free.find(x=>x.id===id),euro=x=>Math.round(x*1000);
const {ambition,money,security,minutes}=D.persona20(p);
const terms=q=>({wage:euro(q.weekly),bonus:euro(q.fee),years:q.years,role:q.role});
const report={build,who:{id,name:p.name,age:p.age,level:Q.overall(p),ambition,money,security,minutes},days:[],comparison:[]};
for(const day of [19,20,21]){
 assert.equal(w.day,day);
 C.advance(w,{until:day,stop:false});
 const bids=w.tenders28.filter(x=>x.id===id).map(x=>({club:x.buyer,...terms(x.deal),due:x.due}));
 report.days.push({day,bids});
 console.error(day,bids.length);
}
function outcome(x){
 const t=Object.values(x.teams).find(t=>t.roster.some(a=>a.id===id));
 assert.ok(t);
 const a=t.roster.find(a=>a.id===id);
 return {club:t.id,at:x.day,week:euro(a.week17),years:a.contract,role:a.mood17.role,registered:a.role42.day,cash:euro(t.cash),moves:x.moves};
}
const real=load(22);
report.result=outcome(w);assert.deepEqual(report.result,outcome(real));
report.result.sameWorld=hash(JSON.stringify(w))===hash(JSON.stringify(real));
console.error(report.result);
const x=load(19),a=x.free.find(a=>a.id===id);
for(const t of Object.values(x.teams)){
 const q=B.contract42(x,t,null,a,1,6);
 const available=q?.willing&&M.permitBid11(x,t,0,q.fee,q.weekly).ok;
 report.comparison.push({id:t.id,name:t.name,tier:t.division+1,five:Q.quality(t),budget:euro(F.wagePlan10(x,t).capacity),
   willing:q?.willing??false,reason:q?.reason,allowed:!!available,...(q?terms(q):{})});
}
console.log(JSON.stringify(report));
