// Fixed final order exercises the real closing books without needing a
// full career run. Never write these trials into an existing user slot.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_competitions:K,world_loans:L,world_deals:D,core_players:Q,
 world_coach_talk:T,world_board:B,world_jobs:J}=await engine();

function close(w){
 const t=w.teams.c0,year=w.year;
 assert.equal(t.boss20.id,'me');
 assert.equal(w.private21.contract.club,t.id);
 w.day=18;F.saleDay9(w);
 const f=w.fixtures.filter(f=>f.type==='league'&&f.h===t.id).sort((a,b)=>a.day-b.day)[0];
 w.day=f.day;
 assert.ok(C.simulateFixture(w,f,true));
 assert.ok(f.sales9?.hospitality>0);
 assert.equal(t.flows.catering37,f.sales9.hospitality);
 w.day=172;w.finished=true;
 w.fixtures=w.fixtures.filter(x=>x.sc);
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 const trust=B.boardReport(w).trust;
 assert.equal(J.dismissal(w),null);
 assert.ok(C.newSeason(w));
 assert.equal(t.ledger.year,year);
 assert.equal(t.ledger.catering37,f.sales9.hospitality);
 assert.deepEqual(t.ledger,w.history[0].finance);
 console.log('Boekjaar',year,t.ledger.opening,t.ledger.closing,t.ledger.catering37,'uitslag',f.sc.join('–'),'vertrouwen',trust,
  w.unemployed20?w.jobHistory.at(-1).reason:'in dienst');
 return f;
}

const w=C.createWorld('c0',23901),t=w.teams.c0;
close(w);
assert.ok(!w.unemployed20);
assert.equal(w.private21.contract.until,w.year);
assert.ok(w.private21.contract.extend);

// Keep the unaltered case. Without an agreed extension the option
// is not exercised after the second home game in this short trial.
const former=structuredClone(w),match=close(former);
assert.ok(former.unemployed20&&!former.private21.contract);
assert.notEqual(former.teams[t.id].boss20.id,'me');
assert.ok(!D.controls42(former,t.id));
const exit=former.jobHistory.at(-1);
assert.deepEqual([exit.year,exit.from,exit.to,exit.reason],[2,t.id,null,'Einde contract']);
writeFileSync(process.argv[2]+'/einde.json.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w:former})));

// Negotiate at the opening of the last contract year, before the
// match result exists. No rating, contract date or score is assigned.
const initial=structuredClone(w.private21.contract);
const talk=T.invite(w,t);
assert.equal(talk.state,'Uitnodiging');
assert.ok(T.bargain(w,talk));
assert.equal(T.propose(w,talk,{...talk.terms}),'');
assert.equal(T.sign(w,talk),'');
assert.deepEqual(w.private21.contract,initial);
const next=structuredClone(w.private21.next);
assert.equal(next.club,t.id);assert.equal(next.start,w.year+1);
assert.deepEqual(next.signed34,[w.year,0]);
const same=close(w);
assert.deepEqual(same.sc,match.sc);
assert.equal(same.sales9.hospitality,match.sales9.hospitality);
assert.deepEqual(w.history.map(h=>h.finance),former.history.map(h=>h.finance));
assert.ok(!w.unemployed20);
assert.equal(w.club,t.id);assert.equal(t.boss20.id,'me');
assert.ok(D.controls42(w,t.id));
assert.equal(w.private21.contract.club,t.id);
assert.equal(w.private21.contract.start,w.year);
assert.equal(w.private21.contract.until,next.until);
assert.equal(w.private21.contract.pay,next.pay);
assert.equal(w.private21.next,undefined);
assert.ok(w.history.find(y=>y.year===1&&y.finance?.year===1));
console.log('Verlenging',next.club,next.start,next.until,next.pay,next.sign);
// One early loan termination and a separate instalment agreement.
const other=w.teams.c1,p=other.roster.at(-1),fee=8;
p.contract=3;
p.loan={owner:t.id,year:w.year,start:0,option:null,fee,share:1,pact27:{goal:90,rights:3,refund42:'half',penalty42:2,start:Q.overall(p),home:0}};
t.cash+=fee;other.cash-=fee;
D.recordDeal(w,p,t.id,other.id,fee,'Huur');
assert.ok(L.end27(w,other,p,1));
const bill={year:w.year+1,day:1,from:'c1',to:'c0',name:p.name};
w.globe20.bills.push({...bill,amount:127},{...bill,amount:11,conditional:true,base:2});
writeFileSync(process.argv[2]+'/clubboek.json',JSON.stringify({format:'ssl-backup-1',w}));
