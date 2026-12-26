import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_recruitment:R}=await engine();
const sample=C.createWorld('c0',23901);

test('Betaalvorm kan na een afgewezen begroting veranderen, met een nieuwe openbare prijs maar dezelfde kandidaat',()=>{
 const w=structuredClone(sample),buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster.at(-1);
 const first=1,limit=1e6,sellOn=0,conditional=false;
 const direct=P.acceptance28(w,seller,p,buyer,{flags:{split:false}});
 const later=P.acceptance28(w,seller,p,buyer,{flags:{split:true}});
 assert.ok(later.ask>direct.ask&&direct.min>first);
 const seen=[];
 const pick=R.payment42(w,buyer,seller,p,{first,limit,split:true,alternate:true,sellOn,conditional},(terms,state)=>{
  seen.push(terms);
  if(terms.plan){state.rejection='budget';return null}
  return terms;
 });
 assert.deepEqual(seen,[{fee:later.ask,now:Math.ceil(later.ask/2),plan:true},{fee:direct.ask,now:direct.ask,plan:false}]);
 assert.equal(pick,seen[1]);
 assert.deepEqual(w,sample);
});

test('Geen tweede poging bij een spelersweigering, een afkoopsom of een verboden termijn',()=>{
 const w=structuredClone(sample),buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster.at(-1);
 const options={first:4001,limit:5000,requested:true,split:false,alternate:true};
 const run=(opts,rejection)=>{
  const seen=[];
  const choice=R.payment42(w,buyer,seller,p,opts,(terms,state)=>{
   seen.push(terms);
   if(terms.plan)return terms;
   state.rejection=rejection;return null;
  });
  return {seen,choice};
 };
 for(const stop of ['player','wage','owner','options'])assert.equal(run(options,stop).seen.length,1);
 assert.equal(run({...options,alternate:false},'cash').choice,null);
 const alternate=run(options,'cash');
 assert.equal(alternate.seen.length,2);
 assert.deepEqual(alternate.choice,{fee:4001,now:2001,plan:true});
 p.terms20={...p.terms20,buyout:4001};
 assert.equal(P.clause28(p),4001);
 assert.equal(run(options,'budget').seen.length,1);
 assert.equal(w.moves,0);
});

test('Geslaagde eerste betaalvorm blijft staan zonder tweede beoordeling',()=>{
 const w=structuredClone(sample),buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster.at(-1);
 const terms={first:4001,limit:5000,requested:true,split:true,alternate:true};
 let calls=0;
 const choice=R.payment42(w,buyer,seller,p,terms,x=>{calls++;return x});
 assert.equal(calls,1);
 assert.equal(choice.now,2001);
 assert.equal(D.due20(w,buyer),0);
});
