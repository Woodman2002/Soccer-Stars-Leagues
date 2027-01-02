// The first three real market days. Capture quotes, submitted offers
// and actual changes of employer separately, in a fresh game.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {resolve} from 'node:path';
import {engine} from '../tests/bundle.mjs';

const worker=resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js');
const digest=x=>createHash('sha256').update(x).digest('hex');
const build=digest(file(worker));
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_licence:V,core_players:Q}=await engine();
const value=n=>{assert.ok(Number.isFinite(n));return Math.round(n*1000)};
const w=C.createWorld(null,23901);
const origin=structuredClone(w);
// Independent sum of saleable registrations at the annual horizon.
// Short contracts and borrowed players can still play this year.
const count={clubs:0,players:0,assigned:0,expires:0,rights:0,guide:0,security:0};
const audit=structuredClone(w);
for(const t of Object.values(audit.teams)){
 const saved=t.cash;
 let rights=0,total=0;
 count.clubs++;
 for(const p of t.roster){
  count.players++;
  if(t.insolvent22||p.loan||p.coverSlot!=null||M.agreement14(audit,p)){
   count.assigned++;
   continue;
  }
  if(p.contract<=1){count.expires++;continue}
  const published=P.publicAsk42(audit,t,p);
  const ceiling=published??(p.available20===audit.year?P.askingPrice(audit,t,p):Infinity);
  const guide=Q.value(p),amount=Math.min(guide,P.clause28(p),ceiling);
  const share=audit.teams[p.sellOn?.club]?D.resaleShare(p,t.id,amount):0;
  count.guide+=value(guide);
  total+=value(amount-share);
  rights++;
 }
 const r=V.report11(audit,t).recovery43;
 assert.deepEqual([rights,total],[r.contracts,value(r.players)],t.name);
 assert.equal(t.cash,saved);
 count.security+=total;
 count.rights+=rights;
}
assert.equal(count.players,count.rights+count.expires+count.assigned);
const quotes=new Map(),submitted=[],sales=[],balances=new Map();
const key=(t,s,p)=>t.id+'/'+s.id+'/'+p.id;
const opening=P.openingFee42,hold=M.hold28,paid=P.moved28;
P.openingFee42=function(...args){
 const [,t,p,s,report,,ask]=args;
 const x=opening.apply(this,args);
 if(w.teams[t.id]&&w.teams[s.id]){
  const list=quotes.get(key(t,s,p))||[];
  list.push({day:w.day,estimate:value(Q.value(report)),asset:value(Q.value(p)),ask:value(ask),start:value(x.fee)});
  quotes.set(key(t,s,p),list);
 }
 return x;
};
M.hold28=function(...args){
 const [,t,{p,seller:s,fee,deal}]=args;
 const before=s&&[s.cash,t.cash];
 const held=hold.apply(this,args);
 if(s&&w.teams[s.id]&&w.teams[t.id])submitted.push({
  id:p.id,name:p.name,from:s.id,to:t.id,key:key(t,s,p),day:w.day,seller:s.name,buyer:t.name,
  quote:quotes.get(key(t,s,p))?.at(-1),bid:value(fee),held,
  split:!!deal.options20?.split,sign:value(deal.fee)
 });
 if(s&&w.teams[s.id]&&w.teams[t.id])balances.set(submitted.at(-1),before);
 return held;
};
P.moved28=function(...args){
 const [,p,s,t,fee,loan]=args;
 if(!loan&&s&&t&&w.teams[s.id]&&w.teams[t.id]){
  const registration=key(t,s,p);
  const x=submitted.findLast(b=>b.key===registration&&b.bid===value(fee)&&b.delivered==null);
  assert.ok(x,p.id);
  x.delivered=w.day;
  if(!x.held){
   const [beforeSeller,beforeBuyer]=balances.get(x);
   const part=x.split?Math.floor(fee/2):0;
   // moved28 is called after the terms and before any old profit share.
   assert.equal(value(s.cash-beforeSeller),value(fee-part),p.name);
   assert.equal(value(beforeBuyer-t.cash),value(fee-part)+x.sign,p.name);
  }
  const c=p.sellOn;
  const share=c?.holder===s.id&&w.teams[c.club]?Math.round(10*Math.max(0,fee-c.price)*c.percent):0;
  assert.equal(share,w.teams[c?.club]?value(D.resaleShare(p,s.id,fee)):0);
  sales.push({id:p.id,name:p.name,from:s.id,to:t.id,price:value(fee),share,day:w.day,bid:x});
 }
 return paid.apply(this,args);
};
const run=world=>C.advance(world,{until:2,stop:false});
try{run(w)}finally{P.openingFee42=opening;M.hold28=hold;P.moved28=paid}
assert.equal(w.day,3);
const signed=w.globe20.transfers.filter(x=>w.teams[x[4]]&&w.teams[x[5]]&&!['Huur','Verhuur'].includes(x[7])).reverse();
assert.deepEqual(sales.map(x=>[x.day,x.id,x.from,x.to,x.price]),signed.map(x=>[x[1],x[2],x[4],x[5],value(x[6])]));
for(const row of sales){
 const {id,from,to,price,share,name,bid}=row;
 const bills=w.globe20.bills.filter(b=>b.name===name&&b.from===from&&b.to===to&&b.year===w.year+1);
 const entry=w.deals.find(q=>q.id===id&&q.from===from&&q.to===to&&q.day===row.day);
 assert.equal(value(entry.fee),price);
 assert.equal(value(entry.share??0),share);
 assert.ok(bid?.quote&&bid.day===bid.quote.day&&bid.day<=row.day,id);
 const due=bills.filter(b=>!b.conditional).reduce((n,b)=>n+value(b.amount),0);
 assert.equal(due,bid.split?Math.floor(price/2000)*1000:0,id);
 row.net=price-share;
 row.now=row.net-due;
 row.later=due;
 row.ifPromoted=bills.filter(b=>b.conditional).reduce((n,b)=>n+value(b.amount),0);
}
assert.ok(sales.length>0);
const data={build,seed:w.seed,opening:count,through:w.day-1,checked:[...quotes.values()].reduce((n,a)=>n+a.length,0),
 distinct:quotes.size,submitted:submitted.length,delivered:sales.length,bids:submitted,sales};
const hash=digest(JSON.stringify(w));
if(process.argv.includes('--controle')){
 run(origin);
 assert.equal(digest(JSON.stringify(origin)),hash);
 data.repeated=hash;
}
console.log(JSON.stringify(data,null,2));
