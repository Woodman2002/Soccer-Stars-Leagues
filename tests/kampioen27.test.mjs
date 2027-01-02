import {voorDuurEnClubs49} from './clubstart49.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {C,Clubs,id,champion,extend,close,handover,regular,register,games,eur,M,R,F,D} from './oostende27.mjs';
// The historic licence decision needs a solvent buyer on day 17.
// Repeat that opening through the real generator and also test today's one.
const source=champion(voorDuurEnClubs49(C,F,Clubs,id));
test('Oostende kan nu vóór de overgang twee jaar aanbieden en na afloop geen vijfde speler meer betalen',()=>{
 const active=champion(),ai=structuredClone(active),late=structuredClone(active),t=active.teams[id];
 const p=t.roster.find(p=>p.name==='Junior Bamba');
 assert.equal(R.registration43(active,t).missing,1);
 const long=M.renewalTerms(active,p.id,3),short=M.renewalTerms(active,p.id,2);
 assert.ok(long.accept&&!long.affordable&&short.accept&&short.affordable);
 assert.equal(M.renew(active,p.id,3),false);
 assert.equal(p.contract,1);
 assert.ok(M.renew(active,p.id,2));
 assert.equal(R.registration43(active,t).missing,0);
 handover(ai);M.finalReview42(ai,ai.teams[id]);
 assert.equal(R.registration43(ai,ai.teams[id]).missing,0);
 for(const w of [active,ai,late]){
  close(w);
  for(let d=1;d<=17;d++)regular(w,d);
  const a=w.teams[id];
  if(w===late){
   const qs=w.free.map(f=>D.negotiate20(w,a,f,D.proposal(w,a,f,null,3),{})).filter(q=>q?.willing);
   assert.ok(qs.length>0);
   assert.ok(qs.every(q=>!M.permitBid11(w,a,0,q.fee,q.weekly).ok));
  }
  register(w);
  assert.equal(!!a.pending22,w===late);
  assert.equal(games(w,a).length>0,w!==late);
 }
});
test('27-28 en 33 · echte wachtkampioen met vier contracten, één weigering en drie beslissers aan hetzelfde bureau',()=>{
 const t=source.teams[id];
 assert.equal(R.registration43(source,t).missing,1);
 const active=structuredClone(source),no=structuredClone(source),ai=structuredClone(source);
 handover(ai);
 const check=w=>M.renewalTerms(w,w.teams[id].roster.find(p=>p.name==='Junior Bamba').id,3);
 const offer=check(active);
 const player=ai.teams[id].roster.find(p=>p.name==='Junior Bamba');
 assert.equal(D.renewPermit11(ai,ai.teams[id],player,offer.fee,offer.offer,offer).ok,offer.affordable);
 M.finalReview42(ai,ai.teams[id]);
 assert.equal(R.registration43(ai,ai.teams[id]).missing,0);
 assert.equal(D.controls42(no,no.teams[id]),true);
 M.finalReview42(no,no.teams[id]);assert.equal(R.registration43(no,no.teams[id]).missing,1);
 const signed=extend(active);
 assert.equal(R.registration43(active,active.teams[id]).missing,0);
 const out=[];
 for(const w of [no,active]){
  close(w);
  const a=w.teams[id],signed=w===active;
  assert.equal(w.history[0].clubs[id].place,1);
  assert.equal(a.division,3);
  assert.equal(a.roster.length,signed?5:4);
  for(let d=1;d<=20;d++){
   regular(w,d);
   if(d===17)register(w);
  }
  assert.equal(!!a.pending22,!signed);
  const dues=F.settlement(w,a),n=games(w,a).length;
  assert.equal(n>0,signed);
  assert.equal(dues.rights>0,signed);
  assert.ok(a.flows.playerPaid11>0);
  out.push({getekend:signed,kas:eur(a.cash),rechten:eur(dues.rights),loon:eur(a.flows.playerPaid11),duels:n});
 }
 assert.equal(out[1].loon-out[0].loon,6*signed.weekloon);
 console.log('Oostende · dag 20',signed,out);
});
test('27-31 · een afgewikkeld verbod blokkeert de laatste geldige bieding niet',()=>{
 const w=structuredClone(source);close(w);
 for(let d=1;d<=17;d++)regular(w,d);
 const t=w.teams[id];assert.equal(R.registration43(w,t).missing,1);
 const choices=w.free.map(p=>({p,q:D.negotiate20(w,t,p,D.proposal(w,t,p,null,3),{})}))
  .filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly);
 const {p,q}=choices.find(({q})=>M.permitBid11(w,t,0,q.fee,q.weekly).ok);
 const act=()=>M.offer(w,'free',p.id,0,q.years,0,q.role,q.weekly,{today14:true,sign28:q.fee});
 const prior=t.cash;
 delete t.watch11;t.licence={...t.licence,ban:true,year:w.year};
 assert.equal(act(),false);assert.equal(w.offers.length,0);assert.equal(t.cash,prior);
 const expired=structuredClone(w);
 expired.teams[id].licence.year--;
 assert.ok(M.offer(expired,'free',p.id,0,q.years,0,q.role,q.weekly,{today14:true,sign28:q.fee}));
 t.watch11=null;
 assert.ok(act());
 M.settleOffers(w);M.resolve28(w);M.resolve28(w,true);
 assert.equal(t.cash,prior-q.fee);assert.ok(t.roster.includes(p));
 assert.equal(R.registration43(w,t).missing,0);
 register(w);assert.ok(!t.pending22&&games(w,t).length>0);
});
