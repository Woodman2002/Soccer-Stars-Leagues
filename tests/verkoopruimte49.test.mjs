import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_prices:P,world_deals:D,world_finance:F,world_recruitment:R,core_players:U}=await engine();
const sample=C.createWorld('c0',23901);
function desk(){
 const w=structuredClone(sample),t=w.teams.c19,buyer=w.teams.c1;
 const [p,second]=t.roster.splice(3,2);
 t.roster=[p,second,t.roster[0]];
 for(const x of t.roster){
  x.contract=2;
  for(const key of ['terms20','joined17','available20','injuredUntil','suspended20','sellOn','exit20'])delete x[key];
  x.mood17.request='Transfer';
 }
 Object.assign(t.board20,{risk:.4,ambition:.8,patience:.38,finance:.2,immediate:.42});
 t.cash=0;t.playerDue11=100;
 w.day=0;delete w.registered42;
 w.fixtures=[{day:28,type:'league',h:t.id,a:buyer.id}];
 const bid=(fee,split=false,q=p)=>[q.id,{buyer,best:{seller:t,p:q,fee,deal:{options20:{split}}}}];
 const offer=(fee,split=false)=>D.combinedSale42(w,t,p,new Map([bid(fee,split)]));
 return {w,t,p,second,buyer,bid,offer};
}
test('Bij een onvolledige groep tellen de eerdere vacatures, de nieuwe plaats en het geld dat werkelijk meteen beschikbaar komt',()=>{
 const {w,t,p,buyer,second,bid,offer}=desk();
 assert.equal(D.releaseRisk42(w,t,p).short,3);
 assert.equal(D.fixtureRisk46(w,t,p).games,0);
 assert.equal(P.clause28(p),Infinity);
 const old=JSON.stringify([t.cash,t.playerDue11,t.flows,t.roster]);
 assert.equal(D.sellerOpen11(w,t,p,buyer),true);
 assert.equal(offer(1),false);
 // A patient board still sees the work of rebuilding its squad.
 assert.equal(offer(100),false);
 t.board20.patience=.2;
 assert.equal(offer(100),true);
 assert.equal(offer(100,true),false);
 assert.equal(offer(200,true),true);
 assert.equal(D.deliveryRisk46(w,t,p,buyer,100),false);
 assert.equal(D.deliveryRisk46(w,t,p,buyer,100,{split:true}),true);
 const both=new Map([bid(100),bid(100,false,second)]);
 assert.equal(D.combinedSale42(w,t,p,both),false);
 assert.equal(JSON.stringify([t.cash,t.playerDue11,t.flows,t.roster]),old);
 p.sellOn={club:'c2',holder:t.id,price:0,percent:20};
 assert.equal(offer(100),false);
 assert.equal(offer(125),true);
 assert.equal(D.deliveryRisk46(w,t,p,buyer,100),true);
 delete p.sellOn;
 w.globe20.bills=[{to:t.id,from:'c2',year:w.year,amount:110,day:1}];
 assert.equal(offer(100),true);
 w.day=1;
 assert.equal(offer(100),false);
 assert.equal(offer(210),true);
});
test('Een bod kan te laat komen. Een verkoop in depot, een optie, afkoop en de eigen keuze blijven afzonderlijke gevallen',()=>{
 const {w,t,p,offer}=desk();
 w.day=17;
 assert.equal(offer(100),false);
 w.day=40;w.registered42=w.year;
 assert.equal(D.releaseRisk42(w,t,p).later,true);
 assert.equal(offer(100),false);
 w.day=165;
 p.contract=1;p.terms20={extend:true};
 assert.equal(D.releaseRisk42(w,t,p).option45,true);
 assert.equal(offer(100),false);
 p.terms20.buyout=7;
 assert.equal(offer(7),true);
 delete p.terms20;
 p.contract=2;w.club=t.id;
 assert.equal(offer(1),true);
 p.loan={owner:'c1'};
 assert.equal(offer(1),false);
});
test('Een andere basisspeler is geen reserve. Een bekende haalbare opvolger verlaagt de gevraagde vergoeding nog steeds',()=>{
 const {w,t,p}=desk();
 p.power=p.aim=p.mass=p.stamina=56;
 const normal=P.position(w,t,p);
 assert.ok(normal.starter);
 const old=JSON.stringify(t.roster);
 const terms=(n,size=3)=>{
  const others=Array.from({length:size-1},(_,i)=>({...t.roster[1],id:'toets'+i,power:n,aim:n,mass:n,stamina:n}));
  const group={five:[p,...others.slice(0,4)],bench:others.slice(4)};
  return P.terms28(w,t,p,0,null,{...normal,group});
 };
 const base=terms(33);
 assert.equal(base.ask,terms(27).ask);
 assert.equal(terms(35,5).ask,terms(20,5).ask);
 assert.ok(terms(45,6).ask<terms(35,6).ask);
 assert.equal(base.market.count,0);
 const free=w.free.toSorted((a,b)=>Math.abs(U.overall(a)-56)-Math.abs(U.overall(b)-56))[0];
 t.search28={[free.id]:['free',w.day]};
 const replacement=terms(33);
 assert.equal(replacement.market.count,1);
 assert.ok(replacement.ask<base.ask);
 assert.equal(JSON.stringify(t.roster),old);
});
test('De verkoopraming volgt dezelfde divisie en afgeronde loonafspraak als de begroting',()=>{
 for(const [d,place,expected] of [[0,7,1.086],[1,0,1.382],[0,6,1.234]]){
  const w=structuredClone(sample),country=w.teams.c0.country;
  const tabs=w.pyramid[country]=[0,1,2,3,4].map(level=>Object.values(w.teams).filter(t=>t.country===country&&t.division===level).map(t=>t.id));
  const t=w.teams[tabs[d][place]],p=t.roster[0];
  w.day=164;w.registered42=w.year;t.cash=-800;
  p.contract=2;p.week17=1.234;p.terms20={adjust:true};
  delete p.joined17;
  const estimation=F.commitment42(w,t);
  const level=estimation.outlook.field49?.division;
  assert.equal(D.saleWeek49(w,t,p,level),expected);
  const records={};D.listForRecovery11(w,t,records);
  if(level!=null){
   const proposal=records.candidates.find(x=>x.id===p.id);
   assert.equal(proposal.next,52*expected);
   assert.equal(F.round9(proposal.remaining),F.round9(1.234*52*(1-D.portion11(w))));
  }
  assert.equal(U.wage(p),1.234);
  p.contract=1;p.terms20.extend=true;
  assert.equal(D.saleWeek49(w,t,p,level),0);
  assert.ok(!R.registration43(w,t,1).players.some(x=>x.id===p.id));
  p.contract=2;p.loan={owner:'c8'};
  assert.equal(D.saleWeek49(w,t,p,level),0);
  delete p.loan;
  w.forward14=[{from:t.id,to:'c7',start:164,id:p.id}];
  assert.equal(D.saleWeek49(w,t,p,level),0);
 }
});
