import {oudeBeginstand} from './beginstand.mjs';
// Gebruik voor de twee vaste tegenvragen en de aankoop met promotiebeding de oorspronkelijke drie werknemers.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_player_dialogue:A,world_deals:D,world_career:C,world_market:M,world_prices:P,world_finance:F,core_players:Q}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',123);
const world=()=>structuredClone(sample);
const reload=w=>JSON.parse(JSON.stringify(w));
function own(i=0,w=world()){
 const t=w.teams.c0,p=t.roster[i];
 t.cash=500000;p.contract=1;
 const q=D.proposal(w,t,p,t,3,p.mood17.role);
 assert.ok(q.willing,q.reason);
 const ask=f=>D.negotiate20(w,t,p,q,f);
 return {w,t,p,q,ask};
}
test('Individuele voorstellen volgen het dienstverband en de club. Een andere indicatieve marktwaarde verandert geen bedrag.',()=>{
 const {w,t,p,q,ask}=own(),both={buyout:true,release:true};
 const base=ask(both),cost=P.clause28(p),v=Q.value(p);
 const x=base.options20;
 assert.equal(cost,Infinity);
 assert.ok(x.buyout>0&&x.dropPrice42>0);
 assert.equal(x.buyout,x.releasePrice28);
 p.market28=[0,0,.4];
 assert.notEqual(Q.value(p),v);
 assert.deepEqual(ask(both).options20,x);
 const short=D.negotiate20(w,t,p,{...q,years:2},both).options20;
 assert.notEqual(short.buyout,x.buyout);
 assert.notEqual(short.dropPrice42,x.dropPrice42);
 const high=ask({...both,releasePrice28:90000,dropPrice42:74000});
 const low=ask({...both,releasePrice28:1000,dropPrice42:900});
 // The player's private threshold moves even when both proposals
 // still round to the same €500 step. Test one on either side as well.
 assert.equal(p.name,'Jean Mbemba');
 assert.deepEqual([low.weekly,high.weekly],[21.5,21.5]);
 assert.deepEqual([low.minimum,high.minimum],[19.289,19.509]);
 const second=own(1);
 const a=second.ask({...both,releasePrice28:1000,dropPrice42:900});
 const b=second.ask({...both,releasePrice28:90000,dropPrice42:74000});
 assert.ok(a.minimum<b.minimum&&a.weekly<b.weekly);
 assert.deepEqual([a.weekly,b.weekly],[12.2,12.9]);
 // A general buyout of 1000 already gives the same right after relegation.
 assert.equal(ask({...both,releasePrice28:1000,dropPrice42:1200}).weekly,ask({buyout:true,releasePrice28:1000}).weekly);
 assert.equal(ask({release:true,dropPrice42:10}).options20.buyout,0);
 assert.ok(ask({release:true,dropPrice42:10}).weekly<ask({release:true,dropPrice42:100000}).weekly);
});
test('Hetzelfde tegenbod past in het gesprek van de manager en de AI. De speler kan de afkoop of de degradatieprijs terugonderhandelen.',()=>{
 for(const [i,key]of [[0,'dropPrice42'],[8,'releasePrice28']]){
  const {w,t,p,ask}=own(i,oudeBeginstand(123));
  const x=ask({buyout:true,release:true,releasePrice28:900000,dropPrice42:180000});
  const opening=D.euros17(.97*x.minimum);
  const computer=A.consult42(w,t,p,t.id,x,opening,'package');
  assert.equal(computer.phase,'counter');
  const a=A.respond(w,t,p,t.id,'offer',A.snapshot(x,opening),'package');
  assert.equal(a.phase,'counter');assert.deepEqual(a.counter,computer.counter);
  assert.ok(a.counter.flags[key]<x.options20[key]);
  assert.ok(A.changes(a.offer,a.counter).length);
  assert.ok(A.validate(reload(w)));
  const proposal=a.counter;
  assert.equal(A.respond(w,t,p,t.id,'offer',proposal,'package').phase,'agreed');
  const sign=f=>M.renew(w,p.id,proposal.years,proposal.role,proposal.weekly,f);
  assert.equal(sign({...proposal.flags,[key]:proposal.flags[key]+1}),false);
  assert.ok(sign(proposal.flags));
  assert.equal(p.terms20.buyout,proposal.flags.releasePrice28);
  assert.equal(p.terms20.dropPrice42,proposal.flags.dropPrice42);
  assert.ok(S.validWorld(reload(w)));
 }
});
test('Ondertekening en herladen bevriezen bedragen bij beide kopers. Ook bij herbeoordeling en een andere loonvraag.',()=>{
 for(const ai of [true,false]){
  const w=world(),t=w.teams.c8,s=w.teams.c1,p=s.roster.at(-1),price=P.askingPrice(w,s,p,0,t);
  t.cash=500000;
  const flags={release:true,buyout:true,extra:true};
  const proposal=D.aiDeal(w,t,p,s,price,0,flags,price,p,{});
  assert.ok(proposal);
  const x=proposal.options20;
  const recheck=()=>D.negotiate20(w,t,p,D.proposal(w,t,p,s,proposal.years,proposal.role),flags,price).options20;
  assert.deepEqual(recheck(),x);
  if(ai){
   t.board20.finance=1-t.board20.finance;p.market28=[0,0,.5];
   const q=D.proposal(w,t,p,s,proposal.years,proposal.role);
   const second=D.negotiate20(w,t,p,{...q,weekly:q.weekly*2},x);
   assert.deepEqual(second.options20,x);
   continue;
  }
  w.club=t.id;
  assert.ok(M.offer(w,s.id,p.id,price,proposal.years,0,proposal.role,proposal.weekly,flags));
  const o=w.offers[0];assert.ok(S.validWorld(reload(w)));
  assert.equal(o.flags.extra,x.extra);
  assert.equal(o.flags.releasePrice28,x.buyout);
  assert.equal(o.flags.dropPrice42,x.dropPrice42);
  t.board20.finance=1-t.board20.finance;
  assert.notEqual(recheck().buyout,x.buyout);
  w.day=o.due;M.settleOffers(w);
  assert.ok(t.roster.includes(p),o.reason17);
  assert.equal(p.terms20.buyout,x.buyout);assert.equal(p.terms20.dropPrice42,x.dropPrice42);
  assert.equal(w.globe20.bills.at(-1).amount,x.extra);
 }
});
test('Na degradatie geldt het getekende bedrag. Een ouder contract behoudt de oorspronkelijke afspraak op de dag van degradatie.',()=>{
 const w=world(),t=w.teams.c8,[recent,legacy,last]=t.roster;
 for(const p of [recent,legacy,last])p.contract=2;
 recent.terms20=D.options20(w,t,recent,{release:true,dropPrice42:321,buyout:true,releasePrice28:671});
 legacy.terms20={release:true};last.terms20={release:true,dropPrice42:221};last.contract=1;
 assert.ok(S.validWorld(reload(w)));
 assert.equal(P.clause28(recent),671);
 legacy.market28=[0,0,.3];recent.market28=[0,0,-.4];
 const price=Math.round(.75*Q.value(legacy));
 t.division=2;D.movement11(w,t,{division:1});
 assert.equal(P.clause28(recent),321);assert.equal(P.clause28(legacy),price);
 assert.equal(last.exit20,undefined);
 recent.market28[2]=.5;legacy.market28[2]=-.3;
 assert.equal(P.clause28(recent),321);assert.equal(P.clause28(legacy),price);
});
test('Promotiepremie aan de verkoper is een concrete voorwaarde, geen betaling bij ondertekening of onbeperkt prijsvoordeel.',()=>{
 for(const up of [false,true]){
  const w=world(),t=w.teams.c8,s=w.teams.c1,p=s.roster.at(-1);
  const assess=extra=>P.acceptance28(w,s,p,t,{flags:{extra}});
  const x=D.options20(w,t,p,{extra:188});
  assert.equal(x.extra,188);
  assert.ok(assess(188).min<assess(false).min);
  assert.equal(assess(true).min,assess(D.promotionOffer42(t,p)).min);
  assert.ok(assess(1000000000).min>1);
  D.spread20(w,t,s,p,1000,x);
  assert.equal(D.due20(w,t),0);
  assert.equal(w.globe20.bills[0].amount,188);
  if(up)t.division--;
  w.year++;w.day=1;
  assert.equal(D.due20(w,t),up?188:0);
  D.day20(w);D.day20(w);
  assert.equal(F.round9(s.flows.term20||0),up?188:0);
  assert.equal(w.globe20.bills.length,0);
 }
});
test('Ongeldige bedragen worden geweigerd in het gesprek, in een transferdossier en bij het laden.',()=>{
 const {w,t,p,ask}=own();
 const bad=[0,-1,.3,Infinity,NaN,'99',Number.MAX_SAFE_INTEGER];
 for(const n of bad){
  assert.equal(ask({release:true,dropPrice42:n}),null);
  assert.equal(ask({buyout:true,releasePrice28:n}),null);
  if(n!==0)assert.equal(ask({extra:n}),null);
 }
 assert.equal(ask({dropPrice42:12}),null);
 assert.equal(ask({releasePrice28:12}),null);
 assert.equal(ask({buyout:200,releasePrice28:120}),null);
 const proposal=ask({release:true,buyout:true});
 const z=A.snapshot(proposal,proposal.weekly);
 assert.ok(A.respond(w,t,p,t.id,'offer',z,'package'));
 t.playerTalk34[0].offer.flags.dropPrice42=-3;
 assert.equal(A.validate(w),false);delete t.playerTalk34;
 p.terms20={release:true,dropPrice42:1.9};
 assert.equal(S.validWorld(reload(w)),false);
 p.terms20={release:true,dropPrice42:0};
 assert.equal(S.validWorld(reload(w)),false);
});
test('Na een persoonlijke tegenvraag ligt ook een overgenomen voorstel vast in het biedingsdossier',()=>{
 const w=world(),{c0:t,c1:s}=w.teams,p=s.roster.at(-1);
 w.day=51;t.cash=50000; // Ook het latere tegenvoorstel blijft gedekt.
 const price=P.askingPrice(w,s,p,0,t);
 const q=D.negotiate20(w,t,p,D.proposal(w,t,p,s,3,D.fitRole(t,p)),{});
 assert.ok(M.offer(w,s.id,p.id,price,3,10,q.role,D.euros17(q.minimum*.93),{today14:true}));
 M.settleOffers(w);
 const o=w.offers.find(x=>x.id===p.id);
 assert.ok(o?.personal17);assert.equal(o.state,'counter');
 const flags={sign28:7,buyout:true,release:true};
 const z=D.negotiate20(w,t,p,D.proposal(w,t,p,s,2,q.role),flags,o.ask);
 const a=A.respond(w,t,p,s.id,'offer',A.snapshot(z,D.euros17(z.weekly*1.12)),'security');
 assert.equal(a.phase,'agreed');
 const other=D.negotiate20(w,t,p,D.proposal(w,t,p,s,2,q.role),a.offer.flags,o.ask*3);
 for(const key of ['releasePrice28','dropPrice42'])assert.equal(other.options20[key],a.offer.flags[key]);
 assert.ok(M.improve29(w,p.id,Math.round(a.offer.weekly*1000),{...a.offer,flags}));
 for(const key of ['releasePrice28','dropPrice42']){
  assert.ok(a.offer.flags[key]>0);
  assert.equal(o.flags[key],a.offer.flags[key]);
  assert.equal(M.agreement14(w,p).options20[key],a.offer.flags[key]);
 }
 assert.ok(S.validWorld(reload(w)));
});

test('Een uitgestelde aankoop houdt het promotierisico zichtbaar van handtekening tot betaling of annulering',()=>{
 for(const controlled of [true,false]){
  const w=oudeBeginstand(123),b=w.teams.c8,s=w.teams.c0,p=s.roster[7];
  w.club=controlled?b.id:"c3";
  b.cash=500000;w.day=51;
  const amount=256,price=P.askingPrice(w,s,p,0,b);
  const x=D.aiDeal(w,b,p,s,price,0,{extra:amount},price,p,{});
  assert.ok(x);
  assert.ok(M.schedule14(w,b,s,p,price,x,0));
  const copy=reload(w),t=copy.teams[b.id];
  const plain=reload(copy);
  plain.forward14[0].options20.extra=0;
  const subject=plain.teams.c2.roster.at(-1);
  const second={fee:10,weekly:3,years:2,options20:{extra:229}};
  const next=F.commitment42(copy,t,copy.teams.c2.roster.at(-1),second);
  const baseline=F.commitment42(plain,plain.teams[t.id],subject,second);
  assert.equal(next.rows[1].conditional-baseline.rows[1].conditional,amount);
  assert.equal(next.rows[1].conditional-F.commitment42(copy,t).rows[1].conditional,229);
  assert.deepEqual(next.rows.map(r=>[r.cash,r.instalments]),baseline.rows.map(r=>[r.cash,r.instalments]));
  assert.equal(next.reserved,baseline.reserved);
  assert.equal(F.balance9(copy,t).optional,amount);
  assert.equal(F.balance9(copy,copy.teams[s.id]).claim,0);
  assert.equal(D.due20(copy,t),0);
  M.cancelClub14(w,s);
  assert.equal(F.balance9(w,b).optional,0);
  assert.equal(b.cash,500000);
  copy.day=164;M.processForward14(copy);M.processForward14(copy);
  assert.equal(copy.forward14.length,0);
  assert.equal(copy.globe20.bills.filter(row=>row.to===t.id).length,1);
  assert.equal(F.balance9(copy,t).optional,amount);
  assert.equal(D.due20(copy,t),0);
  copy.year++;copy.day=1;
  if(controlled)t.division--;
  assert.equal(D.due20(copy,t),controlled?amount:0);
  assert.equal(F.balance9(copy,t).optional,0);
  D.day20(copy);
  assert.equal(copy.teams[s.id].flows.term20||0,controlled?amount:0);
  assert.equal(D.due20(copy,t),0);
 }
});
