import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {serialize,deserialize} from 'node:v8';
import {trendRows} from '../tools/trend-report.mjs';
import {engine} from './bundle.mjs';
import {observeLineups} from '../tools/lineup-audit.mjs';
import {cashSnapshot,marketSnapshot} from '../tools/season-audit.mjs';

test('Metingen volgen de echte basis en markt zonder de wereld, wedstrijd of hervatting te veranderen',async t=>{
 const dir=mkdtempSync('dist/observe-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const {world_career:C,world_tactics:tactics,core_players:players,world_finance:finance,world_jobs:jobs}=await engine();
 const w=C.createWorld(null,24279);
 const f=w.fixtures.find(x=>x.type==='league');
 w.day=f.day;
 const missing=w.teams[f.h].roster[0];
 missing.injuredUntil=w.day+5;
 const left=Object.values(w.teams).find(t=>t.id!==f.h&&t.id!==f.a);
 left.roster=[];
 const before=structuredClone(w);
 marketSnapshot(w,{players,finance,jobs},dir,'test','opening');
 const read=path=>JSON.parse(gunzipSync(readFileSync(dir+'/season-1-'+path+'.json.gz')));
 const opening=read('opening');
 // Summer entrants at the last opening have no later season report.
 for(const club of Object.values(w.teams)){
  assert.deepEqual(opening.clubs[club.id].roster.map(p=>[p.id,p.nat]),club.roster.map(p=>[p.id,p.nat]));
 }
 assert.equal(opening.clubs[left.id].quality,null);
 assert.equal(opening.clubs[left.id].mean,null);
 assert.equal(opening.coaches.length,w.globe20.coaches.length);
 const q=opening.qualityTrends;
 assert.equal(q.overall.incomplete,1);
 assert.equal(q.overall.topFive.n,Object.keys(w.teams).length-1);
 assert.equal(q.allProfessionals.n,q.overall.players.n+w.free.length);
 assert.equal(q.fromStart,null);
 assert.equal(read('market-opening').summary.players.free.n,w.free.length);
 const future=structuredClone(w);
 // The annual market review records the start of an ongoing search.
 for(const p of future.free)p.free20??=future.year;
 future.year++;
 marketSnapshot(future,{players,finance,jobs},dir,'test','opening');
 const nextYear=JSON.parse(gunzipSync(readFileSync(dir+'/season-2-opening.json.gz'))).qualityTrends;
 assert.equal(nextYear.fromStart.quality.same,q.overall.topFive.n);
 assert.deepEqual(nextYear.fromStart,nextYear.fromPrevious);
 const trends=Array.from(trendRows(dir));
 assert.equal(trends.find(r=>r[2]===2&&r[5]==='Alle clubs'&&r[6]==='Beste vijf')[14],q.overall.topFive.n);
 assert.equal(trends.find(r=>r[5]==='Zonder club'&&r[6]==='Trainers')[7],opening.coaches.length);
 assert.equal(trends.find(r=>r[2]===2&&r[5]==='Zonder club'&&r[6]==='Spelers')[28],w.free.length);
 assert.equal(Object.values(q.byDivision).reduce((n,g)=>n+g.clubs,0),q.overall.clubs);
 assert.deepEqual(w,before);
 C.simulateFixture(before,before.fixtures.find(x=>x.id===f.id));
 const original=tactics.opening18;
 let observer=observeLineups({players,tactics});
 C.simulateFixture(w,f);
 assert.deepEqual(w,before);
 const first=observer.rows.get(f.id).teams[0];
 assert.equal(first.unavailable[0].id,missing.id);
 assert.ok(first.top>first.available);
 assert.equal(first.entries.filter(p=>p.start).length,5);
 const restored=deserialize(serialize(observer.rows));
 tactics.opening18=original;
 observer=observeLineups({players,tactics},restored);
 const next=w.fixtures.find(x=>!x.sc&&x.type==='league');
 C.simulateFixture(w,next,true);
 assert.deepEqual(observer.finish(w,dir,'test'),{recorded:2,missing:0,forfeits:0});
 assert.equal(observer.rows.size,0);
 assert.deepEqual(read('lineups').games.map(x=>x.score),[f.sc,next.sc]);
});

test('Kascontrole onderscheidt een extra storting van nieuw geboekte ontvangsten en openstaand loon',t=>{
 const dir=mkdtempSync('dist/cash-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const ledger={year:2,closing:80.25,other:0};
 const w={seed:6,year:3,globe20:{bills:[{amount:27}]},teams:{
  a:{ledger,opening:80.25,cash:110.25,division:1,flows:{sales:30},playerDue11:12,salaryDue22:3,debt20:18},
  b:{ledger,opening:120.25,cash:120.25,division:1},
  c:{ledger:{...ledger,other:-10},opening:80.25,cash:80.25,division:2},
  d:{opening:0,cash:0,division:4}
 }};
 const before=structuredClone(w);
 assert.deepEqual(cashSnapshot(w,dir,'test'),{checked:3,issues:[
  {id:'b',difference:40,unexplained:0},{id:'c',difference:0,unexplained:-10}
 ]});
 const saved=JSON.parse(gunzipSync(readFileSync(dir+'/season-2-cash.json.gz')));
 assert.equal(saved.clubs.a.arrears,15);
 assert.equal(saved.clubs.a.debt,18);
 assert.equal(saved.clubs.a.flows.sales,30);
 assert.equal(saved.clubs.d.difference,null);
 assert.deepEqual(saved.bills,w.globe20.bills);
 assert.deepEqual(w,before);
});

test('Registratie van onderhandeling en jeugd beïnvloedt de markt niet',async t=>{
 const {observeDecisions}=await import('../tools/decision-audit.mjs');
 const dir=mkdtempSync('dist/observe-');
 t.after(()=>rmSync(dir,{recursive:true}));
 const {world_career:C,world_loans:loans,world_deals:deals,world_prices:prices,world_recruitment:recruitment,core_players:players,talent29:youth}=await engine();
 const w=C.createWorld('c0',23901),plain=structuredClone(w);
 C.advance(plain,{until:1,stop:false});
 const trace=observeDecisions({loans,deals,prices,recruitment,players,youth},w,dir);
 C.advance(w,{until:1,stop:false});
 trace.close('checkpoint');
 assert.deepEqual(w,plain);
 const rows=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().trim().split('\n').map(line=>JSON.parse(line));
 assert(rows.some(row=>row.event==='negotiation'&&row.player&&row.club));
 assert(rows.some(row=>row.event==='academy-offers'||row.event==='academy'));
});
