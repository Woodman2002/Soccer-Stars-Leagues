import {voorLoonstap49} from './startloon49.mjs';
import {engine} from './bundle.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B,world_finance:F}=await engine();
const sample=voorLoonstap49();
const id='p102v9jj-0',club='c131',other='c170';
function settle(weekly,manager,respond=true,reverse=false){
 const w=structuredClone(sample),t=w.teams[club],r=w.teams[other],p=w.free.find(x=>x.id===id);
 assert.equal(p.name,'Adrián Álvarez');
 w.day=2;t.cash=22000;
 if(manager){w.club=club;delete w.unemployed20}
 const both=[club,other];
 const own=B.contract42(w,t,null,p),rival=B.contract42(w,r,null,p);
 assert.ok(own.willing&&rival.willing);
 const reply=D.response42(w,t,p,own,weekly);
 for(const cid of reverse?both.slice().reverse():both){
  const desk=w.teams[cid],a=cid===club;
  const deal=a?{...own,weekly}:{...rival,weekly:55};
  assert.ok(F.sustainableSigning(w,desk,{...p,week17:deal.weekly},deal.fee+D.due20(w,desk),0,w.day,undefined,deal));
  if(a&&manager)assert.ok(M.offer(w,'free',id,0,3,0,deal.role,weekly,{...deal.options20,sign28:deal.fee},both));
  else assert.ok(M.hold28(w,desk,{seller:null,p,fee:0,deal},true,both));
 }
 assert.equal(M.decision42(w,'free',id),w.day);
 const before=[t.cash,r.cash],moves=w.moves;
 M.settleOffers(w);M.resolve28(w);
 const counter=w.offers.find(x=>x.id===id&&x.state==='counter')?.personal17;
 if(counter&&respond)assert.ok(M.improve29(w,id,Math.round(1000*counter)));
 M.resolve28(w,true);M.resolve28(w,true);
 assert.equal(w.moves,moves+1);assert.equal(w.free.includes(p),false);
 assert.notEqual(t.roster.includes(p),r.roster.includes(p));
 const winner=t.roster.includes(p)?club:other;
 const costs=[Math.round((before[0]-t.cash)*1000),Math.round((before[1]-r.cash)*1000)];
 assert.deepEqual(costs,winner===club?[own.fee*1000,0]:[0,rival.fee*1000]);
 return {answer:reply,counter,outcome:{winner,weekly:p.week17,costs,duration:p.contract,role:p.mood17.role}};
}
test('X-10 · Ook bij een openingsloon onder de vraagprijs ontvangt iedere club één haalbaar antwoord op het hele pakket',()=>{
 const a=settle(50,false),h=settle(50,true),r=settle(50,false,true,true);
 assert.ok(!a.answer.agreed&&a.answer.counter);
 assert.ok(h.counter>h.answer.counter);
 assert.equal(h.outcome.weekly,h.counter);
 assert.equal(h.outcome.winner,club);
 assert.deepEqual(a.outcome,h.outcome);
 assert.deepEqual(a,r);
});
test('Een bod ver beneden de onderhandelingsruimte levert ook bij concurrentie geen tweede kans op',()=>{
 const a=settle(1,false),h=settle(1,true);
 assert.deepEqual(h.answer,{});
 assert.equal(h.counter,undefined);
 assert.equal(h.outcome.winner,other);assert.deepEqual(a.outcome,h.outcome);
});
test('Een persoonlijk akkoord onder voorbehoud van concurrentie kan nog stranden bij gebrek aan antwoord',()=>{
 const ai=settle(65,false),yes=settle(65,true),no=settle(65,true,false);
 assert.equal(yes.answer.agreed,true);
 assert.equal(yes.counter,no.counter);assert.ok(yes.counter>65);
 assert.equal(no.outcome.winner,other);assert.equal(yes.outcome.winner,club);
 assert.deepEqual(ai.outcome,yes.outcome);
});
