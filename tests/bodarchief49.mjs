import {engine} from './bundle.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_incoming:I}=await engine();
const w=C.createWorld('c103',23901),t=w.teams.c103;
t.cash=500000;
const future=structuredClone(w);
const add=(id,bid,today14)=>{
 const s=Object.values(w.teams).find(t=>t.roster.some(p=>p.id===id)),p=s.roster.find(p=>p.id===id);
 const q=D.proposal(w,t,p,s,4,4);
 assert.ok(M.offer(w,s.id,id,bid,4,0,4,q.weekly,{today14}));
};
add('p1oopze3-2',20000,true);
add('povxux5-1',90000,true);
M.settleOffers(w);
add('pv6r8xa-8',620,false);
assert.equal(w.bidLog[0].state,'Afgewezen');
assert.equal(w.offers[0].state,'counter');
assert.equal(w.offers[1].state,'open');
const seller=t,buyer=w.teams.c0,p=t.roster.at(-1);
buyer.cash=300000;
const q=D.proposal(w,buyer,p,seller,3,6);
assert.ok(q.willing,q.reason);
I.submit28(w,buyer,{seller,p,fee:48000,deal:{...q,weekly:137.249}});
assert.equal(w.incoming.id,p.id);
writeFileSync(process.argv[2],JSON.stringify({format:'ssl-backup-1',w}));
console.log(p.name,w.offers.map(x=>[x.name,x.bid,x.ask,x.signing,x.due]),w.bidLog[0].reason17);

// A real delayed arrival, plus an old archived row containing another
// employer's pay. The importer may read it without showing it to the seller.
future.day=51;
const sold=Object.values(future.teams).find(t=>t.roster.some(x=>x.id==='p1oopze3-2'));
const player=sold.roster.find(x=>x.id==='p1oopze3-2');
const offer=D.proposal(future,future.teams.c103,player,sold,4,4);
assert.ok(M.offer(future,sold.id,player.id,90000,4,0,4,offer.weekly,{today14:true}));
M.settleOffers(future);
const join=M.agreement14(future,player);
assert.ok(join&&join.start===164);
future.bidLog.push({club:future.club,year:1,day:19,name:'Oud voorstel',amount:2185,role17:7,week17:137.249,incoming:true,other:'c0',state:'Afgewezen'});
writeFileSync(process.argv[2]+'.later.json',JSON.stringify({format:'ssl-backup-1',w:future}));
console.log(player.name,join.start,join.fee,join.signing);
