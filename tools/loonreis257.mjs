// Lees uitsluitend vertrouwde opnamen. De begroting na een reis is geen
// bewijs van een betaling. De opdracht bewaart de werkelijke prijs.
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
const [src,s,d]=process.argv.slice(2);
const {build,w,seed}=deserialize(gunzipSync(file(src+'/before-'+s+'-'+d+'.v8.gz')));
assert.deepEqual([seed,w.year,w.day],[23901,+s,+d]);
if(w.year===2){
 const {mission29,studies42,flows}=w.teams.c61;
 assert.deepEqual(mission29,['p1dmmzf0-0',18,'c128',13,0.43,'Spanje']);
 assert.deepEqual(studies42.map(x=>x[3]),[12]);
 assert.ok(mission29[4]+studies42[0][4]<=flows.missions29&&flows.missions29<=flows.projects);
 console.log(JSON.stringify({build,id:'c61',year:w.year,day:mission29[3],euros:Math.round(1000*mission29[4])}));
}else{
 assert.equal(w.year,5);
 const t=w.teams.c19,b=t.board20;
 assert.equal(t.intake14.year,5);
 console.log(JSON.stringify({build,academy:t.intake14.players.map(p=>p.id),board:[b.risk,b.patience,b.finance,b.debt,b.investment]}));
}
