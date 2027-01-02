import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_market:M}=await engine();
const player=(w,id)=>w.teams[w.club].roster.find(p=>p.id===id);
const plain={sign28:0};

test('Dezelfde speler kan zekerheid of een premie inruilen voor loon en ook zijn oude loon houden',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,id='p10ofj4h-4',p=player(w,id);
 const old=p.week17,role=p.mood17.role,cash=t.cash;
 assert.equal(p.contract,1);
 function ask(years,newRole=role,options=plain){
  const q=M.renewalTerms(w,id,years,newRole,undefined,options);
  assert.ok(q.accept&&q.affordable,q.reason);
  assert.equal(q.fee,0);
  assert.equal(q.role,newRole);
  return q;
 }
 const short=ask(2),medium=ask(3),long=ask(4);
 assert.ok(old>short.weekly&&short.weekly>medium.weekly&&medium.weekly>long.weekly);
 assert.ok(old<short.weekly*2&&short.weekly*2<medium.weekly*3&&medium.weekly*3<long.weekly*4);
 const changed=ask(3,role-1);
 assert.notEqual(changed.weekly,medium.weekly);
 assert.equal(D.package42(t,p,medium).bonus,0);
 const bonus=ask(3,role,{...plain,appearance:true});
 assert.ok(bonus.options20.appearance>0&&D.package42(t,p,bonus).bonus>0);
 assert.ok(bonus.weekly<medium.weekly);
 const signing=M.renewalTerms(w,id,2,role);
 assert.ok(signing.accept&&signing.affordable&&signing.fee>0&&signing.weekly<short.weekly);
 assert.equal(t.cash,cash);
 assert.equal(p.week17,old);
 // Vraag ook de andere PSV-spelers één extra seizoen met behoud van hun eigen rol.
 const directions=new Map();
 for(const x of t.roster){
  if(x.loan||!x.contract||x.contract>=4||x.mood17?.role==null)continue;
  const q=M.renewalTerms(w,x.id,x.contract+1,x.mood17.role,undefined,plain);
  if(!q?.affordable||!q.accept)continue;
  const d=Math.sign(q.weekly-x.week17);
  directions.set(d,(directions.get(d)||0)+1);
 }
 assert.ok(directions.has(-1)&&directions.has(1));
 console.log('Eén extra jaar, lager/gelijk/hoger',[-1,0,1].map(k=>directions.get(k)||0));
 const results=[];
 for(const offer of [short.weekly,old,D.euros17(old+.001)]){
  const copy=structuredClone(w),q=player(copy,id);
  assert.ok(M.renew(copy,id,2,role,offer,plain));
  assert.equal(q.week17,offer);
  assert.equal(q.contract,2);
  assert.equal(q.mood17.role,role);
  assert.equal(copy.teams.c0.cash,cash);
  results.push(q.week17);
 }
 console.log('PSV',p.name,'oud',old,'2/3/4 jaar',short.weekly,medium.weekly,long.weekly,
  'andere rol',changed.weekly,'inzetpremie',bonus.options20.appearance,bonus.weekly,
  'tekengeld',signing.fee,signing.weekly,'getekend in drie afzonderlijke loopbanen',results);
});

test('Bij een krappe verlenging beslissen de clubreserve en de looneis afzonderlijk',()=>{
 const w=C.createWorld('c24',23901),t=w.teams.c24,id='p1tm0zmm-1',p=player(w,id);
 const old=p.week17,role=p.mood17.role,cash=t.cash;
 assert.equal(p.contract,1);
 const quote=weekly=>M.renewalTerms(w,id,2,role,weekly,plain);
 const agreed=quote(),costly=quote(old),low=quote(D.euros17(agreed.minimum-.001));
 assert.ok(agreed.weekly<old&&agreed.accept&&agreed.affordable);
 assert.ok(costly.accept&&!costly.affordable);
 assert.match(costly.reason,/reserve.*seizoen 2/);
 assert.ok(low.affordable&&!low.accept);
 for(const failed of [costly,low]){
  assert.equal(M.renew(w,id,2,role,failed.offer,plain),false);
  assert.equal(t.cash,cash);
  assert.equal(p.contract,1);
  assert.equal(p.week17,old);
 }
 // Hetzelfde dossier met meer geld in kas. Speler, tijd, salaris en rol blijven gelijk.
 const funded=structuredClone(w);
 funded.teams.c24.cash+=1000;
 const served=M.renewalTerms(funded,id,2,role,old,plain);
 assert.ok(served.affordable&&served.accept);
 assert.ok(M.renew(funded,id,2,role,old,plain));
 assert.equal(player(funded,id).week17,old);
 const review={variants44:[]};
 const alternative=D.renewPlan20(w,t,p,D.retention20(w,t,p),undefined,review);
 assert.ok(alternative&&review.variants44.some(v=>v.decision==='possible'&&v.weekly===alternative.weekly));
 assert.equal(p.week17,old);
 assert.equal(t.cash,cash);
 assert.ok(M.renew(w,id,2,role,agreed.weekly,plain));
 assert.equal(t.cash,cash);
 assert.equal(p.contract,2);
 assert.equal(p.week17,agreed.weekly);
 console.log('De Graafschap',p.name,'oud',old,costly.reason,'getekend',p.week17,
  'geweigerd door speler',low.offer,'AI-bod',alternative.weekly,'tekengeld',alternative.fee);
});
