import {oudeBeginstand} from './beginstand.mjs';
// De handmatige en automatische routes krijgen dezelfde bestaande Huesca- en Emmengroep.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_competitions:K,world_finance:F,core_players:Q}=await engine();

// Two separate day-zero dossiers. Only the four returning contracts are
// present in the waiting room. There is no draw for that club yet.
// Prices, accounts, preferences and all four playing attributes are original.
const opening=oudeBeginstand(23901,null);
const receive={buyer:'c134',owner:'c230',player:'p1sb3lhy-6',name:'Seppe Lemmens',fee:6,share:.5,held:10.248};
const release={buyer:'c25',owner:'c32',player:'p1gibhy2-0',name:'Emre Bulut',fee:0,share:.75,held:0};
const euro=x=>Math.round(x*1000);
function fixture(example,role){
 const w=structuredClone(opening),buyer=w.teams[example.buyer],owner=w.teams[example.owner];
 const idle=example===receive?buyer:owner;
 idle.pending22=true;
 idle.roster.splice(4);
 w.fixtures=w.fixtures.filter(f=>f.h!==idle.id&&f.a!==idle.id);
 const p=owner.roster.find(a=>a.id===example.player);
 p.available20=w.year;
 if(role){
  w.club=role==='owner'?owner.id:buyer.id;
  delete w.unemployed20;
 }
 assert.equal(p.name,example.name);
 assert.equal(euro(idle.cash),idle===owner?-6228:468135);
 assert.equal(D.controls42(w,owner),role==='owner');
 assert.equal(D.controls42(w,buyer),role==='buyer');
 assert.equal(idle.division,4);
 assert.ok(K.registrationOpen42(w,idle));
 assert.equal(K.registrationGap42(w,idle),1);
 assert.ok(L.hasLoanFixtures14(w,buyer));
 assert.ok(L.canLend29(w,owner,p)&&!L.pendingLoan44(w,owner,p));
 assert.ok(D.sellerOpen11(w,owner,p));
 assert.ok(R.known42(w,buyer,p,owner));
 const response=D.proposal(w,buyer,p,owner,2,undefined,'loan');
 assert.ok(response.willing);
 const pact=L.offer27(w,owner,buyer,p,example.share,false);
 assert.ok(pact.ok&&pact.preference>0);
 const terms={share:example.share,fee:example.fee,...(p.contract===1?{end42:L.halfLoanEnd42(w)}:{})};
 assert.ok(L.loanPermit11(w,buyer,p,terms).ok);
 assert.equal(L.loanFee12(w,p,terms.share,false,owner,buyer),terms.fee);
 return {w,buyer,owner,p,idle,example,terms,initial:[euro(owner.cash),euro(buyer.cash)]};
}
function shortlist({w,buyer,p,owner,example}){
 const desk=D.loanSearch42(w);
 assert.ok(R.mandate14(w,buyer));
 assert.ok(desk.offers.some(x=>x.t===owner&&x.p===p),'De geldige verhuurder moet in de zoekronde voorkomen');
 const f=F.liveOffers44(w,buyer);
 assert.equal(f.held+f.heldPay,0);
 const depth=R.view14(w,buyer),need=R.recruitmentNeed(buyer,depth);
 const build=R.building42(w,buyer,need,f.held,f.heldPay,f.delayedPay,f.school);
 const options={seen:new Set([p.id]),pledged:new Set(),heldBids:f.held,heldPay:f.heldPay,held:build?.committed??f.held,
  weeks:build?.weeks??0,school:f.school,delayedPay:f.delayedPay,choices:[]};
 assert.equal(euro(options.held),euro(example.held));
 const first=desk.shortlist(buyer,depth,need,options);
 assert.equal(first.length,1);
 options.discussed=new Set(first.map(x=>x.p.id));
 // Repeat the financial and player checks on a new desk. There is no
 // alternative buyer and there have been no intervening transactions.
 const next=D.loanSearch42(w).shortlist(buyer,depth,R.recruitmentNeed(buyer,depth),options);
 assert.equal(next.length,1);
 const q=next[0];
 assert.equal(q.t,owner);assert.equal(q.p,p);
 assert.equal(q.fee,example.fee);assert.equal(q.share,example.share);
 assert.ok(q.score>0&&q.pact.ok&&q.player>0);
 assert.equal(q.score,first[0].score);
 assert.ok(L.loanPermit11(w,buyer,p,q).ok);
 assert.equal(L.matches42(w,[next])[0],q);
 return new Map([[buyer,options]]);
}
function verify({w,buyer,p,idle,owner,initial,example}){
 assert.ok(buyer.roster.includes(p)&&!owner.roster.includes(p),'De besproken en aanvaarde huur moet zijn verwerkt');
 assert.equal(p.loan.owner,owner.id);assert.equal(p.loan.share,example.share);
 assert.equal(p.loan.fee,example.fee);assert.ok(p.loan.pact27);
 assert.equal(euro(owner.cash),initial[0]+euro(example.fee));
 assert.equal(euro(buyer.cash),initial[1]-euro(example.fee));
 assert.equal(w.deals.filter(x=>x.id===p.id&&x.from===owner.id&&x.to===buyer.id&&x.type===(D.controls42(w,owner)?'Verhuur':'Huur')).length,1);
 if(idle===buyer){
  assert.equal(idle.roster.length,5);assert.equal(K.registrationGap42(w,idle),0);
  assert.ok(!idle.pending22);
  assert.ok(w.fixtures.some(f=>f.type==='cup'&&(f.h===idle.id||f.a===idle.id)));
 }else{
  assert.equal(idle.roster.length,3);assert.equal(K.registrationGap42(w,idle),2);
  assert.ok(idle.pending22&&K.registrationOpen42(w,idle));
 }
}
test('Huur vóór inschrijving 1. De AI haalt ook na herbeoordeling een vijfde speler en Huesca wordt ingeschreven',()=>{
 const x=fixture(receive),{w,p,buyer,owner}=x;
 // Vier concrete voorstellen. Bij gelijkblijvende inzetbaarheid en voldoende
 // geld is de laagste huursom hier de op een na duurste afspraak.
 const salary=Q.wage(p)*52*L.remaining42(w,p);
 const quotes=[1,.75,.5,0].map(share=>{
  const fee=L.loanFee12(w,p,share,false,owner,buyer);
  assert.ok(L.loanPermit11(w,buyer,p,{fee,share,end42:L.halfLoanEnd42(w)}).ok);
  return [share,fee,euro(fee+salary*share)];
 });
 assert.deepEqual(quotes,[[1,4,8524],[.75,5,8393],[.5,6,8262],[0,9,9000]]);
 const cheapest=quotes.toSorted((a,b)=>a[2]-b[2])[0];
 assert.deepEqual(cheapest.slice(0,2),[receive.share,receive.fee]);
 D.rent20(x.w,shortlist(x));
 verify(x);
});
test('Huur vóór inschrijving 2. Huesca kan dezelfde vijfde man handmatig aantrekken',()=>{
 // Zowel hetzelfde contract als de vroegere verdeling blijven mogelijk.
 for(const [share,fee] of [[receive.share,receive.fee],[1,4]]){
  const x=fixture(receive,'buyer');
  assert.ok(L.borrow(x.w,x.owner.id,x.p.id,share,false));
  verify({...x,example:{...receive,fee,share}});
 }
});
test('Huur vóór inschrijving 3. De AI kan de beschikbare speler van MVV huren terwijl MVV zelf nog spelers zoekt',()=>{
 const x=fixture(release);
 D.rent20(x.w,shortlist(x));
 verify(x);
});
test('Huur vóór inschrijving 4. Zowel de gebruiker bij Emmen als de gebruiker bij MVV kan deze huur tekenen',()=>{
 for(const role of ['buyer','owner']){
  const x=fixture(release,role);
  assert.ok(role==='owner'?L.lend(x.w,x.p.id,x.buyer.id,release.share,false):L.borrow(x.w,x.owner.id,x.p.id,release.share,false));
  verify(x);
 }
});
test('Huur vóór inschrijving 5. Na uitsluiting zonder wedstrijden mag noch AI noch gebruiker de huur alsnog afsluiten',()=>{
 for(const role of [undefined,'buyer']){
  const x=fixture(receive,role),{w,buyer,owner,p,terms,initial}=x;
  const order=role?null:shortlist(x);
  w.day=K.cupDays[0];w.registered42=w.year;
  assert.ok(!K.registrationOpen42(w,buyer)&&!L.hasLoanFixtures14(w,buyer));
  assert.equal(L.loanPermit11(w,buyer,p,terms).ok,false);
  if(role)assert.equal(L.borrow(w,owner.id,p.id,receive.share,false),false);
  else D.rent20(w,order);
  assert.ok(buyer.pending22&&owner.roster.includes(p)&&!p.loan);
  assert.deepEqual([euro(owner.cash),euro(buyer.cash)],initial);
 }
});
test('Huur vóór inschrijving 6. Een blessure na het gesprek verhindert het vertrek zonder geldbeweging',()=>{
 const x=fixture(receive),{w,buyer,p,owner,initial}=x;
 const order=shortlist(x);
 p.injuredUntil=w.day+1;
 assert.ok(!L.canLend29(w,owner,p));
 D.rent20(w,order);
 assert.ok(buyer.pending22&&owner.roster.includes(p)&&!p.loan);
 assert.deepEqual([euro(owner.cash),euro(buyer.cash)],initial);
});
test('Huur vóór inschrijving 7. Op dag 17 telt het besluit van de bond, ook binnen dezelfde dag',()=>{
 for(const role of [undefined,'buyer']){
  const x=fixture(receive,role),{w,buyer,p,owner,terms,initial}=x;
  const order=role?null:shortlist(x);
  w.day=17;
  assert.ok(K.registrationOpen42(w,buyer)&&L.hasLoanFixtures14(w,buyer));
  assert.ok(L.loanPermit11(w,buyer,p,terms).ok);
  K.registration22(w);w.registered42=w.year;
  assert.equal(w.day,17);
  assert.ok(buyer.pending22&&!K.registrationOpen42(w,buyer));
  assert.equal(L.hasLoanFixtures14(w,buyer),false);
  assert.equal(L.loanPermit11(w,buyer,p,terms).ok,false);
  if(role)assert.equal(L.borrow(w,owner.id,p.id,receive.share,false),false);
  else D.rent20(w,order);
  assert.ok(!p.loan&&owner.roster.includes(p)&&buyer.roster.length===4);
  assert.deepEqual([euro(owner.cash),euro(buyer.cash)],initial);
 }
});
test('Huur vóór inschrijving 8. Vrijwillig wachten en terugtrekking blijven uitsluitingsgronden',()=>{
 for(const reason of ['vrijwillig','teruggetrokken','failliet']){
  const x=fixture(receive),{w,buyer,p,owner,initial}=x;
  const order=shortlist(x);
  if(reason==='vrijwillig')buyer.founded21={year:w.year,wait42:w.year};
  if(reason==='teruggetrokken')buyer.withdrawn22=w.year;
  if(reason==='failliet')buyer.insolvent22=true;
  assert.equal(L.hasLoanFixtures14(w,buyer),false);
  D.rent20(w,order);
  assert.ok(!p.loan&&owner.roster.includes(p)&&buyer.roster.length===4);
  assert.deepEqual([euro(owner.cash),euro(buyer.cash)],initial);
 }
});

test('Een uitnodiging om te bieden verhuist niet mee met huurling Emre Bulut',async()=>{
 const {world_listings:A}=await engine();
 const {w,p,buyer,owner}=fixture(release,'owner');
 assert.ok(A.invite49(w,p.id));
 assert.ok(L.lend(w,p.id,buyer.id,release.share,false));
 assert.ok(buyer.roster.includes(p)&&p.loan.owner===owner.id);
 assert.equal(p.available20,undefined);
 assert.equal(p.recovery43,undefined);
 assert.equal(A.saleListings(w).length,0);
});
