// Meet geboekte verkoopsommen, huursommen en koopopties. Een vrij
// contract kan apart tekengeld kennen. De transfersom blijft daar nul.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,out]=process.argv.slice(2);
assert.ok(base&&out,'MAP UIT');
const hash=x=>createHash('sha256').update(x).digest('hex');
const rows=['reeks;seizoen;soort;aantal;nul;som;kleinste_positief;grootste;afwijkend;bron;wereldcode'];
for(const nr of [68,121]){
 const src=base+'/controle'+nr+'/dist';
 const raw=read(src+'/sim-23901-20/after-4.v8');
 const {build,roundBuild,w}=deserialize(raw);
 assert.deepEqual([w.seed,w.year,w.day,w.exact,w.perHalf],[23901,5,0,true,20]);
 assert.equal(build,hash(read(src+'/site/world/game-worker.js')));
 assert.equal(roundBuild,hash(read(src+'/site/world/game-round.js')));
 const source=hash(raw);
 const recorded=w.globe20.transfers.filter(x=>x[0]<=4);
 const types=[...new Set(recorded.map(x=>x[7]))].sort();
 assert.ok(recorded.every(x=>Number.isFinite(x[6])&&x[6]>=0&&x[0]>=1));
 for(let year=1;year<=4;year++)for(const type of types){
  const values=recorded.filter(x=>x[0]===year&&x[7]===type).map(x=>1000*x[6]);
  const positive=values.filter(x=>x>0);
  rows.push([nr,year,type,values.length,values.length-positive.length,values.reduce((s,x)=>s+x,0),
   positive.length?Math.min(...positive):'',positive.length?Math.max(...positive):'',
   values.filter(x=>x%1000!==0).length,source,build].join(';'));
 }
 console.log(nr,types,recorded.length);
}
save(out,rows.join('\n')+'\n');
