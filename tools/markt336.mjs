// Herlees één openingsmarkt, inclusief biedingen vóór de ondertekening.
// Bewaar geen kopieën van de wereld. De tegenproeven werken op afzonderlijke standen.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_abroad:B,core_players:U}=await engine();
const closing=JSON.parse(file(new URL('../docs/meting-3.0/duur327/reactie/markt336/markt336.json',import.meta.url))),journal=closing;
const build=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
assert.equal(journal.source.build,closing.build);
if(process.argv[2]==='--herhaal')assert.notEqual(build,closing.build);
else assert.equal(closing.build,build);
const w=C.createWorld(null,closing.seed);
w.perHalf=20;w.exact=true;
assert.equal(w.seed,23901);
const moves=[...closing.market].reverse();
const free=new Map(),sales=[];
for(const tx of moves){
 if(['Huur','Verhuur'].includes(tx[7]))continue;
 const old=free.get(tx[2]);
 if(tx[4]==='free')free.set(tx[2],tx);
 else{
  free.delete(tx[2]);
  if(old&&old[5]===tx[4]&&old[0]===tx[0])sales.push([old,tx]);
 }
}
const fast=sales.filter(([a,b])=>b[1]-a[1]<=26);
assert.equal(fast.length,1);
const [first,last]=fast[0],id=first[2];
assert.ok(last[1]<=26);
const target=w.free.find(a=>a.id===id);
const start={name:target.name,id,previous:target.prior20,age:target.age,rating:U.overall(target)};
const events=[],checks=[];
const available=new Map(w.free.map(p=>[p.id,{name:p.name,events:[]}]));
let index=0;
function record(p,t,k,x={}){
 const row=available.get(p.id);
 if(row&&!row.signed){
  row.events.push({d:w.day,i:index++,k,c:t.id,...x});
  if(k==='s')row.signed=[w.day,t.id];
 }
}
function observe(module,key,fn){
 const impl=module[key];assert.equal(typeof impl,'function');
 module[key]=function(...args){return fn(args,()=>impl.apply(this,args))};
}
const log=(k,t,info)=>events.push({d:w.day,k,club:t.id,name:t.name,...info});
if(R.responses42)observe(R,'responses42',([,outside,competing],run)=>{
 const r=run();for(const [c,ids] of r)for(const id of ids){
 const k=typeof id==='string'?id:id.id;record({id:k},{id:c},'callback',{outside:!!outside,competing:!!competing?.get(c)?.has(id)});
 }
 return r;
});
observe(P,'follow28',([,t,p],run)=>{
 const r=run(),through=w.follow28?.[p.id]?.[t.id];
 if(through>=w.day){
  record(p,t,'f');
  if(p.id===id)log('follow',t,{through});
 }
 return r;
});
observe(P,'openingFee42',([,t,p,s,report,,ask,limit],run)=>{
 const r=run();
 if(p.id===id)log('price',t,{seller:s.id,ask,limit,fee:r.fee,q:U.overall(report),known:report.confidence});
 return r;
});
observe(D,'aiDeal',(args,run)=>{
 const [,t,p,s,fee,,,guaranteed=fee,report]=args;
 if(p.id===id)args[9]??={};
 const r=run();
 if(!s)record(p,t,'a',{ok:!!r});
 if(p.id===id)log('ai',t,{owner:s?.id,ok:!!r,reason:args[9]?.rejection,fee,guaranteed,report:report&&U.overall(report),
  confidence:report?.confidence,salary:r?.weekly,sign:r?.fee,years:r?.years,role:r?.role});
 return r;
});
function verify(t,b){
 const row={year:w.year,buyer:t.id,owner:b.seller?.id||'free',id,fee:b.fee,deal:b.deal,sellOn:b.sellOn,until:w.day};
 const v=structuredClone(w),p=M.registeredPlayer(v,row.owner,id),club=v.teams[t.id],seller=v.teams[row.owner];
 const choice=structuredClone(row),deal=choice.deal;
 const valid=M.tender28(v,choice);
 const review=D.negotiate20(v,club,p,D.proposal(v,club,p,seller,deal.years,deal.role,'standalone'),{...deal.options20,sign28:deal.fee});
 const low=M.tender28(v,{...choice,deal:{...deal,weekly:.001}});
 checks.push({day:w.day,club:t.id,original:!!valid,personal:review.willing,minimum:review.minimum,low:!!low});
}
observe(M,'hold28',([,t,b],run)=>{
 const p=b.p,d=b.deal;
 if(!b.seller)record(p,t,'b',{live:D.liveInterest42(w,t,p)});
 if(p.id===id){
  verify(t,b);
  log('offer',t,{seller:b.seller?.id,fee:b.fee,salary:d.weekly,sign:d.fee,years:d.years,role:d.role,willing:d.willing,
   min:d.minimum,buyout:d.options20?.buyout,split:d.options20?.split,sellOn:b.sellOn,previousClause:P.clause28(p),cash:t.cash});
 }
 const r=run();
 if(p.id===id)log('queue',t,{held:r,due:w.tenders28?.find(x=>x.id===p.id&&x.buyer===t.id)?.due});
 return r;
});
observe(B,'signFree42',([,t,p],run)=>{
 const r=run();if(r)record(p,t,'s');return r;
});
observe(D,'sign17',([p,t,,d],run)=>{
 const prior=structuredClone({terms:p.terms20,right:p.sellOn,previous:p.prior20,cash:t.cash});
 const r=run();
 record(p,t,'s');
 if(p.id===id)log('sign',t,{salary:d.weekly,sign:d.fee??d.signing,role:d.role,years:d.years,minimum:d.minimum,agreed:d.willing,prior,
   terms:structuredClone(p.terms20),weeks:D.portion11(w)*52,post:t.cash});
 return r;
});
C.advance(w,{until:26,stop:false});
assert.equal(w.day,27);
const expected=moves.filter(x=>x[1]<=26);
const observed=w.globe20.transfers.slice().reverse();
if(JSON.stringify(expected)!==JSON.stringify(observed)){
 console.error('Controleer kalender',expected.length,observed.length,expected.find((x,i)=>JSON.stringify(x)!==JSON.stringify(observed[i])));
 process.exitCode=1;
}
const summaries=[];
for(const tx of observed){
 const [,day,p,name,old,winner,,kind]=tx;
 if(kind!=='Transfervrij'||!available.has(p))continue;
 const row=available.get(p);
 const bids=row.events.filter(e=>e.k==='b');
 if(!bids.length||!row.signed){console.error('Geen gewone bieding',tx,row.signed);continue}
 assert.deepEqual(row.signed,[day,winner]);
 assert.ok(bids.some(e=>e.c===winner));
 const first=bids[0],others=new Set(bids.filter(e=>e.c!==winner).map(e=>e.c));
 const other=(e)=>e.c!==winner;
 const followers=new Set(row.events.filter(e=>e.k==='f'&&other(e)).map(e=>e.c));
 const early=new Set(row.events.filter(e=>e.k==='f'&&other(e)&&e.d<first.d).map(e=>e.c));
 const active=first.live.filter(c=>early.has(c));
 const positive=active.filter(c=>row.events.some(e=>e.k==='a'&&e.ok&&e.c===c&&e.d<first.d));
 const immediate=day===first.d&&!others.size;
 summaries.push({id:p,name,day,winner,bid:first.d,others:others.size,followers:followers.size,early:early.size,active,positive,immediate});
}
console.log(JSON.stringify({build,start,txCount:observed.length,yearly:sales.length,fast,checks,events,
  ...(build===closing.build?{issued:journal.issued.filter(e=>e.player===id)}:{}),summaries,names:Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.name])),responses:!!R.responses42,agents:Object.fromEntries([...available].filter(([id,o])=>o.signed).map(([id,o])=>[id,o.events.filter(e=>e.k==='b'||e.k==='callback'||e.k==='a'&&e.ok)]))}));
