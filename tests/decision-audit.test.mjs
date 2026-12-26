import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {observeDecisions} from '../tools/decision-audit.mjs';

test('vrije en internationale biedingen tellen eenmaal, los van werkelijke registratie',t=>{
 const dir=mkdtempSync('dist/biedingen-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const buyer={id:'a',roster:[]},p={id:'vrij',rating:81},kid={id:'talent',rating:87,young42:true,race29:{due:4,offers:[{club:'b'}]}};
 const w={year:1,day:4,teams:{a:buyer,b:{id:'b',roster:[]}},globe20:{nations:{nARG:{depth21:[kid],employer42:{id:'extARG'}}}},
  tenders28:[],crossBids42:[{year:1,due:4,id:'ander',to:'a',from:'extARG',fee:41}]};
 const audit={players:{overall:p=>p.rating},market:{
  hold28(w,t,b){w.tenders28.push({owner:'free',id:p.id,buyer:t.id,due:4,deal:b.deal});return true},
  resolve28(w){w.tenders28=[];buyer.roster.push(p)}
 },abroad:{settle42(w){w.foreignFlows42=[{id:'ander',club:'a',external:'extARG',fee:-41}];buyer.roster.push({id:'ander',rating:84});w.crossBids42=[]}},
 youth:{review(){}}};
 const observer=observeDecisions(audit,w,dir);
 for(const t of Object.values(w.teams))assert.ok(audit.market.hold28(w,t,{p,deal:{weekly:4,fee:6,years:3,role:2}}));
 audit.market.resolve28(w);audit.youth.review(w);audit.abroad.settle42(w);
 observer.close('checkpoint');
 const events=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s));
 const get=k=>events.filter(e=>e.event===k);
 assert.equal(get('free-proposal').length,2);assert.equal(get('free-resolution')[0].winner,'a');
 assert.equal(get('cross-resolution')[0].flow.fee,-41);assert.equal(get('academy-offers')[0].club,'extARG');
 assert.deepEqual(events.filter(e=>e.arrive).map(e=>e.arrive[0][0]),['vrij','ander']);
});

test('De waarnemer van een persoonlijke afwijzing en betaaltoets verandert geen keuze of opgeslagen veld',async t=>{
 const {engine}=await import('./bundle.mjs');
 const audit=async()=>{
  const {world_career:C,world_deals:deals,world_market:market,world_prices:prices,world_recruitment:recruitment,world_loans:loans,core_players:players}=await engine();
  return {C,deals,prices,market,recruitment,loans,players};
 };
 const dir=mkdtempSync('dist/voorwaarden-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const normal=await audit(),measured=await audit();
 const a=normal.C.createWorld('c0',23901),b=structuredClone(a);
 const tryOffers=(w,modules)=>{
  const t=w.teams.c1;
  return w.free.flatMap(p=>[0,500000].map(fee=>{
   const review={};
   const choice=modules.deals.aiDeal(w,t,p,null,fee,0,null,fee,undefined,review);
   return {choice,review};
  }));
 };
 const expected=tryOffers(a,normal);
 const observer=observeDecisions(measured,b,dir);
 const actual=tryOffers(b,measured);
 observer.close('checkpoint');
 assert.deepEqual(actual,expected);
 assert.equal(JSON.stringify(a)===JSON.stringify(b),true);
 const events=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().trim().split('\n').map(s=>JSON.parse(s)).filter(r=>r.event==='negotiation');
 assert.equal(events.length,2*a.free.length);
 assert.ok(events.some(e=>e.rejection==='permit'&&e.proposedWeekly>0&&e.reason));
 assert.ok(events.some(e=>e.rejection==='player'&&e.reason));
 for(const [i,e]of events.entries()){
  assert.equal(e.accepted,!!expected[i].choice);assert.equal(!!e.rejection,!e.accepted);
  assert.equal(e.rejection,actual[i].review.rejection);
  assert.equal(e.guaranteed,e.fee);assert.equal(e.cash,b.teams.c1.cash);
 }
});
