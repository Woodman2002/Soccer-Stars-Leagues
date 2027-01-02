import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_deals:D,world_market:M,world_prices:P,world_finance:F,core_players:Q}=await engine();

// Aan de vraagzijde is budget bewust niet het obstakel. Dezelfde vierdeklasser
// mag de koopsom voldoen en hetzelfde salaris aanbieden in ieder experiment.
function probe(id,rating){
 const w=oudeBeginstand(23901),t=w.teams.c24,s=w.teams.c0,p=s.roster.find(a=>a.id===id);
 w.club=t.id;t.cash=500000;
 for(const k of Object.keys(Q.attributes))p[k]=rating;
 p.age=24;p.available20=w.year;p.contract=1;
 Object.assign(p.mood17,{state:3,request:'Transfer'});
 assert.equal(Q.quality(t),50);assert.equal(t.division,3);
 assert.equal(Q.overall(p),rating);
 return {w,s,t,p};
}
test('13-03/16 · Een ontevreden 65 en 90 bij een vierdeklasser van 50, geld, vier seizoenen en een sterrol',()=>{
 for(const [rating,weekly,accept] of [[65,7,'p11iec7e-1'],[90,125,'p104gbqj-6']]){
  for(const id of ['p11sdxwd-0',accept]){
   const {w,s,t,p}=probe(id,rating);
   const deal=D.proposal(w,t,p,s,4,7),price=P.askingPrice(w,s,p,0,t);
   assert.ok(weekly>deal.weekly);
   assert.ok(D.sellerOpen11(w,s,p,t));
   assert.ok(M.permitBid11(w,t,price,deal.fee,weekly).ok);
   const old=[t.cash,s.cash,p.week17,p.contract,w.moves];
   assert.equal(M.offer(w,s.id,p.id,price,4,0,7,weekly,{today14:true}),id===accept);
   M.settleOffers(w);M.settleOffers(w);
   if(id!==accept){
    assert.equal(deal.willing,false);assert.match(deal.reason,/competitieniveau/);
    assert.deepEqual([t.cash,s.cash,p.week17,p.contract,w.moves],old);
    assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
   }else{
    assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
    assert.equal(D.roles17[p.mood17.role],'Sterspeler');
    assert.equal(p.week17,weekly);assert.equal(p.contract,4);
    assert.equal(t.cash,F.round9(old[0]-price-deal.fee));
    assert.equal(w.moves,old[4]+1);
   }
  }
 }
});

test('13-02/16 · Eén wijziging tegelijk bij dezelfde speler en verder dezelfde contractvoorwaarden',()=>{
 const base=probe('p11iec7e-1',65);
 function score(change=()=>{}){
  const copy=structuredClone(base);
  const {w,s,t,p}=copy,pkg={years:4,role:7};
  change(copy,pkg);
  const q=D.proposal(w,t,p,s,pkg.years,pkg.role);
  return [q.willing,q.weekly,q.fee,q.diff,q.loyal,q.access42,D.persona20(p).minutes];
 }
 const before=score();
 const cases=[
  ['Land',({p})=>p.nat='NED'],
  ['Leeftijd',({p})=>p.age=33],
  ['Clubbinding',({p})=>p.rel21.link=18],
  ['Vorm',({p})=>p.life20.form=2],
  ['Trainer',({t})=>t.manager=30],
  ['Zekerheid',(_,pkg)=>pkg.years=1],
  ['Betaalachterstand',({t})=>t.playerDue11=500],
  ['Europees ticket',({w,t})=>w.entries=[[t.id],[],[]]],
  ['Interlandoptredens',({p})=>p.caps15=14],
  ['International met speeltijd',({p})=>p.life20.countryMin21=870],
  ['Andere rol',(_,pkg)=>pkg.role=3],
  ['Concurrentie',({t})=>{for(const r of t.roster.slice(0,5))for(const k of Object.keys(Q.attributes))r[k]=83}],
  ['Trainingsniveau',({t})=>t.facilities.training=9],
 ];
 for(const [name,change] of cases){
  const result=score(change);
  console.log(name,...result);
  assert.notDeepEqual(result,before,name);
  assert.deepEqual(score(),before);
 }
});

test('13-21 · Negen geldige voorcontracten, een verbeterd pakket en de kans dat een gegadigde afhaakt',()=>{
 function run(reverse,revise,withdraw=false){
  const w=oudeBeginstand(23901),s=w.teams.c0,p=s.roster[1];w.day=87;
  const ids=['c1','c2','c3','c4','c34','c35','c36','c37','c38'];
  const b=w.teams.c38,cash=b.cash;
  const bid={weekly:18,sign:15,years:2,role:5},better={weekly:17,sign:560,years:4,role:7};
  if(reverse)ids.reverse();
  for(const id of ids){
   const o=M.preBid42(w,w.teams[id],s,p,bid);
   assert.ok(o.deal,id+' '+o.reason);assert.equal(o.due,88);
  }
  assert.equal(M.preAlternatives42(w,p).length,9);
  if(revise){
   const o=M.preBid42(w,b,s,p,better);
   assert.ok(o.deal);assert.equal(o.due,88);
   assert.equal(M.preAlternatives42(w,p).length,9);
   assert.equal(M.preAlternatives42(w,p)[0].buyer,b);
  }
  assert.ok(!M.agreement14(w,p));assert.equal(b.cash,cash);
  if(withdraw)M.preDrop42(w,b,p.id);
  w.day=88;
  const choice=M.resolvePre42(w).get(p.id);
  assert.equal(choice.valid,withdraw?8:9);
  const signed=M.agreement14(w,p);
  assert.equal(choice.choice,'move');
  assert.equal(signed.to,choice.best);
  assert.equal(s.roster.includes(p),true);
  assert.equal(b.cash,F.round9(cash-(signed.to===b.id?signed.signing:0)));
  const before=b.cash;
  M.resolvePre42(w);
  assert.equal(b.cash,before);
  return [signed.to,signed.weekly,signed.signing,signed.years,signed.role];
 }
 const result=run(false,true);
 assert.deepEqual(result,['c38',17,560,4,7]);
 assert.deepEqual(run(true,true),result);
 assert.notEqual(run(false,false)[0],result[0]);
 assert.notEqual(run(false,true,true)[0],result[0]);
});

test('13-20 · Na degradatie wil de dragende speler weg en juist een blijver wordt verkocht voor achterstallig loon',()=>{
 const w=oudeBeginstand(23901),s=w.teams.c4,t=w.teams.c0;
 s.division=1;D.movement11(w,s,{division:0});
 const important=s.roster.find(p=>p.mood17.request==='Transfer'&&p.mood17.role>=5);
 assert.ok(important);
 assert.equal(important.mood17.departure42.status,'open');
 assert.equal(D.proposal(w,s,important,s,4).willing,false);
 const available=s.roster.filter(p=>p.mood17.request!=='Transfer'&&D.proposal(w,s,p,s,4).willing);
 assert.ok(available.length>0);
 const fresh=structuredClone(w),club=fresh.teams.c4,back=club.roster.find(p=>p.id===important.id);
 fresh.year++;club.division=0;D.movement11(fresh,club,{division:1});
 assert.notEqual(back.mood17.request,'Transfer');
 assert.equal(back.mood17.departure42.status,'closed');
 s.cash=-300;s.playerDue11=180;
 assert.ok(D.recoverySale11(w,s));
 D.listForRecovery11(w,s);
 const p=available.find(p=>p.available20===w.year);
 assert.ok(p&&!p.mood17.request);
 assert.equal(s.cash,-300);assert.equal(s.playerDue11,180);
 const price=P.askingPrice(w,s,p,0,t)+150;
 assert.ok(M.offer(w,s.id,p.id,price,3,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);w.day=1;M.settleOffers(w);
 assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
 assert.equal(s.cash,price-480);assert.equal(s.playerDue11,0);assert.equal(s.flows.playerPaid11,180);
 assert.equal(D.recoverySale11(w,s),false);
 assert.ok(s.roster.includes(important));
});

test('13-16 · Woonland van familie, geliefde competitie en bewezen niveau staan los van paspoort en vorm',()=>{
 for(const rating of [65,64]){
  const {w,t,s,p}=probe('p11iec7e-1',rating);
  const away=Object.values(w.teams).find(x=>x.country==='Duitsland');
  assert.notEqual(p.nat,'NED');
  // Identieke vroegere rol en speelminuten, alleen het land wisselt.
  const year=[w.year-1,away.id,rating,14,1260,0,0,0,0];
  p.life20.years=[year];
  const ask=()=>D.proposal(w,t,p,s,4,7);
  const q=ask();
  assert.equal(q.preference49,'GER');
  assert.equal(q.family49,undefined);
  assert.equal(q.self49,0);
  const start=structuredClone(p);
  p.origin42={code:'NED',family49:'NED'};
  const family=ask();
  assert.equal(family.family49,'NED');
  assert.ok(family.diff<q.diff&&family.minimum<q.minimum);
  delete p.origin42.family49;
  assert.deepEqual(ask(),q,'opleiding alleen bewijst geen verhuizing met familie');
  delete p.origin42;
  year[1]=s.id;
  const preferred=ask();
  assert.equal(preferred.preference49,'NED');
  assert.ok(preferred.diff<q.diff&&preferred.minimum<q.minimum);
  year[1]=away.id;
  year[2]=76;
  const confident=ask();
  assert.ok(confident.self49>0&&confident.diff>q.diff&&confident.minimum>q.minimum);
  // Compare both the reservation price and the quoted negotiation step.
  // At 65 the lower bound changes without rounding the opening demand down.
  assert.deepEqual([q.weekly,family.weekly,preferred.weekly,confident.weekly],
   rating===65?[4.55,4.55,4.55,4.6]:[4.05,4,4,4.05]);
  year[2]=rating;
  assert.deepEqual(p,start);
  assert.deepEqual(ask(),q);
  year[4]=0;year[2]=88;
  const unused=ask();
  assert.equal(unused.preference49,undefined);
  assert.equal(unused.self49,0);
 }
});
