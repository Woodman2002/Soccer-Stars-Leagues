import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_loans:L,core_players:P}=await engine();
const baseline=C.createWorld('c0',23901);
function player(id,rating,age=25){
 return {...baseline.teams.c0.roster[0],id,age,aim:rating,mass:rating,power:rating,stamina:rating,
  profile:'Allrounder',potential:rating,fit:100,contract:3,mood17:undefined};
}
function example(id='c0',scores=[92,86,83,72,72,70,69,67,64]){
 const w=structuredClone(baseline),t=w.teams[id];
 t.roster=scores.map((r,i)=>player('test'+i,r));
 return {w,t}
}
test('Vierde en vijfde plek tellen op elk niveau. Een bankspeler is geen tweede opvolger',()=>{
 for(const [id,diff] of [['c34',0],['c98',-18],['c18',-9],['c175',-5]]){
  const {w,t}=example(id,[92,86,83,72,72,70,69,67,64].map(r=>r+diff));
  const p=player('kandidaat',80+diff),u=player('alternatief',79+diff);
  const a=R.impact42(w,t,p);
  assert.equal(a.gain,8);assert.equal(P.overall(a.displaced),72+diff);assert(a.bench>0);
  assert(R.recruitScore(t,p,0,R.recruitmentNeed(t,R.depth12(w,t)))>0);
  t.roster.push(p);
  assert.equal(R.impact42(w,t,u).gain,7);
  t.roster.push(u);
  assert.equal(R.impact42(w,t,player('derde',78+diff)).gain,0);
  assert.equal(R.squad42(w,t).quality,84+diff);
 }
});
test('14 duels, gelijke concurrentie, roulatie en herstel delen samen exact 6.300 minuten',()=>{
 const shares=[];
 for(const r of [66,67,80]){
  const {w,t}=example('c0',[r,r,r,r,r,60,60,60,60]);
  const p=player('kandidaat',66,19);
  const forecast=R.minutes42(w,t,p,7);
  shares.push(forecast.share);assert.equal(forecast.games,14);
  t.roster.push(p);
  const all=t.roster.map(x=>R.minutes42(w,t,x));
  assert(Math.abs(all.at(-1).share-forecast.share)<1e-8);
  assert(Math.abs(all.reduce((s,x)=>s+x.minutes,0)-6300)<1e-5);
  assert(Math.abs(all[0].minutes-all[4].minutes)<1e-6);
  p.injuredUntil=80;
  const after=t.roster.map(x=>R.minutes42(w,t,x));
  assert(after.at(-1).minutes<forecast.minutes);
  assert(Math.abs(after.reduce((s,x)=>s+x.minutes,0)-6300)<1e-5);
  if(r===80)assert(forecast.credibility<R.minutes42(w,t,p,0).credibility)
 }
 assert(shares[0]>shares[1]&&shares[1]>shares[2]&&shares[0]-shares[1]<shares[1]-shares[2]);
});
test('Vier huurlingen van AZ vertrekken, koopverplichting en thuiskomst hebben elk één plek',()=>{
 const {w,t}=example('c3'),owner=w.teams.c17;
 for(const p of t.roster.slice(0,4))p.loan={owner:owner.id};
 const loaned=owner.roster[0];loaned.loan={owner:t.id};loaned.contract=3;
 L.loanChange22(w);
 assert.equal(R.squad42(w,t).available,9);
 let plan=R.squad42(w,t,1);
 assert.equal(plan.departures.length,4);assert.deepEqual(plan.arrivals,[loaned]);
 assert.equal(plan.available,6);
 t.roster[0].loan={owner:owner.id,must28:true,agreed17:{weekly:90,years:2}};
 plan=R.squad42(w,t,1);
 assert.equal(plan.departures.length,3);assert.equal(plan.available,7);
 assert.equal(plan.players.filter(p=>p.id===t.roster[0].id).length,1);
 assert.equal(R.squad42(w,owner,1).arrivals.length,3)
});
test('Een overeenkomst geldt pas op de overdrachtsdatum. Contracteinde en herstel blijven apart',()=>{
 const {w,t}=example('c124'),buyer=w.teams.c160;
 const [p,q,r]=t.roster;
 w.day=50;q.contract=1;r.injuredUntil=110;
 w.forward14=[{id:p.id,from:t.id,to:buyer.id,start:164,years:3,weekly:23,signing:50,fee:200}];
 const a=R.squad42(w,t),b=R.squad42(w,t,'window'),c=R.squad42(w,t,1);
 assert(a.players.includes(p)&&a.unavailable.includes(r));
 assert(b.departures.includes(p)&&b.players.includes(q)&&!b.unavailable.includes(r));
 assert(c.departures.includes(q)&&c.departures.includes(p));
 assert.equal(R.squad42(w,buyer).arrivals.length,0);
 assert.equal(R.squad42(w,buyer,'window').arrivals[0].id,p.id);
 assert.equal(R.minutes42(w,t,p,7,'next').minutes,0);
 w.day=164;
 assert.equal(R.minutes42(w,t,r,7,'now').games,w.fixtures.filter(f=>!f.sc&&f.day>=164&&[f.h,f.a].includes(t.id)).length)
});
test('Helmond zonder spelers, Eibar zonder bank en een wachtkamer zonder wedstrijd',()=>{
 const {w,t}=example('c33',[]);t.prestige=99;
 assert.equal(P.quality(t),null);assert.equal(R.squad42(w,t).quality,null);assert.equal(R.squad42(w,t).missing,5);
 t.roster=Array.from({length:6},(_,i)=>player('reserve'+i,66));
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 assert.equal(R.minutes42(w,t,t.roster[0]).minutes,0);
 const b=example('c124',[70,69,68,67,66]);b.t.roster[0].suspended20=40;
 const plan=R.squad42(b.w,b.t);
 assert.equal(plan.quality,null);assert.equal(plan.presentQuality,68);assert.equal(plan.missing,1)
});
test('Leads gebruiken geen verborgen vaardigheden. Een rapport overleeft het opnieuw laden',()=>{
 const {w,t}=example('c177'),seller=w.teams.c175,p=seller.roster[0];
 const report=R.report9(w,t,p),signal=R.signal42(w,p,seller),s=structuredClone(w);
 assert.deepEqual(report,R.report9(s,s.teams[t.id],s.teams[seller.id].roster[0]));
 for(const key of ['life20','mood17','rel21','growth42','options20','trait17','potential12'])assert(!Object.hasOwn(report,key));
 assert.equal(report.profile,P.shape24(report));assert.equal(report.week17,P.scale11(P.overall(report)));
 Object.assign(p,{mass:1,aim:1,stamina:1,power:1,potential:1,week17:1});
 assert.equal(signal,R.signal42(w,p,seller))
});
