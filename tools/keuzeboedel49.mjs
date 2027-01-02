// Meet na de echte jaarzitting de inschrijving van de herstarters.
// Gebruik alleen een gelezen kopie van het afgesloten vierde seizoen.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [point,site,out]=process.argv.slice(2);
assert.ok(point&&site&&out,'SLUITPUNT SITE UIT');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const bytes=read(point);
let {w,build:old,roundBuild}=deserialize(unpack(bytes));
assert.deepEqual([old,roundBuild,w.seed,w.year,w.day,w.exact,w.perHalf],
 ['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',round,23901,4,172,true,20]);
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_recruitment:R,world_deals:D,world_market:M}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
assert.ok(C.newSeason(w));
const euro=n=>Math.round(1000*n);

const t=w.teams.c232;
const boards=Object.values(w.teams).map(({id,board20:b})=>({id,risk:b.risk,finance:b.finance}));
const stages=[],decisions=[],orders=[],signed=[];
function snap(){
 stages.push({d:w.day,cash:euro(t.cash),board:t.board20,near:F.shortTerm42(w,t),players:t.roster.map(p=>({id:p.id,name:p.name,age:p.age,years:p.contract,wage:euro(p.week17),bonus:p.terms20})),flows:t.flows&&{...t.flows},plan:F.wagePlan10(w,t)});
}
const proposal=R.strategy42,hold=M.hold28,sign=D.sign17;
function funds(w,t,p,offer){
 const {deal,fee,now=fee,start=w.day}=offer;
 const terms={...deal,fee:now+deal.fee,instalment:fee-now,start,summer42:offer.summer42};
 const near=F.shortTerm42(w,t),coverage=F.payCoverage42(w,t,near);
 const cost=F.commitment42(w,t,p,terms),timing=F.payPressure44(w,t,p,terms);
 const event=F.paymentCalendar43(w,t,p,terms,cost,17)[0];
 // Isolate only how this board weighs the additional early shortage.
 // Hold squad, ambition, quoted terms and other sporting judgments fixed.
 const initial=t.board20;
 const sensitivity=[];
 try{
  for(const {risk,finance} of boards){
   t.board20={...initial,risk,finance};
   const e=F.payPressure44(w,t,p,terms);
   assert.equal(e?.extra,timing?.extra);
   sensitivity.push(e?.penalty??0);
  }
 }finally{t.board20=initial}
 return {near,coverage,timing,sensitivity,permitted:cost.ok,reason:cost.reason,
   plan:cost.rows.map(x=>({year:x.year,annual:x.payroll,income:x.income,cash:x.cash})),event};
}
R.strategy42=function(w,b,p,need,sport,offer){
 const x=proposal.apply(this,arguments);
 if(b===t)decisions.push({id:p.id,name:p.name,cash:euro(t.cash),sport,fee:euro(offer.fee),deal:offer.deal,grade:x,
   check:funds(w,b,p,offer)});
 return x;
};
M.hold28=function(w,b,bid){
 if(b===t)orders.push({id:bid.p.id,name:bid.p.name,fee:euro(bid.fee),deal:bid.deal,fit:bid.fit});
 return hold.apply(this,arguments);
};
D.sign17=function(p,b,w,d){
 if(b===t)signed.push({id:p.id,name:p.name,cash:euro(t.cash),deal:d});
 return sign.apply(this,arguments);
};
snap();
C.advance(w,{until:0,stop:false});
snap();
for(const q of decisions)assert.deepEqual(q.grade.timing,q.check.timing);
assert.equal(orders.length,1);
assert.equal(orders[0].fit,decisions.find(x=>x.id===orders[0].id).grade.score);
assert.equal(signed.length,1);
assert.equal(signed[0].id,orders[0].id);
assert.equal(boards.length,272);
const next=hash(JSON.stringify(w));
assert.ok(S.validWorld(w));
console.log(next,stages.map(d=>[d.d,d.cash,d.players.length]),decisions.length,orders.length,signed.length);
save(out,JSON.stringify({seed:w.seed,build,round,start:hash(bytes),next,boards,stages,decisions,orders,signed}));
