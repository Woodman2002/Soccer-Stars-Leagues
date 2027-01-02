// The two summer payments are contingent on promotion. Read them from
// a finished block before 2.43 advances to its third season.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const raw=file(process.argv[2]);
const {node,build,w}=deserialize(gunzipSync(raw));
assert.equal(node,process.versions.node);
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.ok(w.year===2&&w.day>=28&&w.seed===23901&&w.perHalf===20);
const player='p1er2h9s-2';
const moves=w.globe20.transfers.filter(x=>x[2]===player&&x[0]===2&&x[1]<=27).reverse();
assert.equal(moves.length,5);
const bills=w.globe20.bills.filter(b=>b.name===moves[0][3]);
console.log(JSON.stringify({build,node,snapshot:createHash('sha256').update(raw).digest('hex'),
 seed:w.seed,year:w.year,day:w.day,moves,bills},null,2));
