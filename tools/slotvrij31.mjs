// Lees uitsluitend de afsluiting na de laatste wedstrijd, in de eigen oorspronkelijke bundel.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
const [base]=process.argv.slice(2);
const build='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
const sha=x=>createHash('sha256').update(x).digest('hex');
const digest=w=>sha(JSON.stringify(w));
assert.equal(sha(file(process.env.SSL_SITE+'/world/game-worker.js')),build);
const observed=[];
globalThis.verklaring31=row=>observed.push(row);
const {world_career:C}=await engine('world/game-worker.js',undefined,code=>{
 const spot='return {pressure,leave:europe.hard||league.hard||pressure>3,hard:europe.hard||league.hard,cause};';
 assert.equal(code.split(spot).length,2);
 return code.replace(spot,`if(p.id==='p1c0weu8-3'&&t.name==='Almere City'){
   globalThis.verklaring31({closing,club:t.id,naam:p.name,division:t.division,status:m.departure42?.status,
    verzoek:m.request,omvang:t.roster.length,achterstand:t.playerDue11,loon:t.roster.reduce((s,x)=>s+wage(x)*(x.loan?.share??1),0),
    factor:1.2+1.6*u.money+2*u.security,pressure,hard:europe.hard||league.hard,cause,career,stage,
    rise,offers,doubt,belief,attachment,security,trust,continental,payment,project,setbackGoal,league,europe});
  } `+spot);
});
function compare(){
 const {w,build:version}=deserialize(unpack(file(base+'/before-10-172-close.v8.gz')));
 assert.equal(version,build);
 assert.deepEqual([w.seed,w.year,w.day,w.finished],[23901,10,172,true]);
 assert.ok(C.newSeason(w));
 assert.equal(w.year,11);
 const p=w.free.find(x=>x.id==='p1c0weu8-3');
 assert.equal(p.prior20.exit42,'refusedRole');
 return {waarnemingen:observed,afloop:p.prior20.exit42,herhaling:digest(w)};
}
const result=compare();
globalThis.gc?.();
const saved=deserialize(file(base+'/after-10.v8'));
assert.equal(saved.build,build);
result.bewaard=digest(saved.w);
console.log(JSON.stringify(result,null,2));
assert.equal(result.herhaling,result.bewaard);
