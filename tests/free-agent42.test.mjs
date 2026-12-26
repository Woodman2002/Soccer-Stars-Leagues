import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
const {core_random:X,world_career:C,world_deals:D,world_market:M,world_prices:P,world_recruitment:R}=await engine();
const sample=freeWorld(C,23901);
function setup(){
 const w=structuredClone(sample);w.day=51;
 const me=w.teams.c0,t=w.teams.c1,p=w.free.find(x=>x.id==='ppjdhza-4');
 const terms=D.proposal(w,me,p,null,3);
 P.follow28(w,t,p,R.plans14(w,t),2);
 const submit=()=>assert.ok(M.offer(w,'free',p.id,0,3,0,terms.role,D.euros17(terms.weekly*1.1)));
 return {w,p,me,t,submit};
}
test('An active lead gets a new look at a funded offer even on a day without a planned search',()=>{
 const {w,p,me,t,submit}=setup();
 // Isolate the callback. Five simultaneous expiries now activate a separate search.
 for(const x of t.roster)x.contract=3;
 assert.equal(R.watchCover42(w,t),false);
 assert.equal(R.attention14(w,t,'markt'),false);
 assert.equal(R.responses42(w).size,0);
 submit();
 assert.ok(M.standing14(w,me,w.offers[0],p));
 assert.deepEqual(R.responses42(w).get(t.id),[p]);
 let calls=0;
 const old=P.follow28;
 try{
  P.follow28=(world,buyer,player,...args)=>{
   if(player.id===p.id&&buyer===t)calls++;
   return old(world,buyer,player,...args);
  };
  R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 }finally{P.follow28=old}
 assert.equal(calls,1);
});
test('Expired interest, an unfunded bid or an unacceptable salary cannot summon competitors',()=>{
 for(const why of ['expired','money','salary']){
  const {w,p,me,t,submit}=setup();submit();
  if(why==='expired')w.follow28[p.id][t.id]=w.day-1;
  if(why==='money')me.cash=-1;
  if(why==='salary')w.offers[0].week17=.001;
  assert.equal(R.responses42(w).size,0);
 }
});
test('An agent can tell a manager on the watch list about a pending offer without disclosing the rival package',()=>{
 const w=freeWorld(C,123);w.day=25;
 const t=w.teams.c1,p=w.free.find(x=>x.id==='p1dyb8f2-1');
 w.watchlist=[{id:p.id}];
 for(const a of Object.values(w.teams).slice(2,4))P.follow28(w,a,p,R.plans14(w,a),2);
 const deal=D.aiDeal(w,t,p,null,0);
 assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal}));
 assert.ok(M.live28(w,p));assert.ok(w.alert16);
 assert.match(w.news[0].msg,/Gabriele Russo.*volglijst/);
 assert.ok(!w.news[0].msg.includes(t.name)&&!w.news[0].msg.includes(String(deal.weekly)));
 assert.ok(!R.responses42(w).has(t.id));
 assert.ok(R.responses42(w).has('c2'));
});
test('A school can provide a public lead, without exporting a graduate’s hidden skills',()=>{
 const {w,p,t}=setup();
 p.school29=[t.id,1,77];delete p.prior20;
 const level=R.signal42(w,p,null);
 p.power=1;p.mass=1;p.aim=1;p.stamina=1;p.school29[2]=1;
 assert.equal(R.signal42(w,p,null),level);
 t.rep20.sport-=10;assert.ok(R.signal42(w,p,null)<level);
});
test('The same funded contract counts equally as an outside option for both management modes',()=>{
 const base=freeWorld(C,123),rows=[];
 base.teams.c0.cash=25000; // Tot de expliciete kasdaling is de hele looptijd gedekt.
 for(const control of ['manager','ai']){
  const w=structuredClone(base);w.day=25;
  const t=w.teams.c0,rival=w.teams.c1,p=w.free.find(x=>x.id==='p1dyb8f2-1');
  const terms=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{});
  const weekly=D.euros17(terms.weekly*1.1);
  if(control==='manager')assert.ok(M.offer(w,'free',p.id,0,3,0,terms.role,weekly,{sign28:terms.fee}));
  else {w.unemployed20={year:1};assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal:{...terms,weekly}}))}
  const info=D.agent28(w,rival,p),ask=D.proposal(w,rival,p,null,3);
  assert.equal(info.offers,1);assert.equal(info.alternative,weekly);
  rows.push([ask.weekly,ask.minimum,ask.fee]);t.cash=-1;
  assert.equal(D.agent28(w,rival,p).offers,0);
 }
 assert.deepEqual(rows[0],rows[1]);
});
test('Volglijst van de eigenaar werkt ook met een trainer of een andere werkgever. Bedragen blijven privé',()=>{
 for(const unemployed of [false,true]){
  const w=freeWorld(C,123);w.day=25;
  const t=w.teams.c1,p=w.free.find(x=>x.id==='p1dyb8f2-1'),owner=w.teams.c95;
  owner.owner20='Consortium';
  const ask=D.shareQuote22(w,owner,51).ask;
  D.payPrivate21(w,ask+100,'Loopbaan','c0');
  D.tradeOwner21(w,owner,51,ask);
  if(unemployed)w.unemployed20={year:w.year};
  const desk=D.office42(w,owner);
  desk.watchlist=[{id:p.id}];
  for(const a of Object.values(w.teams).slice(2,4))P.follow28(w,a,p,R.plans14(w,a),2);
  const deal=D.aiDeal(w,t,p,null,0);
  assert.ok(M.hold28(w,t,{seller:null,p,fee:0,deal}));
  assert.ok(!w.watchlist?.length);assert.ok(w.alert16);
  assert.match(w.news[0].msg,/Gabriele Russo.*volglijst.*Eigendom/);
  assert.ok(!w.news[0].msg.includes(t.name)&&!w.news[0].msg.includes(String(deal.weekly)));
  assert.equal(M.decision42(desk,'free',p.id),M.decision42(w,'free',p.id));
 }
});
