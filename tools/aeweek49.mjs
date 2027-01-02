// Reconstruct only the opening week of the original e653bd9 worker.
// Credit observations run on a clone and cannot finance a real transaction.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
const [site,originals]=process.argv.slice(2);
assert.ok(site&&originals,'Gebruik: node tools/aeweek49.mjs MAP_2.42AE/dist/site AE-eerste.csv');
const hash=v=>createHash('sha256').update(v).digest('hex');
const build=hash(file(site+'/world/game-worker.js'));
assert.equal(build,'9106a47e31e04e74aa656d60ebb519cab3ae0edcf1017bba284009375f4e3545');
const ids=file(originals,'utf8').trim().split(/\r?\n/).slice(1).map(x=>x.split(';')[4]);
assert.equal(new Set(ids).size,17);
process.env.SSL_SITE=site;
const {world_career:C,world_finance:F,world_licence:V,core_players:Q}=await engine();
const euro=x=>Math.round((x||0)*1000);
const w=C.createWorld('c0',23901);
w.perHalf=20;
assert.deepEqual([w.year,w.day,w.seed],[1,0,23901]);
const copy=structuredClone(w);
const clubs=Object.values(copy.teams).map(t=>{
 const p=F.wagePlan10(copy,t),b=F.budgetForecast(copy,t),a=V.report11(copy,t);
 return {id:t.id,club:t.name,country:t.country,division:t.division+1,quality:Q.quality(t),cash:t.cash,wages:b.payroll,capacity:p.capacity,closing:b.closing,net:a.recurring,debt:t.debt20||0,credit:a.credit,watch:a.level,players:t.roster.map(x=>[x.name,x.id,x.contract,Q.overall(x),Q.wage(x)])};
});
const opening=hash(JSON.stringify(clubs));
assert.equal(opening,'2b1f66b630d82bebc57a6fd085eba4eb4c8c5298498025eb4b18a36f7f79fb81');
const rows=[];
function sample(step,state,withBank){
 const world=withBank?structuredClone(state):state;
 for(const id of ids){
  const t=world.teams[id];
  const cash=euro(t.cash),players=euro(t.playerDue11),coach=euro(t.salaryDue22);
  const gap=players+coach-cash;
  const bank=withBank&&gap>0?F.agree11(world,t):null;
  if(bank?.ok)assert.ok(euro(bank.amount)>=gap);
  if(bank?.ok===false)assert.ok(bank.reason);
  rows.push({id,name:t.name,day:state.day,step,cash,players,coach,paid:euro(t.flows?.playerPaid11),wages:euro(t.flows?.playerCost11),
   earned:euro(t.flows?.fixed11),licence:euro(t.flows?.licence9),sales:euro(t.flows?.liquidation),signings:euro(t.flows?.signings),
   gap:Math.max(0,gap),ok:bank?.ok,reason:bank?.reason,credit:euro(bank?.amount)});
 }
}
sample('opening',w,true);
const original=V.distress22;
V.distress22=function(state){
 assert.equal(w,state);
 sample('voor',w,true);
 const value=original.apply(this,arguments);
 sample('na',w,false);
 return value;
};
C.advance(w,{until:7,stop:false});
assert.equal(w.day,8);
assert.equal(rows.length,17*(1+2*8));
const decisions=(w.decisions11||[]).filter(x=>ids.includes(x.id));
assert.ok(decisions.every(x=>x.year===1&&x.day<=7));
console.log(JSON.stringify({build,opening,seed:w.seed,perHalf:w.perHalf,year:w.year,through:w.day-1,rows,decisions}));
