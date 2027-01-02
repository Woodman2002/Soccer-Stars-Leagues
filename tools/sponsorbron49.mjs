// Meet de echte voorwaarden bij elk bestuur op dag 18. De wereld hoort
// met uitsluitend een waarnemer exact dezelfde volgende ochtend te geven.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,tag,y]=process.argv.slice(2);
assert.ok(archive&&site&&out&&tag&&+y>=1,'ARCHIEF SITE UIT REEKS JAAR');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const checks=[];
function load(d){
 const raw=read(archive+'/before-'+y+'-'+d+'.v8.gz');
 const s=deserialize(unpack(raw));
 assert.deepEqual([s.build,s.roundBuild,s.w.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[build,round,23901,+y,d,true,20]);
 checks.push([d,hash(raw)]);
 return s.w;
}
const w=load(17),rows=[];
const {world_career:C,world_finance:F}=await engine(undefined,undefined,s=>{
 const open='function autoSponsor42(w,t){';
 assert.equal(s.split(open).length,2);
 return s.replace(open,open+'globalThis.observe49(w,t,doAuto49);}\nfunction doAuto49(w,t){');
});
globalThis.observe49=function(w,t,fn){
 assert.equal(w.day,18);
 const offers=F.sponsors42(w,t);
 const cash=t.cash,old=t.sponsor42?.year===w.year?t.sponsor42:null;
 const prior=structuredClone(old);
 const value=fn(w,t);
 const desk=t.sponsor42?.year===w.year?t.sponsor42:null;
 const bids=F.sponsors42(w,t);
 rows.push({year:w.year,day:w.day,id:t.id,level:1+t.division,name:t.name,country:t.country,
  board20:t.board20,pending:!!t.pending22,insolvent:!!t.insolvent22,fees:t.flows?.sponsor20||0,
  playerDue11:t.playerDue11||0,salaryDue22:t.salaryDue22||0,cash,watch:t.watch11?.level,prior,offers,bids,desk});
 assert.equal(t.cash,cash);
 return value;
};
for(const day of [17,18]){
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 console.log(tag,y,w.day,rows.length);
}
assert.deepEqual(w,load(19));
assert.equal(rows.length,new Set(rows.map(r=>r.id)).size);
const absent=Object.values(w.teams).filter(t=>!rows.some(r=>r.id===t.id)).map(t=>({id:t.id,name:t.name,pending:t.pending22}));
save(out,gzipSync(JSON.stringify({tag,year:w.year,seed:23901,build,round,checks,rows,absent})));
