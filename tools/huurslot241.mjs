// Some released or retired players disappear at the year boundary. Read their
// last loan before closing, without simulating a decision or changing the save.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {resolve} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const [dir,arg]=process.argv.slice(2);
const year=Number(arg);
assert(year>=3&&year<=10);
const {build,w}=deserialize(unpack(file(resolve(dir,'voor-'+year+'-172.v8.gz'))));
assert.equal(build,'787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d');
assert.deepEqual([w.seed,w.year,w.day,w.finished],[23901,year,172,true]);
const rows={};
for(const p of [...Object.values(w.teams).flatMap(t=>t.roster),...w.free]){
 const end=p.life20?.events?.find(e=>e[0]===year&&e[6]&&['Terug na huur','Koopoptie'].includes(e[2]));
 if(end)rows[p.id]=end;
}
console.log(JSON.stringify({year,rows}));
