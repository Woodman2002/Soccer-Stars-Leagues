// Uit de bestaande loopbanen. De spelwereld en het opslagformaat blijven ongewijzigd.
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const path=process.argv[2],bytes=file(path);
const x=deserialize(path.endsWith('.gz')?unpack(bytes):bytes),w=x.w;
assert(w.seed===23901&&w.perHalf===20&&w.exact&&w.unemployed20);
const types=new Set(['Contract','Doorstart','Huur','Terug na huur','Koopoptie','Transfer','Jeugdcontract',
 'Transfervrij','Voorcontract uitgevoerd','Einde huur','Faillissement','Contract ontbonden','Contract afgelopen','Einde contract']);
const people={};
function add(id,life){
 assert(!(id in people),id);
 people[id]=(life?.events??[]).filter(e=>types.has(e[2])).map(([y,d,k,c,,prev])=>[y,d,k,c,prev]);
}
for(const t of Object.values(w.teams)){
 for(const p of t.roster)add(p.id,p.life20);
 for(const p of t.intake14?.players||[])add(p.id,p.life20);
}
for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])add(p.id,p.life20);
for(const p of w.free)add(p.id,p.life20);
for(const [id,name,,,,,,,,body] of w.globe20.retired)add(id,JSON.parse(body));
console.log(JSON.stringify({build:x.source?.build??x.build,seed:w.seed,year:w.year,people}));
