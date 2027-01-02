import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D}=await engine();
const sample=C.createWorld(null,23901);
const money=x=>Math.round(x*1000);
// A salary week spans three or four condensed days. Integer
// twelfths of a week preserve an exact half-euro in the annual bill.
function blend(before,after,portion){
 const ticks=52*12,n=Math.round(ticks*portion);
 return Math.round((before*n+after*(ticks-n))/ticks);
}
const clubs=['c0','c19','c22','c26','c230','c232','c271'];
const gross=(w,t)=>{
 const b=F.settlement(w,t);
 return money(b.maintenance+b.groundCare46);
};
function move(w,t){
 t.cash=-1;
 const quote=G.saleTerms11(w,t,'stand');
 assert.ok(quote);
 assert.ok(G.emergencySale(w,t,'stand'));
 t.cash=10000;
 return quote;
}

test('Gehele oude service, kale sportparkhuur en onderhoud bij verhuizing vallen per dag ieder één keer in de jaarrekening',()=>{
 for(const id of clubs){
  const w=structuredClone(sample),source=w.teams[id];
  const before=money(source.facilities.maintenance);
  for(const day of [0,20,86,91,172]){
   w.day=day;
   const t=w.teams[id]=structuredClone(source);
   const p=move(w,t),fraction=D.portion11(w);
   const bare=Math.round(money(p.sale)*55/1000);
   const service=money(p.annual)+1000*Math.round(.0007*G.seats(source));
   assert.equal(money(p.exit44),service);
   assert.equal(money(t.site37.rent42),bare+service);
   const after=before-money(p.annual)+bare+service+4000;
   assert.equal(money(t.facilities.maintenance),after);
   assert.equal(gross(w,t),blend(before,after,fraction),id+'/'+day);
  }
 }
});

test('De vrijwillige afkoopsom is één jaar service. De getoonde resterende besparing is elke dag gelijk aan het verschil in onderhoud',()=>{
 for(const id of clubs){
  const w=structuredClone(sample),t=w.teams[id];
  const p=move(w,t),annual=gross(w,t);
  let count=0;
  for(let day=0;day<=172;day++){
   const c=structuredClone(t);w.teams[id]=c;
   w.day=day;
   const exit=G.serviceTerms44(w,c);
   if(!exit||exit.reason){assert.equal(day,172);continue}
   const before=gross(w,c),old=c.cash;
   assert.ok(G.endService44(w,c));
   assert.equal(before,annual);
   assert.equal(before-gross(w,c),money(exit.remaining),id+'/'+day);
   assert.equal(money(old-c.cash),money(exit.fee));
   assert.equal(money(p.rent42-c.site37.rent42),money(exit.fee));
   assert.equal(G.endService44(w,c),false);
   count++;
  }
  assert.equal(count,172);
 }
});

test('Bij oplevering vervalt de huur. De oude service telt alleen mee voor zover de nieuwe dienstverlening nog tekortschiet',()=>{
 for(const id of clubs)for(const paid of [true,false]){
  const w=structuredClone(sample),t=w.teams[id];
  const sale=move(w,t);
  if(paid)assert.ok(G.endService44(w,t));
  const before=money(t.facilities.maintenance);
  const old=money(G.buildingProposal(w,t,'stand').annual);
  assert.ok(G.buildFacility(w,t,'stand','upgrade'));
  const b=t.construction;
  assert.ok(b.due<=172);
  w.day=b.due;
  G.completeBuildings(w);
  const g=t.site37;
  assert.equal(g.right42,undefined);
  assert.equal(g.rent42,undefined);
  assert.equal(money(g.service42||0),paid?0:money(sale.exit44));
  const actual=G.buildingProposal(w,t,'stand').annual;
  const charge=paid?0:money(sale.exit44)-1000*Math.round(.0007*G.seats(t));
  const upkeep=money(g.stand.base);
  assert.equal(money(actual),Math.max(charge,upkeep));
  const after=before-old+money(actual),fraction=D.portion11(w);
  assert.equal(money(t.facilities.maintenance),after);
  assert.equal(gross(w,t),blend(before,after,fraction));
 }
});

test('Verhuizing en latere afkoop houden het gebruik tot beide data vast op beide kalenders en na een bewaarronde',()=>{
 for(const long of [false,true])for(const id of clubs){
  const w=structuredClone(sample);
  w.long16=long;
  const source=w.teams[id];
  const before=money(source.facilities.maintenance);
  const week=long?42:12;
  const ticks=52*week;
  for(const [a,b]of [[4,4],[20,20],[20,21],[14,91],[91,148],[131,164]]){
   const t=w.teams[id]=structuredClone(source);
   w.day=a;
   move(w,t);
   const full=money(t.facilities.maintenance);
   const first=Math.round(D.portion11(w)*ticks);
   const copy=JSON.parse(JSON.stringify(t));
   w.teams[id]=copy;
   w.day=b;
   const second=Math.round(D.portion11(w)*ticks);
   const proposal=G.serviceTerms44(w,copy),old=gross(w,copy);
   assert.ok(G.endService44(w,copy));
   const last=money(copy.facilities.maintenance);
   const expected=Math.round((before*first+full*(second-first)+last*(ticks-second))/ticks);
   assert.equal(gross(w,copy),expected,id+'/'+a+'/'+b+'/'+long);
   assert.equal(old-expected,money(proposal.remaining));
   assert.equal(gross(w,JSON.parse(JSON.stringify(copy))),expected);
  }
  const old=structuredClone(source);
  old.site37.accrual={year:w.year,values:[-.037,0,0,0,0]};
  assert.equal(gross(w,old),before-37);
 }
});

test('Toegezegde terugkoop of uitbreiding wijzigt de geraamde jaarkosten precies bij oplevering, ook in de wachtkamer',()=>{
 const seen=new Set();
 const cost=(w,t)=>{
  const bill=F.settlement(w,t);
  return money(bill.maintenance+bill.operating);
 };
 for(const id of clubs)for(const long of [false,true]){
  const w=structuredClone(sample),source=w.teams[id];
  w.long16=long;
  for(const start of [0,20])for(const sold of [false,true])for(const type of ['upgrade','section']){
   const t=w.teams[id]=structuredClone(source);
   w.day=start;
   w.buildQueue=[];
   if(sold)move(w,t);
   t.cash=10000;
   if(!G.buildFacility(w,t,'stand',type))continue;
   const b=t.construction;
   if(b.due>(long?320:172))continue;
   const change=money(G.committed(w,t));
   // Compare on the same day. The shared desk need not have the same
   // agreement after the waiting clubs' registration deadline.
   w.day=b.due;
   const before=cost(w,t);
   G.completeBuildings(w);
   assert.ok(!t.construction);
   assert.equal(cost(w,t)-before,change,[id,long,start,sold,type].join('/'));
   assert.equal(G.committed(w,t),0);
   seen.add([long,sold,type].join('/'));
  }
 }
 assert.equal(seen.size,8);
});
