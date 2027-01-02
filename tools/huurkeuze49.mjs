// Herhaal de onderhandelingen op dezelfde ochtend. De beurs van de club,
// toestemming, andere biedingen en de werkelijke inschrijving blijven intact.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_deals:D,world_recruitment:R,world_loans:L,world_prices:P,
 world_market:M,core_players:Q,talent29:Y,world_finance:F}=await engine();
const site=process.env.SSL_SITE||'dist/site';
const data=read(process.argv[2]);
const sha=data=>createHash('sha256').update(data).digest('hex');
const source=JSON.parse(data).w;
assert.deepEqual([source.seed,source.year,source.day,source.club],[23901,1,26,'c239']);
const decisions=[];
function trial(key,club,id,withLoan=false){
 const w=structuredClone(source),t=w.teams[w.club],before=t.cash;
 if(withLoan){
  assert.ok(L.borrow(w,'c70','p1hf6oi6-2',1,false,{rights:3,goal:28,refund42:'none',cause42:'any',fee28:742}));
  assert.equal(t.cash,before-742);
 }
 const s=w.teams[club],x=s.roster.find(p=>p.id===id);
 const price=P.askingPrice(w,s,x,0,t);
 const q=D.negotiate20(w,t,x,D.proposal(w,t,x,s,3),{},price);
 const plan=F.commitment42(w,t,x,{...q,weekly:q.weekly,fee:price+q.fee,start:w.day});
 const placed=M.offer(w,s.id,x.id,price,3,0,q.role,q.weekly,{sign28:q.fee});
 const was=t.cash;
 if(placed){M.settleOffers(w);M.resolve28(w)}
 const signed=t.roster.includes(x);
 const log=w.bidLog?.find(e=>e.name===x.name&&e.day===w.day&&e.other===club&&!e.incoming);
 assert.equal(!!s.roster.find(y=>y.id===id),!signed);
 assert.equal(Math.round((was-t.cash)*1000),signed?1000*(price+q.fee):0);
 decisions.push({key,withLoan,id,name:x.name,origin:s.name,price,weekly:q.weekly,fee:q.fee,
  plan:plan.reason||'gedekt',placed,signed,archive:log?.reason17,
  news:w.news.filter(e=>e.msg.includes(x.name)).slice(0,2).map(e=>e.msg)});
}
for(const withLoan of [false,true]){
 trial('Weber','c72','pqpysla-8',withLoan);
 trial('Onuoha','c64','p2jj4qh-4',withLoan);
 const w=structuredClone(source),t=w.teams[w.club];
 if(withLoan)assert.ok(L.borrow(w,'c70','p1hf6oi6-2',1,false,{rights:3,goal:28,refund42:'none',cause42:'any',fee28:742}));
 const x=Y.list(w,t).find(p=>p.id==='plcu13d-4'),q=Y.ask(w,t,t,x);
 const result=Y.offer(w,t,t,x,q.weekly,q.years);
 decisions.push({key:'Carvalho',withLoan,id:x.id,name:x.name,age:x.age,level:Q.overall(x),price:0,years:q.years,weekly:q.weekly,fee:q.fee,reason:result,registered:t.roster.includes(x)});
}
assert.equal(decisions[0].signed,false);
assert.equal(decisions[1].signed,true);
for(const row of decisions.filter(row=>row.placed&&!row.signed)){
 assert.equal(row.archive,row.plan);
 assert.ok(row.news.some(msg=>msg.includes(row.plan)));
}
assert.equal(decisions[2].registered,true);
assert.equal(decisions[4].signed,false);
assert.equal(decisions[5].registered,false);
console.log(JSON.stringify({input:sha(data),build:sha(read(site+'/world/game-worker.js')),decisions},null,2));
