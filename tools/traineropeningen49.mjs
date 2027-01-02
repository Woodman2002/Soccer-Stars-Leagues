// Bewaar de volledig voorbereide invoer, vóór de spelers en trainers per
// vergelijking veranderen. Neem de controlewaarde van de meting zelf.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const rows=file('docs/meting-3.0/trainer.jsonl','utf8').trim().split('\n').map(JSON.parse);
const [info,...games]=rows;
assert.equal(info.mode,'trainer');
const site=process.env.SSL_SITE||'dist/site';
const data={worker:digest(file(join(site,'world/game-worker.js'))),node:process.versions.node,items:[]};
assert.equal(data.worker,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
const {world_career:C,world_competitions:T}=await engine();
for(let seed=info.first;seed<info.first+info.amount;seed++){
 const w=C.createWorld(null,seed);
 const pair=C.matchFor(w,T.fixture(w,0,'c23','c30','friendly','Niveau')).teams;
 const saved=games.filter(g=>g.seed===seed);
 assert.equal(saved.length,3);
 const control=digest(JSON.stringify(pair));
 for(const item of saved)assert.equal(control,item.control);
 data.items.push({seed,pair});
 console.error(seed,control);
}
process.stdout.write(gzipSync(JSON.stringify(data),{level:9}));
