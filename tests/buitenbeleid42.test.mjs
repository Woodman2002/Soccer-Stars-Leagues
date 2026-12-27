import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_prices:P,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
function shape(p,r){
 Object.assign(p,{power:r,aim:r,mass:r,stamina:r,fit:100,age:25,contract:3,week17:Q.scale11(r)});
}
function scenario(){
 const w=structuredClone(sample),t=B.schools42(w).find(t=>t.roster.filter(p=>!p.young42).length>=8);
 const pros=t.roster.filter(p=>!p.young42).slice(0,8);
 t.roster.splice(0,t.roster.length,...pros);
 for(const [i,p] of pros.entries())shape(p,[74,71,70,69,67,65,64,62][i]);
 t.cash=12000;t.receipts42=4500;
 return {w,t,pros,study:()=>B.marketPlan42(w,t)};
}
test('Dezelfde selectie zoekt anders bij aflopende contracten, ouderdom, zwakke bank en kasdruk',()=>{
 const {w,t,pros,study}=scenario();
 const stable=study(),first=pros[0];
 first.contract=1;
 const retiring=study();
 assert.ok(retiring.search>stable.search);assert.ok(retiring.need.exposure>stable.need.exposure);
 first.age=35;
 const veteran=study();assert.ok(veteran.search>retiring.search);
 t.cash=100;assert.ok(study().search<veteran.search);
 t.cash=0;assert.ok(study().search>0); // Loon kan gedekt zijn zonder tekenpremie.
 t.cash=-1;assert.equal(study().search,0);
 t.cash=12000;shape(first,74);
 for(const p of pros.slice(5))shape(p,51);
 const weak=study();
 assert.ok(weak.need.depth.expected<stable.need.depth.expected);
 assert.ok(weak.search>stable.search);
 // The class is real, but a pupil cannot already cover a senior vacancy.
 t.roster.push({...w.free[0],young42:true,contract:0});
 assert.equal(study().search,weak.search);assert.equal(study().need.players.length,8);
 assert.equal(weak.need.depth.available,8);
});
test('Een uitgeleende prof dekt alleen de latere opvolging bij doorlopend contract',()=>{
 const {w,t,pros,study}=scenario();
 const returning=pros[0];t.roster.splice(0,1);
 returning.loan={owner:t.id,share:1,year:w.year,outside42:true,homeRole42:1};
 D.reset17(returning,7,'c0',w.year);
 w.teams.c0.roster.push(returning);
 t.outgoing42=[{id:returning.id,share:1,weekly:returning.week17}];
 const plan=study();
 const same=p=>p.id===returning.id;
 assert.ok(!plan.need.players.some(same));
 // A projection has the player's identity but the role at the parent
 // club. It must not move or mutate the live registration at the tenant.
 const future=plan.need.next.filter(same);
 assert.equal(future.length,1);assert.equal(future[0].mood17.role,1);
 assert.equal(future[0].loan,undefined);assert.equal(returning.mood17.role,7);
 assert.ok(w.teams.c0.roster.includes(returning));
 assert.equal(returning.loan.owner,t.id);
 returning.contract=1;
 const risk=study();assert.ok(!risk.need.next.some(same));
 assert.equal(plan.need.depth.expected,risk.need.depth.expected);
});
test('De gevraagde transfersom kan omhoog na een te laag buitenlands bod, zonder privéminimum of directe overstap',()=>{
 const {w,t}=scenario();t.cash=100000;
 const seller=w.teams.c1,p=seller.roster.at(-1);
 shape(p,57);p.available20=w.year;
 D.reset17(p,2,seller.id,w.year);
 const q=B.contract42(w,t,seller,p,3);
 const terms=P.acceptance28(w,seller,p,t,{});
 assert.ok(q.willing,q.reason);assert.ok(terms.min>1&&terms.ask>terms.min);
 const bid={years:q.years,role:q.role,sign:q.fee,weekly:q.weekly,fee:terms.min-1};
 const low=B.submit42(w,t,seller,p,bid);
 assert.equal(low.counter,terms.ask);
 assert.ok(!w.crossBids42?.length);
 assert.ok(B.submit42(w,t,seller,p,{...bid,fee:low.counter}).due>=0);
 assert.ok(seller.roster.includes(p));assert.ok(!t.roster.includes(p));
});
