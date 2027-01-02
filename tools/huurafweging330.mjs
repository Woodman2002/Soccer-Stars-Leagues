// Bekijk dezelfde verhuur opnieuw vóór de afhandeling. Er wordt niet getekend.
// De aparte kopieën bevatten de eerder overeengekomen voorwaarden én het
// toenmalige rapport van de huurder. Er is geen informatie uit de uitslag.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_loans:L,world_deals:D,world_recruitment:R,core_players:Q}=await engine();
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const rows=[];
for(const day of [8,9,18]){
 const bytes=file(process.argv[2]+'/2-'+day+'.v8.gz');
 const data=deserialize(gunzipSync(bytes));
 assert.ok(data.source.build.startsWith('f5e7e4cf'));
 for(const doc of [data,data.second].filter(Boolean)){
  const {w,deal:d}=structuredClone(doc);
  assert.deepEqual([w.seed,w.year,w.day],[717,2,day]);
  const t=w.teams[d.from],buyer=w.teams[d.to],p=t.roster.find(x=>x.id===d.id);
  assert(p&&!p.loan&&!D.controls42(w,t));
  const review=L.review42(w,t,buyer,p,d.report);
  const a=review.pathway;
  const {rights,goal,refund42,penalty42,cause42}=d.choice;
  const terms={rights,goal,refund42,penalty42,cause42,fee28:d.fee};
  const consider=(v,rev=review)=>L.offer27(w,t,buyer,p,d.share,!!d.option,v,0,rev);
  const ordinary=consider(terms);
  const basis=Q.scale11(Q.overall(p))*52*L.remaining42(w,p);
  const compensation=review.a.finance*Math.log1p(d.fee/Math.max(1,basis));
  const loss=a.benchQuality49*(D.recoverySale11(w,t)?1-review.a.risk:1);
  const comparison=consider(terms,{...review,pathway:{...a,needNow:a.needNow-loss}});
  const safe=consider({...terms,rights:0,penalty42:0,cause42:'any'});
  const unpriced=consider({...terms,rights:0,penalty42:0,cause42:'any',fee28:0});
  assert.equal(ordinary.preference,comparison.preference);
  assert.equal(ordinary.tenantValue,comparison.tenantValue);
  assert(ordinary.ownerValue<=comparison.ownerValue);
  const current=R.saleView49(w,t,p);
  rows.push({day,id:d.id,name:p.name,from:t.name,to:buyer.name,level:Q.overall(p),
   other:t.roster.filter(x=>x!==p).map(Q.overall).sort((a,b)=>b-a),share:d.share,terms,
   wage:Q.wage(p),end:d.end42,home:a.minutesHome,away:a.minutesAway,target:current.target,
   benchRisk:a.benchRisk,benchQuality:a.benchQuality49,
   earlier:d.pact.ownerValue,beforeQuality:comparison.ownerValue,withQuality:ordinary.ownerValue,
   withFee:ordinary.ownerValue+compensation,noRecall:safe.ownerValue+compensation,noRecallOrFee:unpriced.ownerValue,withoutRightOrFee:unpriced.ok,agrees:ordinary.ok,withoutRight:safe.ok,
   advice:consider(null).goal,source:hash(bytes)});
 }
}
assert.equal(rows.length,4);
console.log(JSON.stringify({build,rows},null,2));
