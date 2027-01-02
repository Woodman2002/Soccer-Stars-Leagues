// Meet op vastgelegde ochtenden, zonder de oorspronkelijke wereld of
// seizoensuitkomst te wijzigen. Elke aanroep beoordeelt het getoonde moment.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_market:M,world_deals:D,world_finance:F,world_recruitment:R,core_players:Q}=await engine();
console.log(createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex'));
for(const fileName of process.argv.slice(2)){
 const {w}=deserialize(unpack(file(fileName)));
 const n={teams:0,players:0,listed:0,scouts:0,interested:0,ok:0,agreements:0};
 for(const t of Object.values(w.teams)){
  n.teams++;n.players+=t.roster.length;
  for(const p of t.roster.slice()){
   if(p.available20!==w.year||!D.listingAge43(w,t,p))continue;
   n.listed++;
   const q=M.separation.quote(w,t,p);
   if(q.open)n.interested++;
   if(q.ok)n.ok++;
   const cash=t.cash,prior=F.playerCost11(w,t,D.portion11(w)).payroll;
   const scouts=D.liveInterest42(w,t,p).length;
   if(scouts)n.scouts++;
   const entry=R.entryGroup43(w,t).length;
   const done=M.separation.consider(w,t,p);
   if(!done)continue;
   n.agreements++;
   console.log(w.year,w.day,t.name,p.id,p.name,p.age,Q.overall(p),q.ask,q.remaining,q.unhappy,q.preference);
   assert.equal(F.playerCost11(w,t,D.portion11(w)).payroll,prior);
   assert.equal(t.cash,F.round9(cash-q.fee));
   assert.ok(w.free.includes(p)&&!t.roster.includes(p)&&q.fee<q.remaining);
   assert.ok(R.entryGroup43(w,t).length>=Math.min(entry,5));
  }
 }
 console.log(fileName,n);
}
