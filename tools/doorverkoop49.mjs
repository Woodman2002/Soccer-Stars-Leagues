// Reconstruct the first-season free signing with the shortest time to sale.
// Run with SSL_SITE set to the build that generated the supplied checkpoints.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync,createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {createGunzip,gunzipSync} from 'node:zlib';
import {createInterface} from 'node:readline';
const {world_career:C,world_facilities:G,world_finance:F,world_deals:D}=await engine();
const folder=process.argv[2],id='p1a81q3f-0';
const hash=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
function checkpoint(d){
 const {w,build}=deserialize(gunzipSync(readFileSync(folder+'/before-1-'+d+'.v8.gz')));
 assert.equal(build,hash);assert.equal(w.day,d);assert.equal(w.seed,23901);
 return w;
}
const file=createReadStream(folder+'/season-1-events.jsonl.gz').pipe(createGunzip()),events=[];
for await(const line of createInterface({input:file})){
 if(!line.includes(id)&&!line.includes('"club":"c92"'))continue;
 const row=JSON.parse(line);
 if(row.day<=21&&(row.club==='c92'||row.player===id))events.push(row);
}
const follow=events.filter(e=>e.event==='follow'&&e.club==='c92');
const trace=events.filter(e=>e.player===id);
const deals=trace.filter(e=>e.event==='signed');
const [free,sale]=deals;
assert.equal(deals.length,2);
assert.deepEqual(deals.map(e=>[e.day,e.club,e.prior]),[[2,'c90','c61'],[21,'c92','c90']]);
const bid=trace.find(e=>e.event==='transfer-proposal');
assert.equal(bid.fee,free.buyout45);assert.equal(bid.guaranteed,bid.fee);
assert.equal(bid.sellOn,0);assert.equal(bid.split,false);
const prior=checkpoint(2),w=checkpoint(21),after=checkpoint(22);
const byId=p=>p.id===id;
assert.ok(prior.free.some(byId));
const old=w.teams.c90.roster.find(byId),next=after.teams.c92.roster.find(byId);
assert.equal(old.terms20.buyout,bid.fee);
assert.equal(old.week17,free.weekly);assert.equal(next.week17,sale.weekly);
assert.ok(!old.sellOn&&!next.sellOn);
const portion=d=>D.portion11(w,d)*52;
const euro=x=>Math.round(x*1000);
const accrued=(portion(sale.day)-portion(free.day))*free.weekly;
const owed=(52-portion(sale.day))*sale.weekly;
const normal=structuredClone(w);
C.advance(normal,{until:w.day,stop:false});
for(const k of ['c61','c90','c92']){
 const a=normal.teams[k],b=after.teams[k];
 assert.equal(euro(a.cash),euro(b.cash));
 assert.deepEqual(a.roster.map(p=>p.id),b.roster.map(p=>p.id));
 assert.deepEqual(a.flows,b.flows);
}
const movements=['c61','c90','c92'].map(k=>{
 const before=w.teams[k],end=normal.teams[k];
 return {club:before.name,day21:euro(before.cash),day22:euro(end.cash),change:euro(end.cash-before.cash)};
});
assert.deepEqual(movements.map(m=>m.change),[0,euro(bid.fee),-euro(bid.fee+sale.signing)]);
const quote=trace.filter(e=>e.club==='c92'&&e.event==='negotiation').map(e=>[e.day,euro(e.cash),e.rejection||'akkoord',e.report]);
const alternatives=[];
for(const kind of ['scouting','training','commerce']){
 const state=structuredClone(w),t=state.teams.c92;
 if(!G.buildFacility(state,t,kind))continue;
 const cost=euro(t.construction.cost);
 C.advance(state,{until:21,stop:false});
 const employer=Object.values(state.teams).find(t=>t.roster.some(byId));
 alternatives.push({kind,cost,employer:employer.name,changeSeller:euro(state.teams.c90.cash-w.teams.c90.cash),cashBuyer:euro(t.cash)});
}
assert.ok(alternatives.some(r=>r.employer===old.mood17?.club||r.employer===w.teams.c90.name));
console.log(JSON.stringify({hash,player:old.name,proposals:trace.find(r=>r.event==='free-resolution').offers,
 observedDay0:follow.filter(e=>!e.day).length,firstSeen:follow.find(e=>e.player===id)?.day,quote,
 movements,alternatives,earlier:old.terms20,later:next.terms20,
 euro:{firstSigning:euro(free.signing),earned:euro(accrued),secondSigning:euro(sale.signing),
 playerToSale:euro(free.signing+accrued+sale.signing),sellerNet:euro(bid.fee-free.signing-accrued),
 buyerThisYear:euro(bid.fee+sale.signing+owed),buyerTerm:euro(bid.fee+sale.signing+owed+(sale.years-1)*52*sale.weekly)}},null,2));
