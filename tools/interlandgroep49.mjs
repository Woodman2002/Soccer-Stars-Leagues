// Hoeveel van de tekortkomingen op een meetdag raken een daadwerkelijk duel?
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unzip} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_emergency:E,world_international_duty:I}=await engine();
const {w,source}=deserialize(unzip(file(process.argv[2])));
assert.equal(source.build,createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex'));
const camp=w.nationalCamp;
assert(camp&&w.day<=camp.end);
const rows=[];
for(const t of Object.values(w.teams)){
 const selection=t.roster.filter(p=>E.registered(t,p));
 const ready=selection.filter(p=>E.playable(w,t,p));
 const duty=selection.filter(p=>I.awayOnDuty(w,p));
 const otherwise=selection.filter(p=>!(p.injuredUntil>w.day||p.suspended20>w.day));
 const match=w.fixtures.filter(f=>!f.sc&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 const clashes=match.filter(f=>f.day>=w.day&&f.day<=camp.end);
 assert.equal(ready.length,otherwise.filter(p=>!I.awayOnDuty(w,p)).length);
 const next=match[0]?.day??null;
 const postponed=match.filter(f=>f.postponedFor).map(f=>[f.day,f.postponedFor]);
 rows.push({club:t.name,contracts:selection.length,ready:ready.length,duty:duty.length,
   otherwise:otherwise.length,needed:I.needsPostponement(w,t),clashes:clashes.length,next,postponed});
}
const count=test=>rows.filter(test).length;
const summary={year:w.year,day:w.day,end:camp.end,size:rows.length,
 small:count(x=>x.ready<7),short:count(x=>x.ready<5),withoutDuty:count(x=>x.otherwise<7),
 shortWithoutDuty:count(x=>x.otherwise<5),shortPlaying:count(x=>x.ready<5&&x.clashes),
 inConflict:count(x=>x.needed&&x.clashes),shortPostponed:count(x=>x.ready<5&&x.postponed.length)};
console.log(JSON.stringify({source,summary,rows:rows.filter(x=>x.ready<7)}));
