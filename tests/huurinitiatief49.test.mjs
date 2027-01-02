import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Count conversations before the player's reply, including refusals.
// The tests supply today's contact list, never a loan offer or a score.
const calls=[];
globalThis.huurinitiatief49=(buyer,p)=>{if(buyer.id==='c0')calls.push(p.id)};
const {world_career:C,world_deals:D,world_loans:L,world_market:M,world_recruitment:R,world_prices:P}=
 await engine('world/game-worker.js',undefined,code=>{
  const marker="const answer=proposal(w,buyer,p,t,2,undefined,'loan');";
  assert.equal(code.split(marker).length,2);
  return code.replace(marker,'globalThis.huurinitiatief49(buyer,p);'+marker);
 });
const start=C.createWorld(null,23901);
const oliveira='p1hc5jsr-8',cooper='peaxsjl-6';
function scenario(){
 const w=structuredClone(start),{c0:b,c239:s,c35:city}=w.teams;
 const p=s.roster.find(x=>x.id===oliveira),u=city.roster.find(x=>x.id===cooper);
 assert.ok(R.known42(w,b,p,s)&&L.canLend29(w,s,p)&&!L.pendingLoan44(w,s,p));
 return {w,b,s,p,city,u};
}
function contacts(ids=[oliveira]){
 return {seen:new Set(ids),choices:[],pledged:new Set(),held:0,heldPay:0};
}
function check({w,b},search,options){
 const depth=R.bidDepth44(w,b,R.view14(w,b)),need=R.recruitmentNeed(b,depth);
 calls.length=0;
 const bids=search.shortlist(b,depth,need,options);
 assert.equal(new Set(calls).size,calls.length);
 assert.ok(calls.every(id=>options.seen.has(id)&&!options.pledged.has(id)));
 return {bids,calls:[...calls]};
}
function finish({w,b},options,discussed=[oliveira]){
 calls.length=0;
 D.rent20(w,new Map([[b,{...options,discussed:new Set(discussed)}]]));
}
test('PSV mag de bekende Oliveira na contact huren zonder advertentie, voor beide tafels op dezelfde voorwaarden',()=>{
 const a=scenario(),{w,b,s,p}=a,search=D.loanSearch42(w);
 assert.equal(search.offers.some(x=>x.p===p),false);
 const original=search.offers.map(x=>x.p.id);
 const options=contacts(),result=check(a,search,options);
 assert.deepEqual(result.calls,[p.id]);
 assert.equal(result.bids.length,1);
 const [bid]=result.bids;
 assert.ok(bid.score>0&&bid.p===p&&bid.t===s);
 assert.deepEqual([bid.share,bid.fee,bid.pact.goal,bid.option??null],[.5,168,77,null]);
 assert.deepEqual(search.offers.map(x=>x.p.id),original);
 const v=structuredClone(w);
 v.club=b.id;v.unemployed20=false;
 const {rights,goal,refund42,cause42,penalty42}=bid.pact;
 assert.ok(L.borrow(v,s.id,p.id,bid.share,false,{rights,goal,refund42,cause42,penalty42}));
 finish(a,options);
 assert.deepEqual(calls,[p.id]);
 const other=v.teams[b.id].roster.find(x=>x.id===p.id);
 assert.ok(b.roster.includes(p)&&!s.roster.includes(p)&&other?.loan);
 assert.deepEqual(p.loan.pact27,other.loan.pact27);
 assert.deepEqual([p.loan.share,p.loan.fee,b.cash,s.cash],[other.loan.share,other.loan.fee,v.teams[b.id].cash,v.teams[s.id].cash]);
 assert.equal(w.globe20.transfers.filter(x=>x[2]===p.id&&x[7]==='Huur').length,1);
});
test('Een bekende naam zonder contact en een onbekende naam buiten de huurlijst krijgen geen gesprek',()=>{
 const a=scenario(),{w,b,p,city,u}=a,search=D.loanSearch42(w);
 assert.ok(!R.known42(w,b,u,city)&&L.canLend29(w,city,u));
 assert.ok(!search.offers.some(x=>x.p===u));
 const options=contacts([u.id]);
 assert.deepEqual(check(a,search,options),{bids:[],calls:[]});
 const depth=R.view14(w,b),need=R.recruitmentNeed(b,depth);
 const fit=R.recruitScore(b,R.report9(w,b,u),0,need);
 assert.ok(fit>0);
 P.follow28(w,b,u,depth.plan,fit,need.attr);
 assert.ok(R.known42(w,b,u,city));
 assert.deepEqual(check(a,search,contacts([])),{bids:[],calls:[]});
 const result=check(a,search,options);
 assert.deepEqual(result.calls,[u.id]);
 assert.equal(result.bids[0]?.p,u);
 const held=contacts([p.id,u.id]);held.pledged=new Set(held.seen);
 assert.deepEqual(check(a,search,held),{bids:[],calls:[]});
 // A shortlist that was never discussed cannot become an order.
 finish(a,options,[]);
 assert.ok(!u.loan&&!p.loan&&!calls.length);
});
test('Dezelfde drie gesprekken met of zonder extra naam. Een weigering geeft geen vierde gesprek',()=>{
 const a=scenario(),{w,b,p}=a,search=D.loanSearch42(w);
 const listed=['p118ro17-5','puuuzrx-7','p10wc7pr-7'];
 assert.ok(listed.every(id=>search.offers.some(x=>x.p.id===id)));
 const reach=2+Math.floor(D.staff20(b).market/34);
 const normal=check(a,search,contacts(listed));
 assert.equal(normal.calls.length,reach);
 const mixed=[...listed,p.id];
 const plus=check(a,search,contacts(mixed));
 assert.equal(plus.calls.length,reach);
 assert.ok(plus.calls.includes(p.id)&&!plus.calls.includes(listed.at(-1)));
 assert.deepEqual(check(a,search,contacts(mixed.reverse())).calls,plus.calls);
 // One high-ranked candidate declines. No second list of direct calls.
 const leaders=['pew88kg-8','p1q2nzuy-5','p1h7t2rs-5'];
 const strong=check(a,search,contacts([...leaders,p.id]));
 assert.deepEqual(strong.calls,leaders);
 assert.ok(strong.bids.length<reach&&!strong.bids.some(x=>x.p===p));
});
test('Een lopend bod van Arsenal blokkeert huur van dezelfde speler voor en na de eerste beoordeling',()=>{
 const a=scenario(),{w,b,s,p}=a,search=D.loanSearch42(w),options=contacts();
 assert.equal(check(a,search,options).bids[0]?.p,p);
 const rival=w.teams.c34;
 const deal=D.negotiate20(w,rival,p,D.proposal(w,rival,p,s,3),{});
 const fee=P.acceptance28(w,s,p,rival,{}).ask;
 assert.ok(deal.willing&&M.hold28(w,rival,{seller:s,p,fee,deal},true));
 const [sale]=w.tenders28;
 assert.ok(M.tender28(w,sale)&&L.pendingLoan44(w,s,p));
 const cash=[s.cash,b.cash,rival.cash];
 assert.deepEqual(check(a,search,options),{bids:[],calls:[]});
 finish(a,options);
 assert.deepEqual(calls,[]);
 assert.ok(s.roster.includes(p)&&!p.loan&&M.tender28(w,sale));
 assert.deepEqual([s.cash,b.cash,rival.cash],cash);
});
test('Na een trainers- of eigenaarswissel vervalt de oude beoordeling. Een nieuw contact geeft één onbeantwoord voorstel',()=>{
 for(const owner of [false,true]){
  const a=scenario(),{w,b,s,p}=a,options=contacts(),search=D.loanSearch42(w);
  const cash=[s.cash,b.cash];
  assert.equal(check(a,search,options).bids[0]?.p.id,p.id);
  if(owner)w.owner21={active:s.id,portfolio:{[s.id]:{pct:51}}};
  else{w.club=s.id;w.unemployed20=false}
  assert.ok(D.controls42(w,s)&&!D.controls42(w,b));
  assert.deepEqual(check(a,search,options),{bids:[],calls:[]});
  assert.equal(check(a,D.loanSearch42(w),options).bids[0]?.p.id,p.id);
  finish(a,options);
  assert.deepEqual(calls,[p.id]);
  const requests=L.requests49(w,true);
  assert.equal(requests.length,1);
  const [x]=requests;
  assert.deepEqual([x.owner,x.buyer,x.id],[s.id,b.id,p.id]);
  assert.equal(L.requests49(w).length,Number(!owner));
  finish(a,options);
  assert.deepEqual(calls,[]);
  assert.equal(L.requests49(w,true).length,1);
  assert.equal(w.news.filter(n=>n.rentRequest49?.[1]===p.id&&n.office32===s.id).length,1);
  assert.ok(s.roster.includes(p)&&!p.loan);
  assert.deepEqual([s.cash,b.cash],cash);
 }
});
test('Aan de afhandelingstafel volgt een nieuwe toets op verbod, uitval en betalingsruimte',()=>{
 for(const block of ['verbod','uitval','achterstand','ander gesprek']){
  const a=scenario(),{w,b,s,p}=a,options=contacts();
  assert.equal(check(a,D.loanSearch42(w),options).bids[0]?.p,p);
  if(block==='verbod')b.watch11={level:6,ban:true};
  if(block==='uitval')p.injuredUntil=w.day+3;
  if(block==='achterstand'){b.cash=0;b.playerDue11=900}
  const cash=[s.cash,b.cash];
  finish(a,options,block==='ander gesprek'?[]:[p.id]);
  assert.ok(s.roster.includes(p)&&!b.roster.includes(p)&&!p.loan,block);
  assert.deepEqual([s.cash,b.cash],cash,block);
 }
});
