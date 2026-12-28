import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_coach_finance:F,world_finance:B}=await engine();
const sample=C.createWorld('c0',23901);
function bonusCase(user,extra=[],options={}){
 const w=structuredClone(sample),t=w.teams[user?'c0':'c4'],id=t.id,boss=t.boss20;
 const c=user?w.private21.contract:boss.deal21;
 Object.assign(c,{club:id,bonus:1,promote:2,stay34:4,title:8,cup34:16,europe:32,raise34:10,cut34:20,
  pay:100,years:3,until:3,start:1,started34:true,startDay34:151,paidYear:1,paid:100});
 w.day=172;t.cash=500;t.division=0;w.winners[t.country]=id;
 const fixture=(day,type,fields={})=>({day,type,sc:[1,0],h:id,a:'c9',winner:id,...fields});
 w.fixtures=[fixture(146,'league'),fixture(150,'cup'),...extra.map(a=>fixture(...a))];
 const positions={[id]:{place:1,division:options.stay?0:1}};
 const claim={club:id,c,boss,user,target:options.target||{type:'up',met:false}};
 const before=t.cash;
 const close=()=>F.finishSeason(w,positions,new Set([id]),[claim]);
 const paid=()=>before-t.cash;
 return {w,t,c,close,paid};
}
for(const user of [true,false]){
 const label=user?'eigen trainer':'AI-trainer';
 test(label+' na de laatste wedstrijd krijgt geen eerdere prestaties betaald, de loonclausule blijft gelden',()=>{
  for(const stay of [true,false]){
   const {w,t,c,close,paid}=bonusCase(user,[],{stay,target:{type:'rank',met:true}});
   close();close();
   assert.equal(paid(),0);assert.equal(c.pay,stay?100:110);
   if(user)assert.equal(w.private21.cash,0);
   assert.equal(t.salaryDue22||0,0);
  }
 });
 test(label+' krijgt alleen premies uit competities waaraan hij na aanstelling bijdroeg',()=>{
  const rank={type:'rank',met:true};
  for(const [extra,target,expected]of [
   [[[152,'cup']],rank,48],
   [[[152,'playoff']],rank,2],
   [[[152,'playoff']],{type:'up'},3],
   [[[152,'decider',{source21:'league'}]],rank,43],
   [[[152,'decider',{source21:'euro'}]],rank,0],
   [[[152,'league',{a:'c9',h:'c8'}]],rank,0],
   [[[151,'league',{summary23:[[['vorige',''],['ander','']]]}]],rank,0],
   [[[151,'league']],rank,43],
   [[[152,'league'],[153,'cup']],rank,59],
   [[[152,'friendly']],rank,0]
  ]){
   const {w,close,paid}=bonusCase(user,extra,{target});
   close();close();assert.equal(paid(),expected,JSON.stringify(extra));
   if(user)assert.equal(w.private21.cash,expected);
  }
 });
 test(label+' krijgt doelpremies voor promotie, handhaving en een ticket pas bij definitieve toekenning',()=>{
  for(const type of ['up','stay','europe'])for(const led of [false,true]){
   const {w,t,c,close,paid}=bonusCase(user,led?[[152,'decider',{source21:'league'}]]:[],{target:{type,met:false},stay:type==='stay'});
   w.pyramid[t.country]=[[t.id,'c9']];
   Object.assign(c,{title:0,europe:0,stay34:0,cup34:0,promote:0});
   // De vaste eerste plaats is al bekend. Het besluit over de licentie nog niet.
   t.objective45={type:'rank',year:w.year,target:1};
   assert.equal(B.budgetForecast(w,t).bonuses45,Number(led));
   t.objective45={type,year:w.year,target:1};
   assert.equal(B.budgetForecast(w,t).bonuses45,0);
   close();close();assert.equal(paid(),Number(led));
  }
 });
 test(label+' die vorig seizoen begon behoudt zijn rechten. Hetzelfde geldt voor een oud contract zonder dag',()=>{
  for(const old of [true,false]){
   const {c,w,close,paid}=bonusCase(user);
   if(old)delete c.startDay34;else w.year=2;
   close();assert.equal(paid(),59);
  }
 });
}
test('Verlenging binnen dezelfde club laat de oude instapdag niet doorschuiven naar het nieuwe seizoen',()=>{
 const {w,c,t,close,paid}=bonusCase(false);
 w.year=2;w.day=0;
 c.renew22={start:2,pay:125,years:2};
 D.init20(w);
 assert.equal(t.boss20.deal21,c);assert.equal(c.pay,125);assert.equal(c.start,2);
 w.day=172;close();assert.equal(paid(),59);
});
