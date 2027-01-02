// Onderhandel in het laatste contractjaar, onafhankelijk van de nieuwe contractduur.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
const {world_career:C,world_abroad:B,world_market:M,world_deals:D,world_recruitment:R,world_finance:F,core_random:X}=await engine();
const sample=C.createWorld('c0',23901);
const club=(w,id)=>w.teams[id]||B.employer42(w,id);
const registered=(t,id)=>t.roster.find(p=>p.id===id);
const search=(w,day)=>{
 w.day=day;
 B.buyers42(w);
 R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,day,'transfers'].join('/'))),true);
};
const allRoutes=['acht-acht','acht-extern','extern-acht','extern-extern'];
function opening(start){
 const first=structuredClone(start);
 search(first,85);
 assert.equal(first.preBids42?.length||0,0);
 const w=structuredClone(start);
 search(w,86);
 return w;
}
function checkedRoutes(w){
 const pairs=new Set(),routes=new Set();
 for(const x of w.preBids42){
  const s=club(w,x.from),t=club(w,x.to),p=registered(s,x.id);
  assert.ok(M.preOpen42(w,p));
  assert.ok(!M.agreement14(w,p));
  assert.ok(!registered(t,p.id));
  assert.equal(x.year,w.year);assert.equal(x.day,w.day);
  assert.ok(!D.controls42(w,t));
  assert.ok(x.weekly>0&&x.years>0&&x.sign>=0);
  const key=x.to+'/'+x.id;
  assert.ok(!pairs.has(key));pairs.add(key);
  for(const name of ['expiring42','crossBids42','tenders28','inbox28']){
   assert.ok(!w[name]?.some(o=>(o.to||o.buyer)===x.to&&o.id===x.id),name+' '+key);
  }
  routes.add((s.outside42?'extern':'acht')+'-'+(t.outside42?'extern':'acht'));
  // No second bid can be produced for the same pair while awaiting an answer.
  assert.equal(R.preCandidate42(w,t,s,p,null,null),undefined);
 }
 return [...routes].sort();
}
test('Beide AI-markten vinden spelers aan weerszijden van de grens na opening van de laatste zes maanden',()=>{
 // Keep the four submitted routes on the opening date for the original
 // player pool, and independently for a current career.
 assert.deepEqual(checkedRoutes(opening(voorLoonstap49('c0'))),allRoutes);
 assert.deepEqual(checkedRoutes(opening(C.createWorld('c0',123))),allRoutes);
});
test('Actuele 23901 · een beter aanbod na afloop kan een mogelijk voorcontract verdringen',()=>{
 // Observe both proposals without changing their order, scores or replies.
 const early=new Map(),late=new Map();
 function record(fn,out){
  return function(...args){
   const x=fn.apply(this,args);
   const [,buyer,seller,p]=args;
   if(args[0].day===86&&buyer.outside42&&seller?.outside42&&x?.fit>0)out.set(buyer.id+'/'+p.id,x.fit);
   return x;
  };
 }
 const candidate=R.preCandidate42,expiry=B.expiryCandidate42;
 let w;
 try{
  R.preCandidate42=record(candidate,early);
  B.expiryCandidate42=record(expiry,late);
  w=opening(sample);
 }finally{
  R.preCandidate42=candidate;
  B.expiryCandidate42=expiry;
 }
 const routes=new Set(checkedRoutes(w));
 for(const key of allRoutes.slice(0,3))assert.ok(routes.has(key),key);
 const alternatives=w.expiring42.filter(o=>early.has(o.to+'/'+o.id));
 assert.ok(alternatives.length);
 for(const o of alternatives){
  const key=o.to+'/'+o.id;
  assert.ok(late.get(key)>early.get(key),key);
  assert.ok(!w.preBids42.some(b=>b.to===o.to&&b.id===o.id));
 }
 // Search contacts rotate daily. Keep identical squads and resources for
 // every date. Only the external desks are needed for this additional route.
 for(let day=87;day<=92;day++){
  const other=structuredClone(sample);
  other.day=day;
  B.buyers42(other);
  for(const key of checkedRoutes(other))routes.add(key);
 }
 assert.deepEqual([...routes].sort(),allRoutes);
});
function portugal(){
 const w=structuredClone(sample);w.day=86;
 const s=club(w,'extPOR'),t=club(w,'extPOL'),p=registered(s,'p420rcr-1');
 const candidate=()=>R.preCandidate42(w,t,s,p,R.report9(w,t,p),B.marketPlan42(w,t).need);
 return {w,s,t,p,candidate};
}
// Exercise the accounting after a winning transfer. At the original
// opening price the competing extension at the current club can win.
function improvedOffer(candidate){
 const {bid}=candidate();
 return {...bid,weekly:F.round9(bid.weekly*1.15)};
}
test('Een externe werkgever kan wachten, afzien of de vrijblijvende route vervangen door één concreet aanbod',()=>{
 const {w,s,t,p,candidate}=portugal();
 const cash=t.cash;
 w.day=85;assert.equal(candidate(),undefined);
 w.day=86;
 const x=candidate();
 assert.ok(x?.fit>0);
 t.cash=0;
 assert.equal(candidate(),undefined);
 assert.ok(M.preBid42(w,t,s,p,x.bid).reason);
 t.cash=cash;
 assert.ok(B.submit42(w,t,s,p,{...x.bid,expiry:true,fee:0}).expiry);
 assert.equal(w.expiring42.length,1);
 assert.ok(M.preBid42(w,t,s,p,x.bid).deal);
 assert.equal(w.expiring42.length,0);
 assert.equal(candidate(),undefined);
 assert.equal(B.expiryCandidate42(w,t,s,p),undefined);
 assert.ok(B.submit42(w,t,s,p,{...x.bid,expiry:true,fee:0}).reason);
 assert.equal(w.expiring42.length,0);
 assert.equal(t.cash,cash);
 assert.equal(M.summers42(w,t).incoming.length,0);
});
test('Een externe verbintenis kost nu tekengeld, reserveert het nieuwe loon en sluit heronderhandeling bij afloop uit',()=>{
 const {w,s,t,p,candidate}=portugal();
 const bid=improvedOffer(candidate),before=B.preRoom42(w,t),cash=t.cash,wage=p.week17;
 const r=M.preBid42(w,t,s,p,bid);assert.ok(r.deal,r.reason);
 w.day=r.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,p)?.to,t.id);
 assert.equal(F.round9(cash-t.cash),bid.sign);
 assert.equal(F.round9(before.annual-B.preRoom42(w,t).annual),F.round9(bid.sign+52*bid.weekly));
 assert.equal(p.week17,wage);assert.ok(s.roster.includes(p));
 assert.equal(R.minutes42(w,s,p,undefined,'next').share,0);
 assert.equal(R.squad42(w,t).players.some(a=>a.id===p.id),false);
 const arrival=R.squad42(w,t,1).arrivals.filter(a=>a.id===p.id);
 assert.equal(arrival.length,1);assert.equal(arrival[0].week17,bid.weekly);
 assert.equal(R.squad42(w,t,1+bid.years).players.some(a=>a.id===p.id),false);
 assert.equal(B.marketPlan42(w,t).need.next.filter(a=>a.id===p.id).length,1);
 assert.equal(candidate(),undefined);
 // Exercise the real wage settlement and retirement call for these
 // employers only, without simulating the development of an entire class.
 w.globe20.nations=Object.fromEntries(['nPOR','nPOL'].map(id=>[id,w.globe20.nations[id]]));
 for(const a of [s,t])a.roster.splice(0,a.roster.length,...a.roster.filter(x=>!x.young42));
 const stop=D.stop12,proposal=D.proposal,security=[];
 D.stop12=(...args)=>{if(args[2]===p)security.push(args[4]);return stop(...args)};
 D.proposal=(...args)=>{assert.notEqual(args[2],p);return proposal(...args)};
 try{w.day=172;w.finished=true;B.close42(w)}finally{D.proposal=proposal;D.stop12=stop}
 assert.deepEqual(security,[true]);
 assert.ok(!registered(s,p.id));assert.equal(w.free.filter(x=>x===p).length,1);
 assert.equal(p.prior20.club,s.id);assert.equal(R.summerRoster42(w,t).length,1);
 const closing=t.cash;
 w.year++;w.day=0;w.finished=false;M.arrivePre42(w);
 assert.equal(t.cash,closing);assert.equal(t.roster.filter(x=>x.id===p.id).length,1);
 assert.equal(p.week17,bid.weekly);assert.equal(p.contract,bid.years);
 assert.ok(!w.free.includes(p));assert.equal(M.agreement14(w,p),null);
});
test('Een al getekend zomerloon kan een tweede meerjarige aanwinst onbetaalbaar maken',()=>{
 const {w,s,t,p,candidate}=portugal();
 const offer=M.preBid42(w,t,s,p,improvedOffer(candidate));
 w.day=offer.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,p).to,t.id);
 // Same balance, current payroll and other contracts. Vary only the
 // binding wage for the new year. The paid bonus stays off the books.
 t.receipts42=0;
 t.cash=F.round9(t.cash-B.preRoom42(w,t).annual+300);
 const q=w.free[0],deal={years:2,weekly:5,role:3,fee:0,options20:{}};
 assert.equal(B.preRoom42(w,t).annual,300);
 assert.ok(B.room42(w,t)>=52*deal.weekly);
 assert.ok(52*deal.weekly*(2-D.portion11(w))>300);
 assert.equal(B.signFree42(w,t,q,deal),false);
 assert.ok(w.free.includes(q));
 w.summer42=[];
 assert.ok(B.preRoom42(w,t).annual>52*deal.weekly*(2-D.portion11(w)));
 assert.equal(B.signFree42(w,t,q,deal),true);
});
test('Een in de acht geregistreerde prof onderhandelt met een externe club over de rol na de zomer',()=>{
 const w=structuredClone(sample);w.day=86;
 const s=club(w,'c0'),t=club(w,'extGER'),p=registered(s,'p11iec7e-1');p.contract=1;
 const q=B.contract42(w,t,null,p,3);
 const expect=D.negotiate20(w,t,p,D.proposal(w,t,p,null,3,undefined,'expiry'),{});
 assert.ok(q.willing,q.reason);
 assert.equal(q.role,R.minutes42(w,t,p,undefined,'next').role);
 assert.deepEqual(q,expect);
});
