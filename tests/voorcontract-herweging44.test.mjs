import {oudeBeginstand} from './beginstand.mjs';
// Het aflopende contract van Antoine Durand en de concurrentie bij Roda zijn vaste invoer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_market:M,world_recruitment:R,world_finance:F}=await engine();
const sample=oudeBeginstand(23901,'c203');
function parties(w,buyer='c23'){
 const s=w.teams.c203,p=s.roster.find(p=>p.id==='pgc49cr-3'),t=w.teams[buyer];
 const candidate=()=>R.preCandidate42(w,t,s,p,R.report9(w,t,p),R.recruitmentNeed(t,R.view14(w,t)));
 return {w,s,t,p,candidate};
}
// Antoine Durand has played the full game at Caen. Three interested
// employers and a crowded selection at Roda make waiting worthwhile.
function fixture(buyer='c23',extensions=5){
 const x=parties(structuredClone(sample),buyer),{w,s,t,p,candidate}=x;
 w.day=97;p.mood17.recent=[1];w.follow28={[p.id]:{c12:125,c25:125,c31:130}};
 if(buyer==='c23')for(const q of t.roster.filter(q=>q.contract===1).slice(0,extensions))q.contract=2;
 for(const q of t.roster)q.mood17.role=7;
 const {bid}=candidate();
 return {...x,bid};
}
function wait({w,t,s,p,bid},offer=bid){
 const before=t.cash,answer=M.preBid42(w,t,s,p,offer);
 assert.ok(answer.deal,answer.reason);
 w.day=answer.due;
 const decision=M.resolvePre42(w).get(p.id);
 assert.equal(decision.choice,'wait');
 assert.match(decision.reason,/speeltijd/);
 assert.equal(t.cash,before);assert.equal(M.agreement14(w,p),null);
 assert.ok(!w.preBids42.length);
 w.day++;
}
test('Gevolg van de rolraming bij Roda. Dezelfde speeltijd met één sterbelofte minder kan voldoende zijn',()=>{
 // The original desk offered another star role here. The revised
 // recommendation is a starting place. Keep that case and also
 // exercise a real rejection with the last open job renewed below.
 const previous={years:2,role:7,weekly:.884,sign:9};
 const prior=fixture('c23',4);
 wait(prior,previous);
 wait(fixture('c23',4),{...previous,weekly:.867});
 // Keep the older offers. The staff now proposes a lower weekly wage for a starter.
 wait(fixture('c23',4),{...previous,weekly:.868});
 const {w,t,s,p,bid}=fixture('c23',4);
 const path=R.minutes42(w,t,R.report9(w,t,p),bid.role,'next');
 wait(fixture('c23',4),{...previous,weekly:.83});
 assert.deepEqual(bid,{...previous,role:5,weekly:.83});
 assert.equal(t.roster.filter(x=>x.contract===1).length,1);
 assert.ok(path.share>.99);
 // € 830 does not secure his signature in either role. Compare the
 // same € 868 that he turned down with the extra star promise above.
 wait(fixture('c23',4),bid);
 const offer=M.preBid42(w,t,s,p,{...bid,weekly:.868});
 assert.ok(offer.deal);
 w.day=offer.due;
 assert.equal(M.resolvePre42(w).get(p.id).choice,'move');
 assert.equal(M.agreement14(w,p).to,t.id);
});
test('Na een echte afwijzing voor speeltijd herhaalt de club morgen geen identiek voorcontract',()=>{
 const x=fixture();wait(x);
 const {w,t,s,p,bid,candidate}=x;
 assert.equal(candidate()?.bid,undefined);
 const past=M.preReply44(w,t,s,p,bid);
 assert.equal(past.improved,false);
 assert.equal(past.weekly,bid.weekly);assert.equal(past.day,w.day-1);
 assert.equal(past.minutes,Math.round(R.minutes42(w,t,R.report9(w,t,p),bid.role,'next').minutes));
 assert.equal(past.current,past.minutes);
 assert.equal(M.preReply44(w,w.teams.c231,s,p,bid),null);
 assert.equal(M.preReply44(w,t,w.teams.c231,p,bid),null);
 const loaded=parties(JSON.parse(JSON.stringify(w)));
 assert.equal(loaded.candidate()?.bid,undefined);
 assert.deepEqual(M.preReply44(loaded.w,loaded.t,loaded.s,loaded.p,bid),past);
 w.year++;assert.equal(M.preReply44(w,t,s,p,bid),null);
});
test('Een gewijzigde rol wist een al afgewezen rol niet, de mens kan zelf beslissen',()=>{
 const x=fixture();wait(x);
 const {w,t,s,p,bid}=x;
 const other={...bid,role:bid.role-1,weekly:F.round9(bid.weekly+.01)};
 assert.equal(M.preReply44(w,t,s,p,other),null);
 wait(x,other);
 assert.equal(M.preReply44(w,t,s,p).role,other.role);
 assert.equal(M.preReply44(w,t,s,p,bid).improved,false);
 assert.equal(M.preReply44(w,t,s,p,other).improved,false);
 w.club=t.id;
 const answer=M.preBid42(w,t,s,p,bid);
 assert.ok(answer.deal,answer.reason);
});
test('Een echte salarisstap of meer verwachte minuten opent de afweging opnieuw',()=>{
 const x=fixture('c15');wait(x);
 const {w,t,s,p,bid,candidate}=x;
 const review=diff=>M.preReply44(w,t,s,p,{...bid,...diff});
 assert.equal(review({weekly:F.round9(bid.weekly+.001)}).improved,false);
 assert.equal(review({weekly:F.round9(bid.weekly+.04)}).improved,true);
 assert.equal(review({sign:bid.sign+2}).improved,true);
 assert.equal(review({years:3}),null);
 t.roster.find(x=>x.contract===2).contract=1;
 const next=review({});
 assert.ok(next.current>=next.minutes+15);
 assert.ok(next.improved);
 assert.ok(candidate()?.bid);
});
test('Ingetrokken, ongedekte en ongeldige biedingen zijn geen afwijzingen van de speler',()=>{
 const {w,t,s,p,bid}=fixture();
 assert.ok(M.preBid42(w,t,s,p,bid).deal);
 assert.ok(M.preDrop42(w,t,p.id));
 assert.equal(M.preReply44(w,t,s,p),null);
 assert.ok(M.preBid42(w,t,s,p,{...bid,years:8}).reason);
 assert.equal(M.preReply44(w,t,s,p),null);
 const a=M.preBid42(w,t,s,p,bid);
 t.cash=0;w.day=a.due;M.resolvePre42(w);
 assert.equal(M.preReply44(w,t,s,p),null);
});
test('Ook een externe werkgever onthoudt de echte afwijzing en rekent met het volgende seizoen',()=>{
 const {w,s,p}=fixture(),t=B.employer42(w,'extSCO');
 const candidate=()=>R.preCandidate42(w,t,s,p,R.report9(w,t,p),B.marketPlan42(w,t).need);
 const {bid}=candidate();
 const ask=B.contract42(w,t,null,p,bid.years,bid.role,bid.sign).weekly;
 wait({w,t,s,p,bid});
 const history=M.preReply44(w,t,s,p,bid);
 assert.equal(history.indication,ask);
 assert.equal(history.minutes,Math.round(R.minutes42(w,t,R.report9(w,t,p),bid.role,'next').minutes));
 assert.equal(candidate()?.bid,undefined);
});
test('Een geweigerd voorstel bewaart de inschatting van de bieddag, geen later gewisselde rol of hoogte van een ander bod',()=>{
 const {w,s,p,t,bid}=fixture('c15'),u=B.employer42(w,'extSCO');
 const first=M.preBid42(w,t,s,p,bid);
 const expected=Math.round(R.minutes42(w,t,R.report9(w,t,p),bid.role,'next').minutes);
 const q=B.contract42(w,u,null,p,3);
 const second=M.preBid42(w,u,s,p,{years:3,weekly:q.weekly,sign:q.fee,role:q.role});
 assert.ok(second.deal,second.reason);
 assert.equal(first.due,second.due);
 t.roster.find(a=>a.contract===1).contract=2;
 w.day=first.due;
 const verdict=M.resolvePre42(w).get(p.id);
 assert.equal(verdict.choice,'wait');
 const own=M.preReply44(w,t,s,p,bid);
 assert.equal(own.minutes,expected);
 assert.notEqual(own.minutes,own.current);
 assert.equal(own.weekly,bid.weekly);
 assert.equal(M.preReply44(w,u,s,p).weekly,q.weekly);
 assert.equal(M.preReply44(w,s,t,p),null);
});
