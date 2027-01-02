/** X-23. Start uit een vertrouwde lokale controleloop, zonder ingestelde
 * banktegoeden, vacatures of transferuitkomsten. Standaard isoleren we de
 * loonkalender. --kalender speelt ook alle wedstrijden en marktbeslissingen.
 *
 * node tools/eigenaarsroute29.mjs .../sim-23901-20/before-4-17.v8.gz
 */
import {engine} from '../tests/bundle.mjs';
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_coach_talk:T,world_jobs:J,world_deals:D,world_market:M,hall32:H}=await engine();
const {w}=deserialize(gunzipSync(read(process.argv[2])));
const calendar=process.argv.includes('--kalender');
const coins=x=>Math.round(x*1000);
const team=key=>Object.values(w.teams).find(t=>t.name===key);
const a=team('Fiorentina'),t=team('Boavista');
const status=text=>console.log(JSON.stringify({calendar,year:w.year,day:w.day,text,balance:coins(w.private21.cash),
 pct:D.ownerValue21(w,t).held,club:t.name,treasury:coins(t.cash),trainer:w.unemployed20?null:w.teams[w.club]?.name}));
assert.equal(w.unemployed20?.year,1);
assert.equal(w.private21.cash,0);
assert.ok(J.openings15(w).some(q=>q.t===a));
status('Vrij');
const opinion={freedom:1,plan:'jeugd',policy:'kas bewaken',style:'aanvallen',target:'volgens plan',horizon:'direct resultaat'};
assert.ok(T.apply(w,a.id,opinion));
if(calendar)C.advance(w,{until:w.day+3,stop:false});
else{w.day+=4;H.sync(w);J.coachInterest(w)}
const r=T.current(w,a.id);
assert.equal(r?.state,'Uitnodiging');
assert.ok(T.bargain(w,r));
assert.equal(T.propose(w,r,{...r.terms,start:w.year,buy:0,sign:0}),'');
assert.equal(T.sign(w,r),'');
assert.equal(w.club,a.id);
const c=w.private21.contract;
status('Aangesteld voor € '+coins(c.pay));
const signed=w.day;
for(let i=1;i<=D.payDay11(w,52)-signed;i++){
 const before=w.day;
 if(calendar)C.advance(w,{until:before,stop:false});
 else{
  const term=D.nextSalary10(w,c);
  if(!term)break;
  const treasury=a.cash,cash=w.private21.cash;
  w.day=term.day;D.payroll21(w,term.week/52,a);
  assert.equal(coins(cash+term.amount),coins(w.private21.cash));
  assert.equal(coins(treasury-term.amount),coins(a.cash));
 }
 if(w.day<=before||w.finished||w.unemployed20||w.club!==a.id)break;
 for(const n of [1,50]){
  const v=D.ownerValue21(w,t);
  if(n===1&&v.held||n===50&&v.held!==1||v.max<n)continue;
  const {ask}=D.shareQuote22(w,t,n);
  const own=w.private21.cash,treasury=t.cash;
  if(own<ask)continue;
  const answer=D.tradeOwner21(w,t,n,ask);
  status(answer+' € '+coins(ask));
  assert.equal(t.cash,treasury);
  assert.equal(coins(w.private21.cash),coins(own-ask));
  assert.equal(D.ownerValue21(w,t).held,v.held+n);
  if(n===1)assert.equal(D.office42(w,t),null);
 }
 if(w.owner21?.active===t.id)break;
}
if(calendar&&w.owner21?.active!==t.id){
 // This is a measurement. A dismissal or a higher price may prevent control.
 status('Zeggenschap niet bereikt');
}else{
 assert.equal(w.owner21.active,t.id);
 assert.equal(w.club,a.id);
 assert.ok(D.linked21(w,a.id,t.id));
 const d=D.office42(w,t);
 assert.ok(d&&D.validOffice49(d));
 assert.equal(d.club,t.id);assert.equal(d.employer22,a.id);
 assert.notEqual(w.offers,d.offers);
 const records=structuredClone([a.cash,w.watchlist,w.offers,w.private21.cash,w.private21.contract]);
 assert.notEqual(w.watchlist,d.watchlist);
 const options=w.free.map(p=>({p,q:D.negotiate20(d,t,p,D.proposal(d,t,p,null,2),{})}))
  .filter(x=>x.q?.willing&&x.q.fee<=t.cash).sort((a,b)=>Number(!!b.q.fee)-Number(!!a.q.fee)||a.q.weekly-b.q.weekly);
 let bid=false;
 for(const {p,q} of options){
  const cash=t.cash;
  if(!M.offer(d,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee}))continue;
  const until=d.offers[0].due;
  assert.ok(!w.offers.some(x=>x.id===p.id));
  assert.equal(D.world42(d),w);
  if(until===w.day)D.ownerDay22(w);
  for(;w.day<until;){
   ++w.day;
   M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
  }
  assert.ok(t.roster.includes(p)&&!w.free.includes(p));
  assert.equal(coins(t.cash),coins(cash-q.fee));
  assert.deepEqual([a.cash,w.watchlist,w.offers,w.private21.cash,w.private21.contract],records);
  status(p.name+' · tekengeld € '+coins(q.fee)+' · weekloon € '+coins(q.weekly));
  bid=true;break;
 }
 assert.ok(bid);
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
}
