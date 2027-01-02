// Controleer de vijf echte gesprekspartners van S6 op de openingsstand.
// Geen kalenderverwerking, geen vervanging van de selectie of indiening.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const {world_recruitment:R,world_deals:D,world_finance:F}=await engine();
const {w,build:input}=deserialize(unpack(file(base+'/before-6-0.v8.gz')));
assert.equal(input,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
assert.ok(w.unemployed20&&!w.owner21?.active&&w.year===6&&w.day===0);
const team=w.teams.c211;
const snapshot=()=>digest(JSON.stringify([team,w.free,w.offers,w.tenders28]));
const before=snapshot();
assert.equal(team.name,'Antwerp');
assert.equal(team.cash,243.371);
assert.equal(team.roster.length,11);
const assessment=F.sustainableSigning;
let audit;
F.sustainableSigning=(...args)=>{
 const q=F.signingAssessment49(...args);
 const ok=assessment(...args);
 assert.equal(!!ok,!!q.ok);
 audit={problem:q.reason,warning:q.warning,hard:q.hard};
 return ok;
};
const euro=x=>x==null?null:Math.round(1000*x);
for(const id of ['p444ebp-9','p1l4yr4b-1','ph4m4w2-1','pfw01bt-2','p1433vhs-2']){
 const p=w.free.find(x=>x.id===id);
 assert.ok(p&&!p.contract);
 for(let years=1;years<=4;years++){
  const review={};
  audit=undefined;
  const d=D.aiDeal(w,team,p,null,0,0,null,0,R.report9(w,team,p),review,years);
  console.log(JSON.stringify({input,build,id,name:p.name,years,accepted:!!d,weekly:euro(review.proposedWeekly),
   signing:euro(review.proposedSigning),reason:review.rejection,details:review.reason,...audit}));
 }
}
assert.equal(snapshot(),before);
