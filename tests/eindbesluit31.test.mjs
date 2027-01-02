import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {C,D,M,F,L,office} from './balie31.mjs';
const {world_facilities:G}=await engine();

const sample=C.createWorld('c23',123);
function active(){
 const w=structuredClone(sample),t=w.teams.c0;
 t.owner20='Consortium';const n=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,n,'Loopbaan',w.club);D.tradeOwner21(w,t,51,n);
 // Same starting balances as the independent instalment test in market.test.mjs.
 for(const [id,cash] of Object.entries({c0:16000,c1:7925.013,c2:5707.959,c3:3149.226})){
  const team=w.teams[id];team.cash=team.opening=cash;
  team.start9=F.balance9(w,team).equity;
 }
 w.day=26;
 const s=w.teams.c1,p=s.roster.at(-1),d=D.office42(w,t);
 return {w,t,s,p,d};
}
const clauses={split:true,appearance:1,buyout:4101,extend:true,release:true,dropPrice42:3105};
function submit({d,s,p},weekly){
 return M.offer(d,s.id,p.id,3245,3,10,undefined,weekly,clauses);
}
function finish({w}){D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true)}
function sell({w,t,d}){
 D.tradeOwner21(w,t,-1,0);
 assert.equal(D.ownerValue21(w,t).held,50);
 assert.equal(D.validOffice49(d),false);
}
function buy(row){
 const {w,t,s,p,d}=row;
 const initial=[t.cash,s.cash,w.teams[w.club].cash,w.private21.cash];
 assert.ok(submit(row));
 assert.ok(!w.offers.length&&d.offers.length===1&&s.roster.includes(p));
 const fee=d.offers[0].signing;
 assert.equal(fee,9);assert.equal(d.offers[0].sellOn,10);
 finish(row);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.deepEqual([t.cash,s.cash,w.teams[w.club].cash,w.private21.cash],
  [initial[0]-1623-fee,initial[1]+1623,initial[2],initial[3]]);
 assert.equal(p.terms20.appearance,1);assert.equal(p.terms20.buyout,4101);
 assert.equal(p.terms20.dropPrice42,3105);assert.ok(p.terms20.extend&&p.terms20.split&&p.terms20.release);
 assert.equal(p.contract,3);assert.equal(D.due20(w,t),1622);
 assert.equal(w.globe20.bills.length,1);
}
test('Na de eigen koopbeslissing blijft de contracttermijn automatisch verschuldigd bij verkoop van de meerderheid',()=>{
 const row=active(),{w,t,s}=row;
 buy(row);
 w.year++;w.day=1;sell(row);
 const control=structuredClone(w);
 control.globe20.bills=[];
 D.day20(control);D.day20(w);
 assert.equal(F.round9(t.cash-control.teams.c0.cash),-1622);
 assert.equal(F.round9(s.cash-control.teams.c1.cash),1622);
 assert.equal(D.due20(w,t),0);
 D.day20(control);D.day20(w);
 assert.equal(F.round9(t.cash-control.teams.c0.cash),-1622);
 assert.equal(F.round9(s.cash-control.teams.c1.cash),1622);
});
test('Een cluboptie is een keuze, ook bij het laatste contractonderzoek. Een verlopen kantoor kan niet tekenen.',()=>{
 for(const expired of [false,true]){
  const row=active(),{w,t,p,d}=row;buy(row);
  w.year+=2;w.day=172;p.contract=1;
  M.finalReview42(w,t);
  assert.equal(p.contract,1);assert.ok(p.terms20.extend);
  if(expired)sell(row);
  const old=structuredClone(p);
  assert.equal(M.extendOption(d,t,p),!expired);
  if(expired)assert.deepEqual(p,old);
  else{
   assert.equal(p.contract,2);assert.equal(p.terms20.extend,false);
   assert.equal(p.week17,old.week17);assert.equal(p.terms20.appearance,1);
   assert.equal(M.extendOption(d,t,p),false);assert.equal(p.contract,2);
  }
 }
});
test('De eigenaar ondertekent zelf een verlenging die de speler accepteert. Geen aanbod is nog geen akkoord.',()=>{
 for(const expired of [false,true]){
  const row=active(),{w,t,d}=row;
  w.year++;w.day=1;
  const p=t.roster.find(p=>{const q=M.renewalTerms(d,p.id,4);return q?.accept&&q.affordable});
  assert.ok(p);
  const q=M.renewalTerms(d,p.id,4);
  if(expired)sell(row);
  const old=structuredClone(p),cash=t.cash;
  assert.equal(M.renew(d,p.id,4,q.role,.001),false);
  assert.deepEqual(p,old);assert.equal(t.cash,cash);
  assert.equal(M.renew(d,p.id,4,q.role,q.offer),!expired);
  if(expired){assert.deepEqual(p,old);assert.equal(t.cash,cash)}
  else{assert.equal(p.contract,4);assert.equal(p.week17,q.offer);assert.equal(t.cash,cash-q.fee)}
 }
});
test('Arsenal kan de afgesproken terughaalclausule gebruiken. Na overdracht heeft het oude kantoor geen bevoegdheid meer.',()=>{
 for(const expired of [false,true]){
  const {w,t,desk:d}=office('c34');w.year++;w.day=1;
  const p=t.roster.at(-1),target=L.loanDestinations(d,p.id,1,false)[0].t;
  assert.ok(L.lend(d,p.id,target.id,1,false,{rights:1,goal:0}));
  w.day=85;
  if(expired)sell({w,t,d});
  const old=structuredClone(p),cash=[t.cash,target.cash];
  assert.equal(!!L.end27(d,target,p,1),!expired);
  assert.equal(t.roster.includes(p),!expired);assert.equal(target.roster.includes(p),expired);
  if(expired){assert.deepEqual(p,old);assert.deepEqual([t.cash,target.cash],cash)}
  else assert.ok(!p.loan);
 }
});
test('Ook een eigenaar met betaalruimte krijgt geen uitzondering op een transferverbod',()=>{
 const row=active(),{w,t,s,p,d}=row,old=[t.cash,s.cash,w.private21.cash];
 t.watch11={ban:true};
 assert.equal(submit(row),false);assert.equal(d.offers.length,0);
 assert.deepEqual([t.cash,s.cash,w.private21.cash],old);
 assert.ok(s.roster.includes(p));
 t.watch11=null;
 buy(row);
});
test('Een bouwopdracht gebruikt dezelfde offerte en geblokkeerde bouwsom, ongeacht wie de investering uitvoert',()=>{
 const {w,t}=active();
 w.year++;const ai=structuredClone(w);
 D.tradeOwner21(ai,ai.teams[t.id],-1,0);assert.equal(D.ownerValue21(ai,ai.teams[t.id]).held,50);
 const club=ai.teams[t.id];
 const kind=Object.keys(G.buildings).find(k=>!G.buildingProposal(w,t,k)?.reason);
 assert.ok(kind);assert.ok(F.human9(w,t)&&!F.human9(ai,club));
 const ownerPlan=G.buildingProposal(w,t,kind),boardPlan=G.buildingProposal(ai,club,kind);
 assert.deepEqual(ownerPlan,boardPlan);assert.ok(ownerPlan.cost>0);
 const old=[t.cash,club.cash,w.private21.cash];
 assert.ok(G.buildFacility(w,t,kind));assert.ok(G.buildFacility(ai,club,kind));
 assert.deepEqual([t.cash,club.cash,w.private21.cash],[F.round9(old[0]-ownerPlan.cost),F.round9(old[1]-boardPlan.cost),old[2]]);
 assert.deepEqual(t.construction,club.construction);
 assert.ok(!G.buildFacility(w,t,kind)&&!G.buildFacility(ai,club,kind));
});
test('Dubbele functie bij één club en een afzonderlijk eigenaarskantoor voeren eenzelfde koop met dezelfde eurobedragen uit',()=>{
 const remote=active();
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1;
 t.owner20='Consortium';const n=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,n,'Loopbaan',w.club);D.tradeOwner21(w,t,51,n);
 w.day=26;
 for(const id of ['c0','c1','c2','c3']){
  const a=w.teams[id],b=remote.w.teams[id];
  a.cash=a.opening=b.cash;
  a.start9=F.balance9(w,a).equity;
 }
 const local={w,t,s,d:D.office42(w,t),p:s.roster.find(p=>p.id===remote.p.id)};
 assert.equal(local.d,w);assert.notEqual(remote.d,remote.w);
 // A different head coach changes the expected minutes and therefore the
 // player's opening request. Compare like-for-like offers, not default requests.
 const quote=a=>D.negotiate20(a.d,a.t,a.p,D.proposal(a.d,a.t,a.p,a.s,3),clauses,3245);
 const one=quote(local),two=quote(remote);
 const boss=local.t.boss20;
 local.t.boss20=remote.t.boss20;
 const equal=quote(local);
 local.t.boss20=boss;
 assert.equal(equal.access42,two.access42);assert.equal(equal.weekly,two.weekly);
 const offer=Math.max(one.weekly,two.weekly);
 const outcomes=[];
 for(const a of [local,remote]){
  const own=a===local,bank=a.w.private21.cash;
  assert.ok(submit(a,offer));
  assert.equal(a.w.offers.length,Number(own));
  assert.equal(a.d.offers.length,1);assert.ok(a.s.roster.includes(a.p));
  if(own)M.settleOffers(a.w);
  else finish(a);
  assert.ok(a.t.roster.includes(a.p)&&!a.s.roster.includes(a.p));
  assert.equal(a.w.private21.cash,bank);
  outcomes.push([a.t.cash,F.round9(a.s.cash),a.p.id,a.p.contract,a.p.week17,a.p.terms20,a.w.globe20.bills]);
 }
 assert.deepEqual(outcomes[0],outcomes[1]);
});
