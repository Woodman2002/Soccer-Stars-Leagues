import {oudeBeginstand} from './beginstand.mjs';
// Behoud het oorspronkelijke tekort en het daarbij passende pakket van de wachtkamerclub.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
import {freeWorld} from './free-fixture42.mjs';
import {observeDecisions} from '../tools/decision-audit.mjs';

const {world_career:C,world_finance:F,world_recruitment:R,world_market:M,world_deals:D}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:UI,ui_shared:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld('c0',23901);

function quotes(){
 const w=structuredClone(sample),t=w.teams.c237;
 w.day=17;t.pending22=true;t.cash=500;
 t.roster.splice(2);
 for(const p of t.roster){p.week17=.1;p.contract=2}
 w.fixtures=w.fixtures.filter(f=>f.h!==t.id&&f.a!==t.id);
 const offer=(p,weekly,years,fee)=>({p,seller:null,fee:0,deal:{weekly,years,fee,willing:true},fit:4});
 const offers=[offer(w.free[0],.118,1,1),offer(w.free[1],.159,2,2),offer(w.free[2],.372,3,7)];
 return {w,t,offers};
}

test('Drie aparte kandidaten, betaaldagen, looptijd, termijnen en het risico van één gemist akkoord',()=>{
 const {w,t,offers}=quotes();
 const initial=JSON.stringify(w);
 const group=R.package44(w,t,offers);
 assert.equal(JSON.stringify(w),initial);
 assert.ok(group.ok,group.reason);
 assert.equal(group.fee,10);assert.equal(group.instalment,0);
 assert.equal(group.weekly,.649);
 assert.deepEqual(group.years.slice(1,3).map(x=>x[1]),[F.round9(52*(.2+.159+.372)),F.round9(52*.372)]);
 const alone=R.package44(w,t,offers.slice(0,1));
 const refusal=R.package44(w,t,offers.slice(0,2));
 assert.equal(alone.missing,2);
 assert.equal(refusal.missing,1);assert.ok(!refusal.ok);
 assert.equal(refusal.cash,refusal.withoutEntry);
 assert.equal(F.round9(group.cash-group.withoutEntry),F.wagePlan10(w,t).admission);
 assert.ok(!R.package44(w,t,[offers[0],offers[0],offers[1]]).ok);
 assert.ok(!R.package44(w,t,offers,490).ok);
 assert.ok(!R.package44(w,t,offers,0,45).ok);
 const refusalTerms={...offers[2].deal,willing:false};
 assert.ok(!R.package44(w,t,[offers[0],offers[1],{...offers[2],deal:refusalTerms}]).ok);
 const late={...offers[2],due:18};
 assert.match(R.package44(w,t,[offers[0],offers[1],late]).reason,/tijdig/);
 w.day=18;assert.match(R.package44(w,t,offers).reason,/gesloten/);
});

test('Werkelijke verschillende offertes kunnen samen goedkoper zijn dan drie keer de duurste speler',()=>{
 const {w,t,offers}=quotes();
 const seller=w.teams.c0;
 offers[2].seller=seller;offers[2].p=seller.roster[0];
 offers[2].fee=25;offers[2].deal.options20={split:true};
 const result=R.package44(w,t,offers);
 assert.ok(result.ok,result.reason);
 assert.equal(result.fee,23);assert.equal(result.instalment,12);
 assert.equal(result.years[1][2],12);
 assert.ok(result.weekly<3*offers[2].deal.weekly);
 assert.ok(result.weekly>3*offers[0].deal.weekly);
 assert.equal(result.weekly,R.package44(w,t,offers.toReversed()).weekly);
 const previous=result.years;
 w.club=t.id;
 assert.deepEqual(R.package44(w,t,offers).years,previous);
 t.watch11={level:6,ban:true};assert.ok(!R.package44(w,t,offers).ok);
});

test('Automatische keuze vergelijkt complete eigen offertes en weigeringen en kan dezelfde dag meer dan één speler benaderen',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32;
 t.cash=20;t.roster.splice(2);for(const p of t.roster)p.contract=2;
 w.teams={c0:{...w.teams.c0,roster:[]},c32:t};w.globe20.nations={};
 const before=JSON.stringify(w),comparison=R.combinations44;
 let team;
 R.combinations44=(...args)=>{
  const result=comparison(...args);
  if(args[1]===t)team=result;
  return result;
 };
 try{R.recruitBetweenSeasons(w,()=>.999,true)}finally{R.combinations44=comparison}
 assert.ok(team.alternatives.length>1);
 assert.ok(team.alternatives.some(x=>x.ok)&&team.alternatives.some(x=>!x.ok));
 assert.equal(team.selected?.length,3);
 const signed=t.roster.slice(2),waiting=w.tenders28?.filter(o=>o.buyer===t.id)||[];
 assert.ok(signed.length>=1&&signed.length+waiting.length>=2);
 assert.equal(new Set([...signed,...waiting].map(p=>p.id)).size,signed.length+waiting.length);
 assert.ok(signed.every(p=>!w.free.includes(p)));
 assert.ok(waiting.every(o=>w.free.some(p=>p.id===o.id)));
 const copy=JSON.parse(before);copy.club=t.id;
 R.recruitBetweenSeasons(copy,()=>.999,true);
 assert.equal(copy.teams.c32.roster.length,2);
 assert.equal(copy.teams.c32.cash,20);
});

test('Eigenaar en manager kunnen hun eigen biedingen begroten zonder spelers te registreren',()=>{
 const {w,t,offers}=quotes();
 const rows=offers.map(({p,deal})=>({id:p.id,owner:'free',bid:0,due:17,expires:17,
  signing:deal.fee,years:deal.years,week17:deal.weekly,state:'open'}));
 w.club=t.id;w.offers=rows;
 const expected=R.package44(w,t,offers);
 const html=UI.groupOffers44(w,t);
 assert.ok(html.includes('3 open biedingen'));
 assert.ok(html.includes(S.cash(expected.room)));
 for(const {p} of offers)assert.ok(html.includes(p.name));
 w.club='c0';w.offers=[];assert.equal(UI.groupOffers44(w,t),'');
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:65}}};t.offers22=rows;
 assert.equal(UI.groupOffers44(w,t),html);
 delete rows[2].years;
 assert.equal(UI.groupOffers44(w,t),html);
 assert.ok(!Object.hasOwn(rows[2],'years'));
 rows[0].state='counter';assert.ok(UI.groupOffers44(w,t).includes('nog spelers'));
 assert.equal(t.roster.length,2);assert.equal(t.cash,500);
});

test('Over daggrenzen telt alleen een geldig, tijdig bod, onafhankelijk van de interne volgorde',async context=>{
 const dir=mkdtempSync('dist/markt44-');
 context.after(()=>rmSync(dir,{recursive:true}));
 const base=freeWorld(C,123);
 for(const reversed of [false,true]){
  const {world_market:market,world_deals:deals,world_abroad:abroad,core_players:players}=await engine();
  const w=structuredClone(base);
  w.day=25;w.unemployed20={year:w.year};
  const p=w.free.find(x=>x.id==='p1dyb8f2-1');
  const observer=observeDecisions({market,deals,abroad,players},w,dir);
  for(const [i,t] of [w.teams.c0,w.teams.c1].entries()){
   t.cash=25000;
   w.day=25+i;
   const q=abroad.contract42(w,t,null,p),deal={...q,weekly:3+i};
   market.hold28(w,t,{p,fee:0,deal},true,['c0','c1']);
  }
  if(reversed)w.tenders28.reverse();
  w.day=27;w.teams.c1.cash=-1;market.resolve28(w,true);observer.close('close');
  assert.equal(w.teams.c0.roster.find(a=>a.id===p.id)?.week17,3);
 }
 const rows=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().trim().split('\n')
  .map(JSON.parse).filter(e=>e.event==='live-choices44'&&e.bids.length===2);
 assert.equal(rows.length,2);
 for(const row of rows)assert.deepEqual(row.bids.map(x=>[x.day,x.valid]).sort(),[[25,true],[26,false]]);
});

test('Een concurrerend bod in termijnen vereist nu de aanbetaling plus tekengeld',()=>{
 const w=structuredClone(sample),buyer=w.teams.c1,p=w.teams.c0.roster[0],rival=w.teams.c2;
 w.incoming={owner:w.club,id:p.id,buyer:rival.id,price:101,until:w.day,
  deal17:{weekly:2,fee:2,options20:{split:true}}};
 rival.cash=53;
 assert.equal(D.agent28(w,buyer,p).alternative,2);
 rival.cash=52.999;assert.equal(D.agent28(w,buyer,p).alternative,0);
 rival.cash=53;w.incoming.deal17.options20.split=false;
 assert.equal(D.agent28(w,buyer,p).alternative,0);
});
