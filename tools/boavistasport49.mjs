// Vergelijk de gepubliceerde agenda, het echte gebruik en de toewijzing
// van de plaats. Een thuisstand is niet altijd de score van Boavista.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [src,ref,out]=process.argv.slice(2);
assert.ok(src&&ref&&out,'ARCHIEF SITE UIT');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(ref+'/world/game-worker.js'));
const round=hash(read(ref+'/world/game-round.js'));
const id='c271';
const checks=[];
function load(file){
 const raw=read(src+'/'+file),data=deserialize(file.endsWith('gz')?unpack(raw):raw);
 assert.deepEqual([data.build,data.roundBuild,data.w.seed,data.w.exact],[build,round,23901,true]);
 checks.push({file,source:hash(raw)});
 return data.w;
}
const sale=load('before-1-19.v8.gz');
const signed=load('before-1-27.v8.gz');
const finished=load('before-1-172-close.v8.gz');
const after=load('after-1.v8');
const t=finished.teams[id];
const h=after.history[0].clubs[id];
assert.deepEqual([sale.day,signed.day,finished.day,after.year,after.day],[19,27,172,2,0]);
const calendar=w=>w.fixtures.filter(f=>f.h===id||f.a===id);
const expected=calendar(sale).filter(f=>!f.sc).map(f=>f.id);
assert.deepEqual(expected,calendar(signed).filter(f=>!f.sc).map(f=>f.id));
const matches=calendar(finished).map(f=>({day:f.day,home:finished.teams[f.h].name,away:finished.teams[f.a].name,
 type:f.type,score:f.sc,result:f.outcome,known:expected.includes(f.id),winner:finished.teams[f.winner]?.name,
 own:f.sc[Number(f.a===id)],other:f.sc[Number(f.h===id)]}));
const details=[];
for(const m of finished.globe20.transfers.filter(x=>x[0]===1&&x[5]===id&&x[6]>0)){
 const p=t.roster.find(x=>x.id===m[2]);
 const at=signed.teams[id].roster.find(x=>x.id===m[2]);
 const history=p.life20.years.find(x=>x[0]===1&&x[1]===id);
 assert.ok(history&&history[4]===p.seasonStats.minutes);
 details.push({player:p.id,name:p.name,from:finished.teams[m[4]].name,day:m[1],fee:1000*m[6],
  age:at.age,years:at.contract,weekly:Math.round(1000*at.week17),role:at.mood17?.role,
  games:history[3],minutes:history[4],goals:history[5],events:p.life20.events,
  next:after.teams[id].roster.some(x=>x.id===p.id)});
}
assert.equal(details.reduce((s,p)=>s+p.fee,0),1000*t.flows.signings);
const placement={place:h.place,from:h.division+1,sport:h.sport42+1,final:h.next+1,
 winner:h.playoff42?.won,opponent:finished.teams[h.playoff42?.other]?.name,
 licence:after.teams[id].licence?.action,vacancy:h.vacancy||null};
assert.equal(placement.final,after.teams[id].division+1);
save(out,JSON.stringify({seed:finished.seed,build,round,checks,placement,details,matches},null,2)+'\n');
