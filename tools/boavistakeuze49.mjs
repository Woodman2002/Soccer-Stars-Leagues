// Herhaal de historische biedingen vanaf de ochtend vóór de verkoop.
// Gebruik voor de tweede begroting dezelfde spelerskennis en dezelfde
// bestaande verplichtingen. Met de oorspronkelijke beslissingen moet de
// volgende opgeslagen spelwereld in haar geheel gelijk blijven.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
const [src,ref,next,out]=process.argv.slice(2);
assert.ok(src&&ref&&next&&out,'ARCHIEF SITE_68 PROEFSITE UIT');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=dir=>hash(read(dir+'/world/game-worker.js'));
process.env.SSL_SITE=ref;
const {world_career:C,world_recruitment:R,world_finance:F,world_deals:D}=await engine();
process.env.SSL_SITE=next;
const {world_finance:after}=await engine();
const pool=roundPool(1,ref);
const old=build(ref),current=build(next);
function load(d){
 const s=deserialize(unpack(read(src+'/before-1-'+d+'.v8.gz')));
 assert.deepEqual([s.build,s.roundBuild,s.w.seed,s.w.year,s.w.day,s.w.exact],[old,pool.hash,23901,1,d,true]);
 return s.w;
}
const money=x=>Number.isFinite(x)?Math.round(1000*x):null;
const id='c271';
const w=load(19),days=[],offers=[];
const grade=R.strategy42;
function budget(A,w,t,p,offer){
 const wage=A.wagePlan10(w,t);
 const plan=A.commitment42(w,t,p,offer?{...offer.deal,fee:offer.now+offer.deal.fee,instalment:offer.fee-offer.now,
  start:offer.start,summer42:offer.summer42}:{});
 return {capacity:money(plan.recurring),cash:money(t.cash),fixed:money(wage.operations),annual:money(wage.income),
   weekly:money(wage.weekly),approved:plan.ok,reason:plan.reason,warning:plan.warning,
   rows:plan.rows.map(r=>({year:r.year,revenue:money(r.income),fixed:money(r.fixed),salary:money(r.payroll),
    instalments:money(r.instalments),replacement:money(r.annual),cash:money(r.cash),low:money(r.downside)}))};
}
function day(){
 const t=w.teams[id];
 const row={day:w.day,group:t.roster.length,
  prior:budget(F,w,t),current:budget(after,w,t),sum:money(t.flows?.signings),
  offers:(w.tenders28||[]).filter(o=>o.buyer===id).map(o=>[o.id,money(o.fee),o.due]),
  moves:w.globe20.transfers.filter(x=>x[0]===1&&x[1]===w.day-1&&(x[4]===id||x[5]===id))};
 days.push(row);
}
R.strategy42=function(w,t,p,need,sport,offer){
 const r=grade.apply(this,arguments);
 if(t.id===id&&Number.isFinite(r.score)){
  const d=offer.deal,adjusted={...offer,now:offer.now??offer.fee};
  const item={day:w.day,player:p.id,name:p.name,price:money(offer.fee),week:money(d.weekly),contract:d.years,
   signing:money(d.fee),cost:money(r.cost),weeks:r.weeks,score:r.score,sport:r.sport,
   held:money(offer.held),heldPay:money(offer.heldPay),locked:money(offer.heldLater),
   exposed:money(r.exposed),uncovered:money(r.uncovered),free:money(r.free),other:money(r.other),
   flexibility:money(r.flexibility),room:D.careerSupport21(w,t).room,
   prior:budget(F,w,t,p,adjusted),current:budget(after,w,t,p,adjusted)};
  offers.push(item);
 }
 return r;
};
try{
 day();
 while(w.day<27){
  const before=w.day;
  await C.advanceInBatches(w,{until:before,stop:false},async games=>{
   assert.ok(games.every(m=>!m.quick13&&m.clock.regular===120*240));
   return pool.batch(games);
  });
  assert.equal(w.day,before+1);
  if(w.day===22||w.day===27)assert.deepEqual(w,load(w.day));
  day();
  console.log(w.day,offers.length,days.at(-1).prior.cash);
 }
 assert.equal(offers.filter(o=>o.price>0).length>0,true);
 save(out,JSON.stringify({seed:w.seed,old,current,round:pool.hash,id,days,offers},null,2)+'\n');
}finally{await pool.close()}
