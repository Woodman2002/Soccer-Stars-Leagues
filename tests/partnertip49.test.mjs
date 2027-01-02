import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {talent29,world_career:C,world_deals:D,world_market:M,world_jobs:J,world_recruitment:R,world_loans:L}=await engine();
const B=M.partners49;
const start=C.createWorld('c218',23901);
function partner(){
 const w=structuredClone(start);
 assert.ok(B.act(w,'c5','propose').ok);
 w.day++;
 B.day(w);
 const row=B.view(w,'c5');
 const {c218:buyer,c5:seller}=w.teams,p=seller.roster.find(a=>a.id==='prisvfl-5');
 assert.equal(row.tip.id,p.id);
 assert.equal(p.name,'Sem Hoekstra');
 assert.equal(row.tip.to,buyer.id);
 assert.equal(R.known42(w,buyer,p,seller),false);
 return {w,buyer,seller,p};
}
test('N.E.C. kan Beveren een onbekende prof noemen zonder openbare advertentie',()=>{
 const {w,buyer,seller,p}=partner();
 const human=structuredClone(w);
 assert.ok(L.borrow(human,seller.id,p.id,1,false));
 J.changeEmployer(w,'c32',false,true);
 assert.ok(!D.controls42(w,buyer));
 const state=structuredClone(w);
 const desk=D.loanSearch42(w);
 assert.ok(!desk.offers.some(x=>x.p===p));
 const lead=desk.recommend49(buyer,new Set());
 assert.equal(lead?.p,p);
 assert.equal(lead.t,seller);
 assert.ok(!desk.offers.some(x=>x.p===lead.p));
 assert.notEqual(desk.recommend49(buyer,new Set([p.id]))?.p.id,p.id);
 assert.equal(desk.recommend49(buyer,new Set(seller.roster.map(x=>x.id))),undefined);
 assert.ok(!R.known42(w,buyer,p,seller));
 assert.deepEqual(w,state);
});
test('Een tip is alleen een naam voor die ene club. Geen voorkennis of tweede contact',()=>{
 const {w,buyer,seller,p}=partner();
 J.changeEmployer(w,'c32',false,true);
 const desk=D.loanSearch42(w),lead=desk.recommend49(buyer,new Set());
 const view=R.view14(w,buyer),need=R.recruitmentNeed(buyer,view);
 const original=R.report9;
 let calls=0;
 R.report9=(world,t,player,...rest)=>{
  if(t===buyer&&player===p)calls++;
  return original(world,t,player,...rest);
 };
 try{
  const examine=(tip,seen=[p.id],pledged=[])=>{
   calls=0;
   desk.shortlist(buyer,view,need,{tip49:tip,seen:new Set(seen),pledged:new Set(pledged),choices:[],held:0,heldPay:0,weeks:0});
   return calls;
  };
  assert.equal(examine(null),0);
  assert.equal(examine(lead,[]),0);
  assert.equal(examine(lead,[p.id],[p.id]),0);
  assert.ok(examine(lead)>0);
  assert.equal(examine({...lead,buyer:seller}),0);
  assert.equal(examine({...lead,day:w.day-1}),0);
  delete w.partners49;
  assert.equal(examine(lead),0);
  assert.equal(desk.recommend49(buyer,new Set()),undefined);
  assert.ok(!R.known42(w,buyer,p,seller));
 }finally{R.report9=original}
});
test('Volgen en ontvolgen verversen de voorgestelde naam van een partner niet',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,u=w.teams.c34;
 assert.ok(B.act(w,u.id,'propose').ok);
 B.day(w);
 w.day++;
 B.day(w);
 const first=B.view(w,u.id).tip;
 assert.equal(first.from,u.id);
 const p=u.roster.find(a=>a.id===first.id);
 assert.equal(R.known42(w,t,p,u),false);
 w.watchlist??=[];
 w.watchlist.push({...talent29.longWatch(w,t,p,u),aug16:!!w.aug16});
 assert.equal(R.known42(w,t,p,u),true);
 assert.deepEqual(B.view(w,u.id).tip,first);
 const loaded=JSON.parse(JSON.stringify(w));
 assert.deepEqual(B.view(loaded,u.id).tip,first);
 loaded.watchlist=[];
 assert.deepEqual(B.view(loaded,u.id).tip,first);
});
test('Na een verhuur beoordeelt de club haar eerder besproken partnertip opnieuw',()=>{
 const {w,buyer,seller,p}=partner();
 J.changeEmployer(w,'c32',false,true);
 const desk=D.loanSearch42(w),lead=desk.recommend49(buyer,new Set());
 const other=w.teams.c19,outgoing=buyer.roster.find(a=>a.id==='puoh6zt-1');
 const contact=player=>({seen:new Set([player.id]),discussed:new Set([player.id]),
  pledged:new Set(),choices:[],held:0,heldPay:0,weeks:0});
 const options={...contact(p),tip49:lead},request=contact(outgoing);
 function bids(t,order){
  const v=R.view14(w,t);
  return desk.shortlist(t,v,R.recruitmentNeed(t,v),order);
 }
 const first=bids(buyer,options),second=bids(other,request);
 assert.equal(first[0].p,p);
 assert.equal(second[0].p,outgoing);
 assert.equal(L.matches42(w,[first,second])[0].p,outgoing);
 assert.equal(D.listedLoan49(w,seller,p),false);
 assert.equal(R.known42(w,buyer,p,seller),false);
 D.rent20(w,new Map([[buyer,options],[other,request]]));
 assert.equal(outgoing.loan?.owner,buyer.id);
 assert.ok(other.roster.includes(outgoing));
 assert.equal(p.loan?.owner,seller.id);
 assert.ok(buyer.roster.includes(p));
 assert.ok(!seller.roster.includes(p));
});
