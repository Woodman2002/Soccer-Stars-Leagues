// Bekijk de werkelijke keuze. De waarnemer geeft dezelfde objecten terug,
// telt de betaalvormen samen en voegt geen spelers aan de zoeklijst toe.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const site=process.env.SSL_SITE||'dist/site';
const seed=Number(process.argv[2]||23901);
const build=createHash('sha256').update(readFileSync(site+'/world/game-worker.js')).digest('hex');
const rows=[];
const {world_career:C,core_players:Q}=await engine('world/game-worker.js',undefined,src=>{
 const start='const choice=payment42(w,buyer,seller,p,{first:fee,ask,limit,split,';
 assert.equal(src.split(start).length,2);
 return src.replace(start,start.replace('=payment42(', '=globalThis.observeTalent49(payment42,report,'));
});
const w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
const clubs=Object.values(w.teams);
const top=new Set(clubs.filter(t=>t.division===0).map(t=>t.id));
assert.equal(top.size,64);
globalThis.observeTalent49=function(pay,report,world,t,s,p,terms,assess,...other){
 if(!top.has(t.id)||!s||p.age>21||!(report.potential>=80))return pay(world,t,s,p,terms,assess,...other);
 assert.equal(world,w);
 const steps=[];
 const check=(cost,reason)=>{
  const accepted=assess(cost,reason);
  steps.push({bedrag:1000*cost.fee,termijn:!!cost.plan,reden:accepted?'bespreekbaar':reason.rejection||'afweging',uitleg:reason.reason});
  return accepted;
 };
 const chosen=pay(world,t,s,p,terms,check,...other);
 rows.push({dag:w.day,club:t.name,koper:t.id,speler:p.name,id:p.id,leeftijd:p.age,van:s.name,verkoper:s.id,
  bekend:Q.overall(report),verwachting:report.potential,zekerheid:report.confidence,kas:Math.round(t.cash*1000),
  opening:1000*terms.first,grens:1000*terms.limit,stappen:steps,
  uitkomst:chosen?'bespreekbaar':steps.at(-1)?.reden||'geen overeenstemming over prijs',
  week:chosen&&Math.round(chosen.deal.weekly*1000),rol:chosen?.deal.role});
 return chosen;
};
for(const until of [0,6,16,17,26])C.advance(w,{until,stop:false});
const transfers=w.globe20.transfers.filter(m=>m[0]===w.year);
assert.equal(w.day,27);
const list=transfers.filter(m=>m[7]!=='Huur'&&top.has(m[5])&&w.teams[m[4]]);
for(const r of rows){
 const signed=list.find(m=>m[2]===r.id&&m[4]===r.verkoper&&m[5]===r.koper&&m[1]>=r.dag);
 if(signed)r.overgang={dag:signed[1],bedrag:1000*signed[6],soort:signed[7]};
}
const active=clubs.flatMap(t=>t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan)).length;
const proof={moves:transfers.length,loans:transfers.filter(m=>m[7]==='Huur').length,rented:active};
if(process.argv[3]){
 const comparison=JSON.parse(readFileSync(process.argv[3],'utf8').trim().split('\n').at(-1));
 assert.equal(comparison.seed,seed);assert.equal(comparison.day,27);assert.equal(comparison.tips,true);
 for(const [k,v] of Object.entries(proof))assert.equal(comparison[k],v);
}
console.log(JSON.stringify({seed,build,proof,rows}));
