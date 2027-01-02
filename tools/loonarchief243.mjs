import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const raw=readFileSync(process.env.HIST+'/hervat.v8.gz');
const {w,build}=deserialize(gunzipSync(raw));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.deepEqual([w.seed,w.perHalf,w.year,w.day],[23901,20,3,0]);
const players=new Map(),event=[],clubs={},bySource={};
function take(source,person){
 const {id,life20,name}=person;
 assert(id&&!players.has(id),id);
 players.set(id,source);
 bySource[source]=(bySource[source]||0)+1;
 for(const [year,day,kind,c,amount,detail] of life20?.events||[]){
  if(year===1||year===2)if(['Verlenging','Contract','Optie gelicht','Jeugdcontract','Voorcontract'].includes(kind))event.push([id,year,day,kind,c,amount,detail,source,name]);
 }
}
for(const [id,title,,,,,,,,packed] of w.globe20.retired)take('gestopt',{id,name:title,life20:JSON.parse(packed)});
for(const player of w.free)take('vrij',player);
for(const [k,n] of Object.entries(w.globe20.nations))for(const p of n.depth21||[])take('buitenland',p);
for(const [id,t] of Object.entries(w.teams)){
 clubs[id]=[t.name,t.division];
 for(const p of t.roster)take('selectie',p);
 for(const p of t.intake14?.players||[])take('jeugd',p);
}
console.error(JSON.stringify({build,count:players.size,bySource,events:event.length,clubs:Object.keys(clubs).length,tag:createHash('sha256').update(raw).digest('hex')}));
console.log(JSON.stringify({event,clubs}));
