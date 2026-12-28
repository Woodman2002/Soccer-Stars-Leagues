import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_finance:F,world_deals:D}=await engine();
const folder='../Onderzoek-2.44/poging7/sim-23901-20';
const {w,build}=deserialize(gunzipSync(readFileSync(folder+'/before-1-164.v8.gz')));
assert.equal(build,'164bb7b3ce75b2da149a2e6a1ccdb324ca3e93ff40f1cd6b3c85a828458c05c8');
const t=w.teams.c269,p=t.roster.find(a=>a.id==='p1xv69m2-0');
const q={weekly:.872,fee:3,role:6,years:3,renew:true};
const events=F.paymentCalendar43(w,t,p,q)[0].events.filter(e=>e.kind==='pay');
const A=D.retention20(w,t,p),review={variants44:[]},offer=D.renewPlan20(w,t,p,A,undefined,review);
console.log(JSON.stringify({club:t.name,player:p.name,day:w.day,cash:t.cash,was:p.week17,terms:q,events,
 risk:F.payPressure44(w,t,p,q),margin:D.continuity42?.(w,t,p,A,q)?.margin,
 offer:offer&&{fee:offer.fee,weekly:offer.weekly,years:offer.years},review:review.variants44?.map(z=>[z.years,z.noAdvance,z.decision])}));
const risk=F.payPressure44(w,t,p,q);
assert.equal(risk.first,169);assert.equal(risk.day,172);
assert.equal(risk.peak,2.65);assert.ok(events[0].cash>0&&events[1].without>0&&events[1].cash<0);
assert.ok(offer&&offer.fee===0&&offer.weekly<p.week17);
assert.equal(F.payPressure44(w,t,p,{...offer,renew:true}),null);
