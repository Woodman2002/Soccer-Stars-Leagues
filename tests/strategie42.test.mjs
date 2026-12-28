import {oudeBeginstand} from './beginstand.mjs';
// De twee historische vrije spelers moeten in het Roda-scenario allebei betaalbaar zijn bij dezelfde kas.
import {openingO42} from './openingO42.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_recruitment:R,world_finance:F,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
// De Roda-kas uit V maakt beide concrete pakketten betaalbaar.
sample.teams.c23.cash=235.599;
const fixture=(w=structuredClone(sample))=>{
 const t=w.teams.c23;
 t.cash=sample.teams.c23.cash;
 const need=()=>R.recruitmentNeed(t,R.view14(w,t));
 const players=openingO42(w,'pulvodp-0','p1xgjdmm-0').sort((a,b)=>Q.overall(b)-Q.overall(a));
 assert.equal(players.length,2);
 return {w,t,need,players};
};

test('Zelfde twee haalbare contracten, alleen de financiële voorkeur wijzigt de keuze van Roda',()=>{
 const {w,t,players,need}=fixture(oudeBeginstand(23901));
 // These are actual conversations, including any counter from the agent.
 const options=players.map(p=>{
  const report=R.report9(w,t,p);
  const deal=D.aiDeal(w,t,p,null,0,0,null,0,report);
  assert.ok(deal?.willing);
  return {report,deal,sport:R.recruitScore(t,report,0,need())};
 });
 assert.ok(options[0].sport>options[1].sport&&options[0].deal.weekly>options[1].deal.weekly);
 const compare=finance=>{
  t.board20.finance=finance;
  const n=need();
  return options.map(({report,sport,deal})=>R.strategy42(w,t,report,n,sport,{deal,fee:0}));
 };
 const [expensive,cheap]=compare(.05),[a,b]=compare(.95);
 assert.ok([a,b,expensive,cheap].every(x=>Number.isFinite(x.score)));
 assert.ok(expensive.score>cheap.score&&expensive.score>0);
 assert.ok(a.score<b.score&&b.score>0);
 assert.ok(expensive.cost>cheap.cost&&expensive.uncovered>cheap.uncovered);
 assert.equal(a.cost,expensive.cost);
 assert.equal(b.cost,cheap.cost);
 assert.ok(a.flexibility<expensive.flexibility);
 assert.equal(t.cash,sample.teams.c23.cash);
 assert.equal(w.moves,0);
});

test('Vaste prijs inclusief termijn en tekengeld, aftrap loon op overdrachtsdatum, verkoop nooit als dekking',()=>{
 const {w,t,need,players}=fixture();
 const report=R.report9(w,t,players[1]);
 t.cash=1000;
 const deal={willing:true,weekly:1,years:3,role:5,fee:2};
 const run=(o={})=>R.strategy42(w,t,report,need(),8,{fee:81,deal,...o});
 const direct=run(),later=run({now:41}),waiver=run({sellOn:20});
 assert.equal(direct.weeks,156);
 assert.equal(direct.cost,81+2+156);
 assert.equal(later.cost,direct.cost);
 assert.equal(later.instalment,40);
 assert.equal(direct.upfront-later.upfront,40);
 assert.equal(waiver.cost,direct.cost);
 assert.ok(waiver.marketable<direct.marketable&&waiver.score<direct.score);
 assert.ok(direct.score!==later.score);
 assert.equal(run({deal:{...deal,years:2}}).cost,direct.cost-52);
 w.day=90;
 const summer=run({start:164});
 assert.equal(summer.weeks,52*(1-D.portion11(w,164))+156);
 assert.equal(summer.cost,summer.weeks+83);
 assert.equal(summer.upfront,83);
 assert.equal(run({start:172}).weeks,156);
 assert.equal(D.due20(w,t),0);
 assert.equal(t.cash,1000);
});

test('Een positieve indruk verplicht tot niets. Onbevestigde en onbetaalbare voorwaarden vallen buiten de keuze',()=>{
 const {w,t,need,players}=fixture();
 const p=R.report9(w,t,players[1]),deal={willing:true,weekly:1,years:2,role:4,fee:2};
 const assess=(q,fee=0)=>R.strategy42(w,t,p,need(),.01,{fee,deal:q});
 assert.ok(F.commitment42(w,t,p,deal).ok);
 assert.ok(Number.isFinite(assess(deal).score)&&assess(deal).score<0);
 for(const willing of [false,undefined])assert.equal(assess({...deal,willing}).score,-Infinity);
 assert.equal(assess(deal,Math.ceil(t.cash)).score,-Infinity);
 const before=assess(deal);
 players[1].power=1;players[1].potential=99;
 assert.deepEqual(assess(deal),before);
});
