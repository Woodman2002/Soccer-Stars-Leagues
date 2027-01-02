import {oudeBeginstand} from './beginstand.mjs';
// De twee oorspronkelijke biedgrenzen gaan over de oude vrije markt.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
import {observeDecisions} from '../tools/decision-audit.mjs';
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R,world_prices:P}=await engine();
const sample=C.createWorld('c0',23901);
test('Eerdere afwijzing geeft ruimte voor andere namen tot informatie of betaalmoment verandert',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32;
 t.cash=3;t.roster.splice(2);
 w.teams={c0:{...w.teams.c0,roster:[]},c32:t};w.globe20.nations={};
 for(const p of t.roster)p.contract=2;
 // The revised bench plan no longer adds two regular substitutes to
 // every rotation slot. This changes the wage band of the first search.
 const cover=R.recruitmentNeed(t,R.view14(w,t)).coverPlan;
 assert.equal(cover.available,2);assert.equal(cover.registration,3);
 assert.equal(Math.round(cover.weekly*1000),240);
 R.recruitBetweenSeasons(w,()=>.999,true);
 assert.equal(t.quoted43.until,3);
 const originalIds=new Set(t.quoted43.ids);
 assert.equal(originalIds.size,13);
 assert.equal(t.quoted43.reasons44.filter(x=>x==='player').length,10);
 assert.equal(t.quoted43.reasons44.filter(x=>x==='permit').length,3);
 assert.equal(t.quoted43.reasons44[t.quoted43.ids.indexOf('pss0wty-0')],'player');
 // Bij twee spelers liggen vijf plaatsen open voor de vijf starters en twee wissels.
 // Een ruimere marktverkenning verandert ook welke spelers worden gebeld.
 assert.equal(R.exposure14(w,t).gap,5);
 const original=D.aiDeal;
 function search(day,change){
  const copy=JSON.parse(JSON.stringify(w)),u=copy.teams.c32;
  copy.day=day;
  change(u);
  const calls=new Set();
  D.aiDeal=(...args)=>{if(!args[3])calls.add(args[2].id);return original(...args)};
  try{R.recruitBetweenSeasons(copy,()=>.999,true)}finally{D.aiDeal=original}
  assert.equal(calls.size,20);
  return new Set([...calls].filter(id=>originalIds.has(id)));
 }
 const clear=u=>{delete u.quoted43};
 for(const day of [1,t.quoted43.until-1,t.quoted43.until]){
  const without=search(day,clear);
  assert.equal(without.size,10);
  assert.deepEqual(search(day,()=>{}),day<t.quoted43.until?new Set():without);
 }
 const retry=search(1,clear);
 assert.deepEqual(search(1,u=>u.cash+=.001),retry);
 assert.deepEqual(search(1,u=>u.roster[0].mood17.role--),retry);
 assert.deepEqual(search(1,u=>u.roster[0].week17=.01),retry);
});
test('Een vrije speler kan twee dagen later van werkgever veranderen, mits de nieuwe voorwaarden hem bevallen',()=>{
 const w=oudeBeginstand(23901),first=w.teams.c0,second=w.teams.c1,p=w.free.find(x=>x.id==='pvjfsde-0');
 const firstCash=first.cash,secondCash=second.cash;
 w.day=24;
 const initial=D.proposal(w,second,p,null,3);
 assert.equal(initial.willing,true);
 assert.ok(M.offer(w,'free',p.id,0,3,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);
 assert.equal(first.cash,firstCash-6);
 assert.equal(p.week17,.69);assert.equal(p.contract,3);
 assert.equal(first.roster.includes(p),true);
 assert.equal(w.free.includes(p),false);
 w.day=26;w.club=second.id;
 const recent=P.recent28(w,first,p);
 assert.ok(recent>0&&recent<1);
 assert.equal(M.offer(w,'free',p.id,0),false);
 const refused=structuredClone(w);
 assert.ok(M.offer(refused,first.id,p.id,775,3,0,undefined,.001,{today14:true}));
 M.settleOffers(refused);
 assert.equal(refused.teams.c1.cash,secondCash);
 assert.equal(refused.teams.c0.cash,firstCash-6);
 assert.equal(refused.moves,1);
 assert.ok(M.offer(w,first.id,p.id,775,3,0,undefined,undefined,{today14:true}));
 M.settleOffers(w);M.settleOffers(w);
 assert.equal(first.roster.includes(p),false);
 assert.equal(second.roster.includes(p),true);
 assert.equal(first.cash,firstCash-6+775);
 assert.equal(second.cash,secondCash-775-2);
 assert.equal(p.week17,.79);assert.equal(w.moves,2);
});
test('Een voorcontract overleeft het faillissement van de oude club. Bij pensioen of wegvallen van de nieuwe club vervalt het zonder restitutie',async context=>{
 const dir=mkdtempSync('dist/marktgrens44-');
 context.after(()=>rmSync(dir,{recursive:true}));
 for(const why of ['pensioen','oud','nieuw']){
  const {world_market:market,world_deals:deals,world_abroad:abroad,core_players:players}=await engine();
  const w=structuredClone(sample),s=w.teams.c0,t=w.teams.c35,p=s.roster.find(a=>a.id==='p11iec7e-1');
  w.day=86;p.contract=1;
  const observer=observeDecisions({market,deals,abroad,players},w,dir);
  const cash=t.cash,quote=abroad.contract42(w,t,null,p,3);
  const reply=market.preBid42(w,t,s,p,{role:quote.role,years:quote.years,weekly:quote.weekly,sign:quote.fee});
  w.day=reply.due;market.resolvePre42(w);
  assert.equal(market.agreement14(w,p).to,t.id);
  assert.equal(t.cash,cash-quote.fee);
  if(why==='pensioen'){
   observer.flush();
   s.roster.splice(s.roster.indexOf(p),1);
   (w.globe20.retired??=[]).push([p.id,p.name]);
   w.year++;w.day=0;
   market.arrivePre42(w);market.arrivePre42(w);
  }else{
   const failed=why==='oud'?s:t;
   failed.insolvent22=true;
   market.endPre42(w,failed);market.endPre42(w,failed);
   if(why==='oud'){
    assert.equal(market.agreement14(w,p).to,t.id);
    observer.flush();
    s.roster.splice(s.roster.indexOf(p),1);
    p.prior20={club:s.id,year:w.year,exit42:'insolvent'};p.contract=0;w.free.push(p);
    w.year++;w.day=0;
    market.arrivePre42(w);market.arrivePre42(w);
   }
  }
  observer.close('einde');
  assert.equal(t.cash,cash-quote.fee);
  assert.equal(t.roster.includes(p),why==='oud');
  assert.equal(market.agreement14(w,p),null);
  assert.equal(market.summers42(w,t).weekly,0);
 }
 const rows=[1,2].flatMap(n=>gunzipSync(readFileSync(dir+'/season-'+n+'-events.jsonl.gz')).toString().trim().split('\n').map(JSON.parse));
 assert.equal(rows.filter(e=>e.event==='pre-decision'&&e.winner==='c35').length,3);
 assert.equal(rows.filter(e=>e.event==='pre-cancel44').length,1);
 assert.equal(rows.filter(e=>e.event==='pre-arrival'&&e.why==='registered').length,1);
 assert.equal(rows.filter(e=>e.event==='pre-arrival'&&e.why==='retired').length,1);
});
test('Een geldige latere concurrent kan winnen tot de echte beslisdag bij beide technische volgordes',async()=>{
 const source=freeWorld(C,123);
 for(const reversed of [false,true]){
  const {world_market:market,world_abroad:abroad}=await engine();
  const w=structuredClone(source);
  w.day=25;w.unemployed20={year:w.year};
  const p=w.free.find(x=>x.id==='p1dyb8f2-1');
  for(const [i,t] of [w.teams.c0,w.teams.c1].entries()){
   t.cash=25000;
   w.day=25+i;
   const q=abroad.contract42(w,t,null,p),deal={...q,weekly:3+i};
   market.hold28(w,t,{p,fee:0,deal},true,['c0','c1']);
  }
  if(reversed)w.tenders28.reverse();
  w.day=w.tenders28[0].due;
  assert.ok(w.day>=26);
  assert.ok(w.tenders28.every(x=>market.liveCandidate44(w,p,x)));
  market.resolve28(w,true);
  assert.equal(w.teams.c1.roster.find(a=>a.id===p.id)?.week17,4);
 }
});
