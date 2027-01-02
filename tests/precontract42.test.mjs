import {oudeBeginstand} from './beginstand.mjs';
// Houd voor de vergelijking tussen €10.000 en €30.000 de historische loonlijst aan.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_player_dialogue:A,world_career:C,world_licence:V,world_market:M,world_deals:D,world_abroad:B,world_finance:F,world_loans:L}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const original=C.createWorld('c0',23901);
const fixture=(historical=false)=>{
 const w=historical?oudeBeginstand(23901):structuredClone(original);w.day=86;
 const s=w.teams.c0,t=w.teams.c35,p=s.roster.find(a=>a.id==='p11iec7e-1');
 assert.equal(p.contract,historical?1:3);
 if(!historical)p.contract=1;
 assert.equal(p.contract,1);
 return {w,s,t,p};
};
function offer(w,t,p,extra=0){
 const q=B.contract42(w,t,null,p,3);
 assert.ok(q.willing,q.reason);
 return {role:q.role,years:q.years,weekly:F.round9(q.weekly+extra),sign:q.fee};
}
const copy=w=>JSON.parse(JSON.stringify(w));
test('Het laatste halve loonjaar geldt voor alle profs, inclusief de oude kalender',()=>{
 const {w,s,t,p}=fixture();
 for(const [long,first,last]of [[false,86,172],[true,160,320]]){
  w.long16=long;
  for(const [date,flag]of [[first-1,false],[first,true],[last,true],[last+1,false]]){
   w.day=date;assert.equal(M.preOpen42(w,p),flag);
  }
  w.day=first;
  for(const diff of [{contract:2},{coverSlot:0},{loan:{}},{young42:true}])assert.equal(M.preOpen42(w,{...p,...diff}),false);
  assert.equal(M.preOpen42({...w,finished:true},p),false);
  assert.equal(M.preOpen42({...w,custom:[]},p),false);
 }
 w.long16=false;w.day=86;
 const bid=offer(w,t,p);
 for(const diff of [{loan:true},{fee:1},{weekly:NaN},{sign:-1},{years:0},{role:8},{weekly:1.9999},{weekly:.001}]){
  assert.ok(M.preBid42(w,t,s,p,{...bid,...diff}).reason);
 }
 assert.equal(M.preBid42(w,t,{...s},p,bid).deal,undefined);
 assert.ok(M.preBid42(w,t,t,p,bid).reason);
 assert.ok(M.preBid42(w,t,s,{...p},bid).reason);
 p.terms20=D.options20(w,s,p,{extend:true});
 assert.match(M.preBid42(w,t,s,p,bid).reason,/optie/);
 assert.equal(w.preBids42?.length||0,0);
});
test('Na ondertekening behoudt de oude club de speler, de premie is betaald en het nieuwe loon nog niet',()=>{
 const {w,s,t,p}=fixture(),old=p.week17,bid=offer(w,t,p);
 const cash=t.cash,prior=s.cash,places=L.availablePlaces(w,t),fees=t.flows?.fees||0;
 const reply=M.preBid42(w,t,s,p,bid);
 assert.equal(reply.reason,'');
 assert.equal(w.preBids42.length,1);assert.equal(cash,t.cash);
 assert.equal(S.validWorld(copy(w)),true);
 const invalid=copy(w);invalid.preBids42.push({...invalid.preBids42[0]});
 assert.equal(S.validWorld(invalid),false);
 w.day=reply.due;M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.equal(x.to,t.id);assert.equal(x.fee,0);
 assert.equal(M.summers42(w,t).weekly,bid.weekly);
 assert.equal(L.availablePlaces(w,t),places-1);
 assert.equal(M.commitments14(w,t).weekly,0);
 assert.equal(prior,s.cash);assert.equal(F.round9(cash-t.cash),bid.sign);
 assert.equal(t.flows.fees-fees,bid.sign);
 assert.equal(w.preBids42.length,0);assert.equal(s.roster.includes(p),true);
 assert.equal(t.roster.includes(p),false);assert.equal(p.week17,old);assert.equal(p.contract,1);
 assert.equal(D.canRelease11(w,s,p),false);assert.equal(M.renew(w,p.id,4),false);
 assert.ok(M.preBid42(w,t,s,p,bid).reason);
 const after=copy(w);
 assert.ok(S.validWorld(after));assert.deepEqual(M.agreement14(after,p.id),copy(x));
 // A legally binding move must survive reloading and a higher renewal offer.
 const employer=after.teams[s.id],current=employer.roster.find(o=>o.id===p.id);
 assert.equal(A.canDiscuss49(after,current),false);
 for(const years of [2,3,4]){
  assert.equal(M.renewalTerms(after,p.id,years,bid.role,bid.weekly*2),null);
  assert.equal(M.renew(after,p.id,years,bid.role,bid.weekly*2),false);
 }
 assert.equal(employer.cash,prior);
 assert.deepEqual(M.agreement14(after,p.id),copy(x));
 for(const diff of [{day:85},{year:w.year+1},{fee:1},{years:-1},{id:'missing'},{from:t.id},{start:164},{weekly:-1},{name:'vervalst'}]){
  after.summer42[0]={...x,...diff};assert.equal(S.validWorld(after),false,JSON.stringify(diff));
 }
 after.summer42=[x,x];assert.equal(S.validWorld(after),false);
 w.day=164;M.processForward14(w);assert.ok(s.roster.includes(p));
 // Contract expiry is isolated from the real, full-season calendar test.
 p.injuredUntil=26;p.prior20={club:s.id,wage:p.week17,year:w.year};
 s.roster.splice(s.roster.indexOf(p),1);delete p.mood17;delete p.week17;
 w.free.push(p);p.contract=0;w.year++;w.day=0;
 const saldo=t.cash;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.equal(t.roster.filter(o=>o.id===p.id).length,1);
 assert.equal(t.cash,saldo);assert.equal(w.free.includes(p),false);
 assert.equal(p.week17,bid.weekly);assert.equal(p.contract,3);assert.equal(p.injuredUntil,26);
 assert.equal(M.agreement14(w,p),null);assert.equal(L.availablePlaces(w,t),places-1);
 assert.equal(w.deals.filter(d=>d.id===p.id).length,1);
});
test('Bedenktijd wordt nooit verlengd met een herhaald bod. Intrekken en onvoldoende kas kunnen de keuze veranderen',()=>{
 for(const mode of ['vergelijk','weg','kas']){
  const {w,s,t,p}=fixture(),a=w.teams.c102;
  a.cash=60000; // Ook de tweede club kan zijn aanbieding aanvankelijk dragen.
  const proposal=offer(w,a,p,4);
  const x=M.preBid42(w,t,s,p,offer(w,t,p));
  assert.equal(M.preBid42(w,a,s,p,proposal).due,x.due);
  assert.equal(M.preBid42(w,a,s,p,proposal).due,x.due);
  assert.equal(w.preBids42.length,2);
  assert.ok(S.validWorld(copy(w)));
  assert.equal(M.preDrop42(w,s,p.id),false);
  if(mode==='weg')assert.equal(M.preDrop42(w,a,p.id),true);
  if(mode==='kas')a.cash=0;
  w.day=x.due;M.resolvePre42(w);
  assert.equal(M.agreement14(w,p).to,mode==='vergelijk'?a.id:t.id);
  assert.equal(w.summer42.length,1);
 }
});
test('Een beter contract bij de huidige werkgever kan een openstaand aanbod verslaan',()=>{
 const {w,s,t,p}=fixture(true);const initial=t.cash;
 const proposal=offer(w,t,p,4);
 assert.ok(M.preBid42(w,t,s,p,proposal).deal);
 assert.match(M.renewalTerms(w,p.id,3,7,10).reason,/ander aanbod/);
 const reply=M.renewalTerms(w,p.id,3,7,30);
 assert.ok(reply.accept&&reply.affordable,reply.reason);
 assert.equal(M.renew(w,p.id,3,7,30),true);
 M.resolvePre42(w);assert.equal(M.agreement14(w,p),null);
 assert.equal(w.preBids42.length,0);assert.equal(t.cash,initial);assert.equal(p.contract,3);
});
test('Een extern bod en een binnenlands bod krijgen dezelfde beslisdag en eindcontrole',()=>{
 const {w,s,t,p}=fixture();w.day=172;
 const other=B.employer42(w,'extGER'),balance=other.cash;
 const first=M.preBid42(w,t,s,p,offer(w,t,p)),off=offer(w,other,p,3);
 const second=M.preBid42(w,other,s,p,off);
 assert.equal(first.due,172);assert.equal(second.due,172);
 M.resolvePre42(w);assert.equal(M.agreement14(w,p).to,other.id);
 assert.ok(S.validWorld(copy(w)));
 assert.equal(F.round9(balance-other.cash),off.sign);
 w.finished=true;assert.ok(S.validWorld(copy(w)));
 M.endPre42(w,s);assert.equal(M.agreement14(w,p).to,other.id);
 M.endPre42(w,other);assert.equal(M.agreement14(w,p),null);
 assert.equal(F.round9(balance-other.cash),off.sign);
});
test('Failliete oude club kan een getekende afspraak niet opzeggen. Alleen met een bewijs van vrijgave is de tussenstand geldig',()=>{
 const {w,s,t,p}=fixture(),bid=offer(w,t,p);
 const balance=t.cash,reply=M.preBid42(w,t,s,p,bid);
 w.day=reply.due;M.resolvePre42(w);
 const pact=copy(M.agreement14(w,p));
 s.cash=-1e7;
 for(w.day=91;w.day<=105;w.day+=7)V.distress22(w);
 w.day=105;
 assert.ok(s.insolvent22);assert.ok(w.free.includes(p));
 assert.deepEqual(copy(M.agreement14(w,p)),pact);
 assert.equal(t.cash,balance-bid.sign);
 assert.equal(M.summers42(w,t).weekly,bid.weekly);
 assert.ok(S.validWorld(copy(w)));
 for(const field of ['club','year','exit42']){
  const broken=copy(w);
  delete broken.free.find(x=>x.id===p.id).prior20[field];
  assert.ok(!S.validWorld(broken),field);
 }
 const broken=copy(w);
 broken.estates22[0].released11=[];
 assert.ok(!S.validWorld(broken));
 const another=B.employer42(w,'extGER'),d={weekly:1,fee:0,years:1,role:2,willing:true};
 assert.ok(!B.signFree42(w,another,p,d));
 assert.ok(!M.tender28(w,{buyer:'c2',owner:'free',id:p.id,year:w.year,until:w.day,fee:0,deal:d}));
 w.year++;w.day=0;
 M.arrivePre42(w);M.arrivePre42(w);
 assert.equal(t.roster.filter(x=>x.id===p.id).length,1);assert.equal(p.week17,bid.weekly);
 assert.equal(t.cash,balance-bid.sign);assert.ok(!w.free.includes(p));
});
