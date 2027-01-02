import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_market:M,world_deals:D,world_abroad:B,world_prices:P,world_incoming:I,
 world_finance:F,world_storage:S,world_licence:V,world_recruitment:R,core_players:Q}=await engine('ui/game.js','ui/career.js');
const exit=M.separation;
const original=oudeBeginstand(23901);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function caseAt(day=0,name='Milan Hoekstra'){
 const w=structuredClone(original),t=w.teams.c0,p=t.roster.find(x=>x.name===name);
 assert.ok(p);
 w.day=day;
 p.mood17.request='Transfer';
 return {w,t,p};
}
test('13-10 · De vertrekwens is geen opzegging. Een vaste kracht kan zelfs de hele resterende loonsom weigeren',()=>{
 const {w,t,p}=caseAt(56,'Bradley Dupont');
 const before=JSON.stringify(w);
 const refused=exit.quote(w,t,p,52*Q.wage(p)*p.contract);
 assert.equal(refused.open,false);
 assert.match(refused.reason,/baan/);
 assert.equal(exit.accept(w,refused),false);
 assert.equal(JSON.stringify(w)===before,true);
 assert.equal(p.mood17.request,'Transfer');
 assert.ok(t.roster.includes(p)&&!w.free.includes(p));
});
test('13-10 · Profiel en waargemaakte rol tellen. Bedragen blijven vrij tot op één euro',()=>{
 const {w,t,p}=caseAt();
 const q=exit.quote(w,t,p);
 assert.ok(q.ok&&q.ask>0&&q.ask<q.remaining);
 assert.ok(q.share<.1&&q.unhappy);
 for(const fee of [-1,0,NaN,null,Infinity,Number.MAX_SAFE_INTEGER,.0001,F.round9(q.ask-.001)]){
  const failed=exit.quote(w,t,p,fee);
  assert.equal(failed.ok,false);
  assert.equal(exit.accept(w,failed),false);
 }
 const plus=exit.quote(w,t,p,F.round9(q.ask+.001));
 assert.ok(plus.ok&&plus.fee>plus.ask);
 p.mood17.role=7;p.mood17.recent=Array(8).fill(0);
 const worse=exit.quote(w,t,p);
 assert.ok(worse.ask<q.ask);
 assert.equal(exit.accept(w,q),false,'een andere rol vereist een nieuwe bevestiging');
 assert.equal(t.roster.includes(p),true);
 assert.equal(exit.consider(w,t,p),false,'de club besluit zelf');
 assert.equal(exit.accept(w,worse),true);
 assert.equal(exit.accept(w,worse),false);
 assert.equal(w.free.filter(x=>x.id===p.id).length,1);
});
test('13-10, 13-12 · Alleen op het juiste loket, met actuele kas, dag, contract en bevoegdheid',()=>{
 const {w,t,p}=caseAt(47);
 const q=exit.quote(w,t,p);
 assert.ok(q.ok);
 const cash=t.cash;
 t.cash+=10;assert.equal(exit.accept(w,q),false);
 t.cash=cash;w.day++;assert.equal(exit.accept(w,q),false);
 w.day--;w.club='c1';assert.equal(exit.accept(w,q),false);
 w.unemployed20=true;w.club='c0';assert.equal(exit.accept(w,q),false);
 w.owner21={active:t.id};
 const office=D.office42(w,t);
 assert.notEqual(office,w);
 const owned=exit.quote(office,t,p);
 assert.equal(owned.fee,q.fee);
 const before=w.teams.c1.cash;
 assert.ok(exit.accept(office,owned));
 assert.equal(t.cash,F.round9(cash-q.fee));
 assert.equal(w.teams.c1.cash,before);
 assert.equal(w.free.at(-1),p);
 assert.equal(w.unemployed20,true);
 assert.equal(exit.accept(office,owned),false);
});
test('13-10, 13-12 · Betaald loon blijft betaald, verdiend loon valt op de gewone loonronde. Geen fictieve transferopbrengst of vrijval van eerdere termijnen',async()=>{
 const {w,t,p}=caseAt(55);
 const other=w.teams.c1;
 const portion=D.portion11(w),part=16/52;
 assert.ok(part<portion);
 F.accruePlayers11(w,t,part);
 F.settlePlayers11(w,t);
 const earned=F.playerCost11(w,t,portion).payroll;
 const paid=t.flows.playerPaid11;
 assert.ok(paid>0&&earned>paid);
 const term={year:w.year+1,day:1,to:t.id,from:other.id,amount:130,name:p.name};
 w.globe20.bills.push(term,{...term,amount:750,conditional:true,base:t.division});
 p.sellOn={club:other.id,holder:t.id,price:250,percent:10};
 w.saleListings={[p.id]:{owner:t.id,season:w.year,ask:0}};
 w.follow28={[p.id]:{c1:75}};
 const bills=structuredClone(w.globe20.bills),cash=t.cash,prior=other.cash;
 const before=Q.wage(p),fees=t.flows.fees||0,starts=p.starts,moves=w.moves;
 const q=exit.quote(w,t,p);
 assert.ok(q.ok&&q.fee>0);
 assert.equal(q.reserved,130);
 assert.ok(!M.windowOpen(w,t.id)&&M.windowOpen(w,'free'));
 assert.ok(exit.accept(w,q));
 assert.equal(t.cash,F.round9(cash-q.fee));
 assert.equal(F.round9(t.flows.fees-fees),q.fee);
 assert.equal(other.cash,prior);
 assert.equal(w.moves,moves);
 assert.deepEqual(w.globe20.bills,bills);
 assert.equal(F.playerCost11(w,t,portion).payroll,earned);
 assert.equal(t.flows.playerPaid11,paid);
 assert.deepEqual(F.shortTerm42(w,t),q.pay);
 assert.ok(q.pay.players<=q.before.players);
 assert.equal(p.starts,starts);
 assert.equal(p.prior20.wage,before);
 assert.equal(p.prior20.exit42,'mutual');
 assert.equal(p.prior20.day,w.day);
 for(const k of ['mood17','week17','sellOn','terms20','role42'])assert.equal(p[k],undefined,k);
 assert.ok(!w.saleListings[p.id]&&!w.follow28[p.id]);
 assert.equal(p.life20.events.at(-1)[2],'Contract ontbonden');
 assert.equal(p.life20.events.at(-1)[4],q.fee);
 const restored=await restore(w),club=restored.teams.c0;
 assert.equal(S.validWorld(restored),true);
 assert.equal(exit.accept(restored,q),false);
 assert.equal(restored.free.filter(x=>x.id===p.id).length,1);
 assert.deepEqual(restored.globe20.bills,bills);
 const now=club.cash;
 F.accruePlayers11(restored,club,portion);
 F.settlePlayers11(restored,club);
 assert.equal(club.cash,F.round9(now-(earned-paid)));
 const balance=club.cash;
 F.accruePlayers11(restored,club,portion);
 F.settlePlayers11(restored,club);
 assert.equal(club.cash,balance);
});
test('13-10 · Verboden, reserveringen, achterstallige schuld en nul euro. Vertrek onder toezicht schept geen recht op een vervanger',()=>{
 const {w,t,p}=caseAt(56);
 const q=exit.quote(w,t,p);
 assert.ok(q.ok&&q.ask>0);
 w.globe20.bills.push({year:w.year+1,day:1,to:t.id,from:'c1',amount:135,name:p.name});
 t.cash=F.round9(q.ask+134.999);
 assert.match(exit.quote(w,t,p).reason,/kas/);
 t.cash=F.round9(q.ask+135);
 assert.ok(exit.quote(w,t,p).ok);
 t.cash+=1000;t.playerDue11=.001;
 assert.equal(exit.quote(w,t,p).ok,false);
 delete t.playerDue11;
 t.licence={year:w.year,ban:true};delete t.watch11;
 assert.ok(V.banned(t,w.year));
 assert.equal(exit.quote(w,t,p).ok,false);
 p.mood17.role=7;p.mood17.recent=Array(8).fill(0);p.mood17.state=3;
 const noCost=exit.quote(w,t,p);
 assert.equal(noCost.ask,0);
 assert.ok(noCost.ok);
 const cash=t.cash;
 assert.ok(exit.accept(w,noCost));
 assert.equal(t.cash,cash);
 assert.equal(V.permit11(w,t,'transfer',0,0).ok,false);
});
test('13-10 · Bindend voorcontract, reeds betaalde premie, verhuur, noodinvaller en faillissement worden gerespecteerd',()=>{
 const {w,t,p}=caseAt(86,'Bradley Dupont');
 delete p.mood17.request;
 const buyer=w.teams.c35,before=buyer.cash;
 const d=B.contract42(w,buyer,null,p,3);
 const bid=M.preBid42(w,buyer,t,p,{role:d.role,weekly:d.weekly,sign:d.fee,years:3});
 assert.ok(!bid.reason,bid.reason);
 w.day=bid.due;M.resolvePre42(w);
 const a=M.agreement14(w,p);
 assert.ok(a?.to===buyer.id);
 assert.equal(F.round9(before-buyer.cash),d.fee);
 assert.match(exit.quote(w,t,p).reason,/bindende/);
 assert.equal(M.agreement14(w,p),a);
 for(const patch of [{loan:{owner:'c1'}},{coverSlot:0},{contract:0}]){
  const {w,t,p}=caseAt();
  Object.assign(p,patch);assert.equal(exit.quote(w,t,p).ok,false);
 }
 for(const change of [({t})=>t.insolvent22=true,({w})=>w.custom=true,({w})=>w.finished=true]){
  const x=caseAt();
  change(x);assert.equal(exit.quote(x.w,x.t,x.p).ok,false);
 }
});
test('13-07, 13-10 · Een voorgeschreven vertrekbedrag is geen opzeggingsrecht. Een cluboptie werkt één keer onder de getekende voorwaarden',()=>{
 const {w,t,p}=caseAt();
 const cash=t.cash,weekly=Q.wage(p),start=p.contract;
 p.terms20={...D.options20(w,t,p,{}),extend:true,buyout:1500,release:true,dropPrice42:950};
 assert.equal(P.clause28(p),1500);
 p.exit20=950;
 assert.equal(P.clause28(p),950);
 assert.equal(t.roster.includes(p),true);
 assert.ok(M.extendOption(w,t,p,{}));
 assert.equal(p.contract,start+1);
 assert.equal(M.extendOption(w,t,p,{}),false);
 assert.equal(t.cash,cash);assert.equal(Q.wage(p),weekly);
 assert.equal(p.mood17.request,'Transfer');
});
test('13-10 · De speler laat een uitzonderlijk hoog salaris of een lange blessure meewegen',()=>{
 const {w,t,p}=caseAt(55);
 const pay=exit.quote(w,t,p);
 assert.ok(pay.ok&&pay.ask<pay.remaining);
 p.week17*=3;
 const costly=exit.quote(w,t,p);
 assert.ok(costly.ask/costly.remaining>pay.ask/pay.remaining);
 p.injuredUntil=w.day+60;
 const injured=exit.quote(w,t,p);
 assert.ok(injured.ask>costly.ask);
 assert.equal(exit.accept(w,costly),false);
});
test('13-10 · Ontbinding beëindigt training, aanbieding en open belangstelling zonder kosten terug te boeken of een privévergoeding te publiceren',()=>{
 const {w,t,p}=caseAt();
 const buyer=w.teams.c35;
 const training={id:p.id,club:t.id};
 w.training=training;
 t.flows.fees=8;
 I.submit28(w,buyer,{p,seller:t,deal:D.proposal(w,buyer,p,t,2),fee:114});
 assert.ok(I.all28(w).some(x=>x.id===p.id));
 const q=exit.quote(w,t,p);
 assert.ok(q.fee>0);
 assert.ok(exit.accept(w,q));
 assert.equal(w.training,null);
 assert.equal(I.all28(w).length,0);
 assert.equal(w.bidLog[0].state,'Ontbinding');
 assert.equal(F.round9(t.flows.fees),F.round9(q.fee+8));
 assert.ok(!w.globe20.news[0][3].includes(F.cash(q.fee)));
 assert.ok(w.news[0].msg.includes(F.cash(q.fee)));
 assert.equal(S.validWorld(w),true);
});
test('13-10 · Het bestuur beslist afzonderlijk. Geen automatische plaatsing, behoud bij een open bod of een ontbrekend vijftal en gelijke vertrekvergoeding voor beide loketten',()=>{
 function offered(){
  const w=structuredClone(original),t=w.teams.c113,p=t.roster.find(x=>x.id==='peliwan-7');
  w.day=95;p.mood17.request='Transfer';p.mood17.state=3;
  p.available20=w.year;p.recovery43={year:w.year,day:0,club:t.id};
  return {w,t,p};
 }
 const {w,t,p}=offered(),q=exit.quote(w,t,p);
 assert.ok(q.ok&&q.fee>0&&q.fee<q.remaining);
 assert.equal(exit.accept(w,q),false,'een trainer bij een andere club is niet bevoegd');
 for(const change of [
  ({w,t})=>w.owner21={active:t.id},
  ({w,p})=>p.recovery43.day=w.day,
  ({w,p})=>w.preBids42=[{id:p.id}],
  ({w,p})=>w.crossBids42=[{id:p.id,due:100}],
  ({w,p})=>w.offers=[{id:p.id,bid:100,state:'pending'}],
  ({t,p})=>t.roster=[...t.roster.slice(0,4),p],
  ({w,t,p})=>{for(const x of t.roster.filter(x=>x!==p).slice(4))x.suspended20=180}
 ]){
  const x=offered();change(x);assert.equal(exit.consider(x.w,x.t,x.p),false);
  assert.ok(x.t.roster.includes(x.p));
 }
 const human=offered();human.w.club=human.t.id;
 const choice=exit.quote(human.w,human.t,human.p);
 assert.equal(choice.fee,q.fee);
 assert.ok(exit.accept(human.w,choice));
 assert.ok(exit.consider(w,t,p));
 assert.equal(t.cash,human.t.cash);
 assert.equal(t.payAdjustment,human.t.payAdjustment);
 assert.equal(t.flows.fees,human.t.flows.fees);
 assert.equal(exit.consider(w,t,p),false);
 assert.equal(S.validWorld(w),true);
});
