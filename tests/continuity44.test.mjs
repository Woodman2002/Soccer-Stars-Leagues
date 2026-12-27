import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from './bundle.mjs';
import {observeContinuity} from '../tools/continuity-audit.mjs';
import {observePlayers44} from '../tools/players44-audit.mjs';
import {observeDecisions} from '../tools/decision-audit.mjs';

async function setup(){
 const {world_career:C,world_facilities:facilities,world_competitions:competitions,world_licence:licence,
  world_abroad:abroad,world_market:market,world_prices:prices,world_recruitment:recruitment,world_loans:loans,
  core_players:players,world_deals:deals,world_finance:finance,talent29:youth,world_international:international}=await engine();
 return {C,facilities,competitions,licence,abroad,market,prices,recruitment,loans,players,deals,finance,youth,international};
}
const base=await setup();
const sample=base.C.createWorld(null,23901);
const digest=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
function watch(t,a,w){
 const dir=mkdtempSync('dist/continuity44-');
 t.after(()=>rmSync(dir,{recursive:true}));
 // Same order as simulate.mjs, including both other daily observers.
 const choices=observeDecisions(a,w,dir),money=observeContinuity(a,w,dir),people=observePlayers44(a,w,dir);
 const logs=file=>gunzipSync(readFileSync(dir+'/'+file+'-1.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 return {money,finish(){
  choices.close('checkpoint');money.flush();people.flush();
  return {rows:logs('continuity'),proof:logs('herstel')};
 }};
}
function restrict(t,amount){
 t.cash=-13;t.playerDue11=amount;
 t.watch11={level:5,ban:false,action:'limit',deficit:0,shortfall:13+amount,reserve:0,
  initial:13+amount,started:7,sinceYear:1,lateDay:7,lateYear:1,deadline:35};
}
test('Na uitgavenbeperking, verkoop en afkoop telt één dagsaldo, met het eerdere besluit apart',async t=>{
 const a=await setup(),v=structuredClone(sample),w=structuredClone(v);
 const observer=watch(t,a,w);
 function run(o,x){
  x.day=20;
  const h=x.teams.c232;
  restrict(h,.767);
  o.licence.distress22(x);
  assert.equal(h.watch11.level,5);
  o.facilities.considerBuilding(x,h);
  assert.equal(h.flows.liquidation,244);assert.equal(h.flows.serviceExit44,26.2);
  assert.equal(h.cash,204.033);
  o.abroad.day42(x);
 }
 run(base,v);run(a,w);
 assert.equal(digest(w),digest(v));
 const {rows,proof}=observer.finish();
 const day=rows.filter(x=>x[3]==='c232'&&x[1]===20&&x[2]==='day');
 assert.equal(day.length,1);const [row]=day;
 assert.equal(row[4],204.033);assert.equal(row[5],0);assert.ok(row[8]<2);
 assert.equal(row[28].ground,26.2);assert.equal(row[28].liquidation,244);
 const events=proof.filter(e=>e.id==='c232'&&e.day===20);
 const only=k=>{const a=events.filter(e=>e.event===k);assert.equal(a.length,1);return a[0]};
 assert.equal(only('hearing').watch,5);
 assert.equal(only('sale').before.watch,5);
 assert.ok(only('sale').watch<2);assert.equal(only('sale').receipt.price,244);
 assert.equal(only('serviceQuote').terms.fee,26.2);
 assert.equal(only('settled').before.site.exit,26.2);
 assert.equal(only('settled').cash,204.033);
 assert.ok(events.some(e=>e.event==='alternative'&&e.kind==='scouting'&&e.terms.sale===3));
 console.log('Heist',row[1],row[4],row[8],row[28].liquidation,row[28].ground);
});
test('Twee annuleringen, jaargrens en een gedwongen bouwstop blijven afzonderlijk herkenbaar',async t=>{
 const a=await setup(),w=structuredClone(sample),v=structuredClone(w);
 const observer=watch(t,a,w);
 function run(o,x,active){
  const c=x.teams.c25,b=x.teams.c271,G=o.facilities;
  x.day=19;
  c.cash=b.cash=10000;
  for(const team of [c,b]){
   assert.ok(G.buildFacility(x,team,'training'));assert.ok(G.buildFacility(x,team,'academy'));
  }
  x.day=20;
  const refunds=G.jobs(c).map(j=>G.progress(x,j).refund);
  restrict(c,Math.max(...refunds));
  o.licence.distress22(x);
  assert.ok(G.cancelForRecovery44(x,c));
  assert.ok(!c.construction);
  o.abroad.day42(x);
  x.day=172;x.finished=true;
  if(active)observer.money.record('before-close');
  G.closeProjects(x,b);
  o.licence.finishClosures22(x);
  return refunds;
 }
 run(base,v,false);const expected=run(a,w,true);
 assert.equal(digest(w),digest(v));
 const {rows,proof}=observer.finish(),events=proof.filter(e=>e.event==='cancel');
 const voluntary=events.filter(e=>!e.forced),forced=events.filter(e=>e.forced);
 assert.equal(voluntary.length,2);
 assert.deepEqual(voluntary.map(e=>e.refund).sort(),expected.sort());
 assert.ok(voluntary.every(e=>e.day===20&&e.id==='c25'&&!e.closing));
 assert.equal(forced.length,2);assert.ok(forced.every(e=>e.day===172&&e.id==='c271'&&e.closing&&e.refund===0));
 for(const e of events)assert.equal(a.finance.round9(e.loss+e.refund),e.cost);
 assert.equal(rows.filter(x=>x[3]==='c25'&&x[2]==='day').length,1);
 assert.equal(rows.at(-1)[2],'before-close');
});
test('De weekcontrole behoudt één dagregel per club. Een latere ontvangst verlaagt dezelfde dag het open loon',async t=>{
 const a=await setup(),v=structuredClone(sample),w=structuredClone(v);
 const observer=watch(t,a,w);
 function run(o,x){
  const h=x.teams.c232;
  x.day=91;restrict(h,.767);h.policy21={};
  o.licence.distress22(x);
  assert.ok(h.playerDue11>0);
  assert.ok(o.facilities.emergencySale(x,h,'stand'));
  o.abroad.day42(x);
 }
 run(base,v);run(a,w);assert.equal(digest(w),digest(v));
 const {rows,proof}=observer.finish(),day=rows.filter(r=>r[2]==='day'&&r[1]===91);
 assert.equal(day.length,272);assert.equal(new Set(day.map(r=>r[3])).size,272);
 const one=day.find(r=>r[3]==='c232');
 assert.equal(one[4],230.233);assert.equal(one[5],0);
 assert.equal(proof.filter(e=>e.event==='review'&&e.id==='c232').length,1);
});
