import {oudeBeginstand} from './beginstand.mjs';
// Behoud de twee vaste lopende voorstellen en bijbehorende kasgrens.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_abroad:B,world_career:C,world_prices:P,world_deals:D,world_market:M,world_recruitment:R,world_loans:L}=await engine();

function terms(){
 const w=C.createWorld('c0',23901);w.day=1;
 const {c0:me,c1:t,c2:s,c95:owner}=w.teams,p=s.roster.find(a=>a.id==='p1nikexb-8');
 assert.equal(p.name,'Finn Janssen');assert.ok(R.known42(w,t,p,s));
 const report=R.report9(w,t,p),depth=R.view14(w,t),need=R.recruitmentNeed(t,depth);
 const read=()=>{
  const cap=P.ceiling28(w,t,report,depth,need);
  const ask=P.terms28(w,s,p,0,t).ask;
  const call=!!R.responses42(w).get(t.id)?.includes(p);
  return {cap,ask,call,...P.openingFee42(w,t,p,s,report,depth,ask,cap,call)};
 };
 return {w,me,t,s,owner,p,read};
}
test('Afgeschermde markt 1. Een onhaalbaar privébod wijzigt de grens en de openingsprijs van Feyenoord niet',()=>{
 const {w,t,s,p,read}=terms();
 const before=read();
 assert.ok(M.offer(w,s.id,p.id,0,3,0,undefined,.001));
 assert.ok(!M.strongest14(w,p));assert.equal(D.agent28(w,t,p).offers,0);
 assert.deepEqual(D.liveInterest42(w,t,p),[]);
 assert.deepEqual(read(),before);
});
test('Afgeschermde markt 2. De uitnodiging over een geldig bod kan het openingsbod verhogen zonder het loon of de prijs te volgen',()=>{
 const {w,t,s,p,me,read}=terms();
 P.follow28(w,t,p,R.plans14(w,t),2);
 const before=read();
 const fee=P.terms28(w,s,p,0,me).ask;
 const q=D.proposal(w,me,p,s,3);
 assert.ok(M.offer(w,s.id,p.id,fee,3,0,undefined,D.euros17(q.weekly*1.1)));
 assert.ok(M.strongest14(w,p));
 const reported=read();
 assert.ok(reported.call);assert.ok(reported.fee>before.fee);
 assert.equal(reported.cap,before.cap);
 w.offers[0].bid+=100;w.offers[0].week17+=1;
 assert.ok(M.strongest14(w,p));assert.deepEqual(read(),reported);
 me.cash=-1000000;
 assert.ok(!M.strongest14(w,p));assert.deepEqual(read(),before);
});
test('Afgeschermde markt 3. Eenzelfde waarnemer kan twee verschillende volglijsten en biedingen hebben',()=>{
 const {w,s,p,me,owner}=terms();
 owner.owner20='Consortium';
 const amount=D.shareQuote22(w,owner,51).ask;
 D.payPrivate21(w,amount+100,'Loopbaan',me.id);D.tradeOwner21(w,owner,51,amount);
 const desk=D.office42(w,owner);assert.ok(desk);
 const a=s.roster.find(q=>q.id==='p1qagfv1-2');
 assert.ok(R.known42(w,owner,a,s));
 const count=(view,t)=>P.alternatives42(view,t,p,R.plans14(w,t)).count;
 const same=(home,other)=>{
  for(const view of [w,desk])assert.deepEqual([count(view,me),count(view,owner)],[home,other]);
 };
 same(0,0);
 w.watchlist=[{id:a.id,owner:s.id}];same(1,0);
 w.watchlist=[];desk.watchlist=[{id:a.id,owner:s.id}];same(0,1);
 desk.watchlist=[];same(0,0);
 assert.ok(M.offer(w,s.id,a.id,0,3,0,undefined,.001));
 same(1,0);
});
function pending(){
 const w=oudeBeginstand(23901,null);w.day=1;
 const {c259:s,c266:t,c19:b}=w.teams,p=s.roster.find(x=>x.id==='pkqz6dd-8');
 assert.equal(p.name,'Yan Costa');assert.ok(R.known42(w,t,p,s));
 const fee=P.terms28(w,s,p,0,b).ask;
 const deal=D.aiDeal(w,b,p,s,fee);assert.ok(deal);
 assert.ok(M.hold28(w,b,{seller:s,p,fee,deal},true));
 const tender=w.tenders28.find(x=>x.id===p.id);
 assert.ok(M.tender28(w,tender));
 const listed=()=>D.loanSearch42(w).offers.some(x=>x.p===p);
 const human=()=>{w.club=t.id;w.unemployed20=false};
 return {w,t,s,b,p,listed,human,tender};
}
test('Afgeschermde markt 4. In afwachting van de aankoopbeslissing kan geen van beide huurders het bod van FC Volendam wissen',()=>{
 const {w,t,s,p,listed,human,tender}=pending();
 assert.equal(listed(),false);
 human();
 const before=[t.cash,s.cash];
 const terms=L.offer27(w,s,t,p,1,false,null,2);assert.ok(terms.ok);
 assert.equal(L.loanTerms(w,s.id,p.id,1,false),null);
 assert.equal(L.borrow(w,s.id,p.id,1,false,terms),false);
 assert.ok(w.tenders28.includes(tender)&&s.roster.includes(p)&&!p.loan);
 assert.deepEqual([t.cash,s.cash],before);
});
test('Afgeschermde markt 5. Na verlies van dekking kan Feirense de speler weer huren',()=>{
 const {w,t,s,b,p,listed,human,tender}=pending();
 b.cash=-1000000;
 assert.ok(!M.tender28(w,tender));assert.ok(listed());
 human();
 const terms=L.offer27(w,s,t,p,1,false,null,2);
 const quote=L.loanTerms(w,s.id,p.id,1,false,terms);assert.ok(quote);
 const before=[t.cash,s.cash];
 assert.ok(L.borrow(w,s.id,p.id,1,false,terms));
 assert.ok(!s.roster.includes(p)&&t.roster.includes(p)&&p.loan);
 assert.deepEqual([t.cash,s.cash],[before[0]-quote.fee,before[1]+quote.fee]);
});
test('Afgeschermde markt 6. Pas na intrekken van de gegeven buitenlandse toestemming kan de verhuurder direct binnenlands tekenen',()=>{
 const w=oudeBeginstand(23901,null);w.day=1;
 const {c259:s,c266:t}=w.teams,p=s.roster.find(x=>x.id==='pkqz6dd-8');
 w.club=s.id;w.unemployed20=false;
 const a=B.contacts44(w,s,p,1).find(x=>x.t.id==='extCHN');assert.ok(a);
 const listed=()=>L.loanDestinations(w,p.id,1,false).some(x=>x.t===t);
 assert.ok(listed());
 assert.equal(B.submit42(w,a.t,s,p,a.bid).reason,'');
 assert.equal(w.crossBids42[0].authorized,false);
 assert.ok(listed());
 assert.ok(B.decide42(w,p.id,a.t.id,true));
 assert.equal(listed(),false);
 assert.equal(L.lend(w,p.id,t.id,1,false),false);
 assert.equal(w.crossBids42.length,1);assert.ok(!p.loan);
 assert.ok(B.decide42(w,p.id,a.t.id,false));assert.ok(listed());
 assert.ok(L.lend(w,p.id,t.id,1,false));
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(w.crossBids42.length,0);
});
test('Afgeschermde markt 7. De inschatting van de werkgever blijft gelijk als een eigenaar elders een rapport opvraagt',()=>{
 const {w,s,me,owner}=terms();
 owner.owner20='Consortium';
 const amount=D.shareQuote22(w,owner,51).ask;
 D.payPrivate21(w,amount+100,'Loopbaan',me.id);D.tradeOwner21(w,owner,51,amount);
 const desk=D.office42(w,owner),p=s.roster.find(a=>a.id==='p1pqh8h3-0');
 assert.equal(p.name,'Ritsu Hashimoto');
 const perspective=(view,t)=>[R.known42(view,t,p,s),R.observation42(view,t,p),R.report9(view,t,p)];
 const before=perspective(w,me);assert.equal(before[0],false);
 desk.watchlist=[{id:p.id,owner:s.id}];
 desk.reports15=[{club:owner.id,year:w.year,focused21:true,rows:[{id:p.id}]}];
 const own=perspective(w,owner);
 assert.ok(own[0]);assert.ok(own[1].confidence>before[1].confidence);
 assert.deepEqual(perspective(desk,owner),own);
 assert.deepEqual(perspective(w,me),before);
 assert.deepEqual(perspective(desk,me),before);
});
