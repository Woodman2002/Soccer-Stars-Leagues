import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_loans:L,world_recruitment:R,world_market:M,core_players:Q}=await engine();
const sample=C.createWorld('c0',123);
function testDesk(){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster.at(-1),x=w.free[0];
 const set=(player,level)=>Object.assign(player,{power:level,aim:level,mass:level,stamina:level,fit:100,week17:1});
 t.roster.splice(6);for(const q of t.roster)set(q,52);
 set(x,81);t.search28={[x.id]:['free',28]};
 const report=set(R.report9(w,t,p),75),context=L.review42(w,s,t,p,report);
 const pact=L.offer27(w,s,t,p,1,false,null,0,context);
 const depth=R.view14(w,t);
 const judge=(terms,wageRoom,options)=>L.tenant42(w,t,p,pact,terms,{...context,depth:{...depth,wageRoom},options});
 return {w,t,s,p,x,report,judge};
}
test('H-072 · een bestaande loonachterstand is geen deel van de meerprijs van huur',()=>{
 const {p,judge}=testDesk();
 const half=Q.wage(p)*26;
 for(const room of [-5,0,1,2*Q.wage(p)]){
  const q=judge({share:.5,fee:0},room,[]);
  assert.ok(Math.abs(q.extra-Math.max(0,half-52*Math.max(0,room)))<1e-6,[room,q.extra,half]);
  assert.equal(judge({share:0,fee:0},room,[]).extra,0);
 }
});
test('H-072 · een al onbetaalbare of verboden volgende aankoop kan niet door de huur verloren gaan',()=>{
 const {w,t,p,report,judge}=testDesk();
 const options=L.foregone42(w,t,report);
 assert.equal(options.length,1);
 t.watch11={level:5,action:'limit'};
 assert.equal(M.permitBid11(w,t,0,options[0].fee,options[0].weekly).ok,false);
 assert.deepEqual(L.foregone42(w,t,report),[]);
 t.watch11=null;
 const other={fee:t.cash+1,weekly:3,score:10,competes:0};
 assert.equal(judge({share:0,fee:0},5,[other]).continuity,0);
 const fits={...other,fee:10};
 // No new fee, wage or lost minutes. The alternative stays as feasible as before.
 assert.equal(judge({share:0,fee:0},2,[fits]).continuity,0);
 assert.equal(judge({share:0,fee:0},5,[fits]).continuity,0);
 assert.ok(judge({share:0,fee:10},5,[{...fits,fee:t.cash-5}]).continuity>0);
 assert.ok(judge({share:1,fee:0},3+Q.wage(p)/2,[fits]).continuity>0);
});
test('H-072 · bij keuze voor een echte tijdelijke baan telt alleen de gemiste optie die zonder huur gedekt was',()=>{
 const {judge}=testDesk();
 const other={fee:10,weekly:3,years:2,support:.3,score:10,competes:0};
 const terms={share:0,fee:0};
 assert.equal(judge(terms,2,[other]).continuity,0);
 assert.equal(judge({...terms,fee:1},2,[other]).continuity,0);
 assert.ok(judge({...terms,fee:2150},2,[other]).continuity>0);
});

test('H-072 · een verouderde, gerichte of andere vraagprijs verandert geen bereikbaar alternatief',()=>{
 const {w,t,s,p,report}=testDesk(),x=s.roster.find(a=>a!==p&&!a.loan);
 t.cash=100000;
 t.search28={[x.id]:[s.id,28]};
 const options=()=>L.foregone42(w,t,report);
 const plain=options();
 assert.ok(plain.length===1&&plain[0].fee>100);
 const list={owner:s.id,season:w.year,ask:1};
 for(const row of [{...list,season:w.year-1},{...list,owner:'c2'},{...list,target49:'c2'}]){
  w.saleListings={[x.id]:row};
  assert.deepEqual(options(),plain);
 }
 w.saleListings={[x.id]:list};
 assert.equal(options()[0].fee,1+D.contractQuote({...R.report9(w,t,x),contract:x.contract}).fee);
 w.saleListings[x.id].ask=0;
 assert.equal(options()[0].fee,D.contractQuote({...R.report9(w,t,x),contract:x.contract}).fee);
 t.search28[x.id][1]=w.day-1;
 assert.deepEqual(options(),[]);
});

test('H-072 · resterende weken, korte huur en twee lopende voorstellen veranderen alleen hun eigen aandeel',()=>{
 const {w,t,p,judge}=testDesk();
 const cash=t.cash,week=Q.wage(p);
 for(const contract of [1,3]){
  p.contract=contract;
  for(w.day=0;w.day<=17;w.day+=17){
   const weeks=52*L.remaining42(w,p);
   assert.ok(weeks>0&&weeks<=52);
   const costs=judge({share:.75,fee:0},-12,[]).extra;
   assert.ok(Math.abs(costs-.75*week*weeks)<1e-6);
   const smaller={fee:10,weekly:3,score:4,competes:1},best={...smaller,score:9};
   const one=judge({share:.75,fee:0},3,[best]);
   assert.ok(one.continuity>0);
   assert.equal(judge({share:.75,fee:0},3,[smaller,best]).continuity,one.continuity);
   assert.equal(judge({share:.75,fee:0},3,[best,smaller]).continuity,one.continuity);
  }
 }
 assert.equal(t.cash,cash);
});
