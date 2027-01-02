import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_recruitment:R,world_competitions:T}=await engine();
const sample=C.createWorld('c0',23901);

test('Betaalvorm kan na een afgewezen begroting veranderen, met een nieuwe openbare prijs maar dezelfde kandidaat',()=>{
 const w=structuredClone(sample),buyer=w.teams.c1,seller=w.teams.c2,p=seller.roster.at(-1);
 const limit=1e6,sellOn=0,conditional=false;
 const direct=P.acceptance28(w,seller,p,buyer,{flags:{split:false}});
 const later=P.acceptance28(w,seller,p,buyer,{flags:{split:true}});
 // A token offer is rejected before either budget review. Compare
 // payment plans only when the seller is willing to make a counter.
 const first=direct.min-1;
 assert.equal(R.payment42(w,buyer,seller,p,{first:1,limit,split:true,alternate:true,sellOn,conditional},()=>assert.fail('Geen tegenvoorstel')),null);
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

test('Een promotiepremie kan betalingsruimte vrijmaken en vervalt bij een al aanvaard openingsbod',()=>{
 const w=structuredClone(sample),buyer=w.teams.c8,seller=w.teams.c1,p=seller.roster.at(-1);
 const quote=extra=>P.acceptance28(w,seller,p,buyer,{flags:{extra}});
 const plain=quote(0);
 const propose=(first,opts={})=>R.payment42(w,buyer,seller,p,
  {first,limit:plain.ask,conditional:true,split:false,...opts},x=>x);
 assert.ok(plain.min>1);
 for(const first of [plain.min,plain.ask]){
  assert.deepEqual(propose(first),{fee:first,now:first,plan:false});
  assert.equal(propose(first,{requested:true,ask:first}).extra,undefined);
 }
 const first=plain.min-1;
 const offer=propose(first);
 assert.equal(offer.fee,first);
 assert.ok(offer.extra>0&&quote(offer.extra).min<=first);
 assert.equal(propose(first,{conditional:false}).fee,plain.ask);
 const half=Math.floor(plain.min/2);
 buyer.board20.risk=0;
 assert.equal(propose(half),null);
 const opening=Math.floor(plain.min*.8);
 const safe=propose(opening);
 assert.equal(safe.fee,plain.ask);
 assert.equal(safe.extra,undefined);
 buyer.board20.risk=1;
 assert.equal(propose(half),null);
 const risk=propose(opening);
 assert.ok(risk.fee<safe.fee&&risk.fee>=quote(risk.extra).min);
 assert.ok(risk.extra>0&&risk.extra!==offer.extra);
 const published=propose(half,{requested:true,ask:plain.ask});
 assert.equal(published.fee,half);
 assert.ok(published.extra>0);
 p.terms20={...p.terms20,buyout:half};
 assert.equal(propose(half).extra,undefined);
 assert.equal(w.globe20.bills.length,0);
 assert.equal(w.moves,0);
});

test('Een al gespeelde promotiewedstrijd weegt zwaarder dan een prognose of een gewijzigde selectie',()=>{
 const w=structuredClone(sample),buyer=w.teams.c8,seller=w.teams.c1,p=seller.roster.at(-1);
 const {country,division}=buyer;
 const view=()=>P.promotionView42(w,buyer);
 const offer=extra=>P.acceptance28(w,seller,p,buyer,{flags:{extra}}).min;
 const initial=view();
 assert.ok(initial>0&&initial<1);
 const squad=buyer.roster;
 buyer.roster=buyer.roster.slice(-2);
 assert.equal(view(),initial);
 buyer.roster=squad;
 w.day=161;
 const tabs=w.pyramid[country]=Array.from({length:5},(_,i)=>T.division(w,country,i));
 const second=tabs[1][1];
 [tabs[1][0],tabs[1][1]]=[second,buyer.id];
 const game={type:'playoff',code:country,stage:division-1,h:tabs[0][6],a:buyer.id,day:161};
 w.fixtures.push(game);
 assert.ok(view()>0&&view()<1);
 game.sc=[1,0];game.winner=game.h;
 assert.equal(view(),0);
 assert.equal(offer(500),offer(0));
 game.sc=[0,1];game.winner=buyer.id;
 assert.equal(view(),1);
 assert.ok(offer(500)<offer(0));
 [tabs[1][0],tabs[1][1]]=[buyer.id,second];
 w.fixtures.pop();
 assert.equal(view(),1);
 buyer.pending22=true;
 assert.equal(view(),0);
});
