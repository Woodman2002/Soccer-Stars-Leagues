import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_coach_finance:F,world_finance:M,world_coach_market:H}=await engine();
function game(){
 const w=C.createWorld('c23',123),t=w.teams.c0;
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=40;return {w,t}
}
test('17-16 · inkomende hoofdtrainer, vertrekkende trainer en afkoop op de dag van indiensttreding',()=>{
 const {w,t}=game(),s=w.teams.c4,old=t.boss20.deal21;
 const [c]=D.ownerCandidates21(w,t,s.id);
 const cash=t.cash,from=s.cash;
 const other=D.dueSalary10(w,s.boss20.deal21,D.portion11(w));
 const q=F.hire49(w,t,c,c.pay,2);
 assert.equal(q.due,D.dueSalary10(w,old,D.portion11(w)));
 assert.equal(q.exit,F.severance(w,old));
 assert.equal(q.cost,M.round9(q.exit+q.due+c.sign+c.buyout));
 assert.equal(t.cash,cash);
 const reply=D.offerOwner21(w,t,c.id,c.pay,c.freedom,2,{from:c.from,buyout:c.buyout});
 assert.match(reply,/Aangesteld/);
 const contract=t.boss20.deal21;
 assert.equal(contract.startDay34,w.day);assert.equal(contract.until,q.until);
 assert.equal(contract.exit,q.nextExit);
 assert.equal(M.round9(cash-t.cash),q.cost);
 assert.equal(M.round9(s.cash-from),M.round9(c.buyout-other));
 assert.equal(F.remaining(w,contract),q.remaining);
 console.log(t.name,c.name,q);
});
test('17-16 · motivering van de weigering verandert de beslissing en beide rekeningen niet',()=>{
 const {w,t}=game(),s=w.teams.c1,[c]=D.ownerCandidates21(w,t,s.id);
 const offer={pay:c.pay,freedom:c.freedom,years:2},a=t.cash,b=s.cash;
 const info={};
 assert.equal(H.acceptsMove(w,t,s,offer),false);
 assert.equal(H.acceptsMove(w,t,s,offer,info),false);
 assert.ok(info.reason);
 const reply=D.offerOwner21(w,t,c.id,c.pay,c.freedom,2,{from:c.from,buyout:c.buyout});
 assert.ok(reply.includes(info.reason),reply);
 assert.equal(a,t.cash);assert.equal(b,s.cash);
 console.log(t.name,c.name,reply);
});
