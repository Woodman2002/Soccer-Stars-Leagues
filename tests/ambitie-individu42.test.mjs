import {oudeBeginstand} from './beginstand.mjs';
// De twee salaris- en niveaugrenzen en de aflopende contracten zijn die van de oude selectie.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_deals:D,world_recruitment:R,world_market:M,core_players:Q}=await engine();
const sample=C.createWorld('c0',23901);
const fixture=(w=structuredClone(sample))=>{w.day=87;return w};
const player=(t,id)=>t.roster.find(p=>p.id===id);
const peak=w=>player(w.teams.c0,'p11iec7e-1');

test('Een voorcontract geeft geen versoepeling wegens werkloosheid. Dezelfde speler zonder baan weegt dezelfde stap anders',()=>{
 const w=fixture(oudeBeginstand(23901)),t=w.teams.c9,s=w.teams.c0,p=peak(w);w.day=164;
 const terms=()=>B.contract42(w,t,null,p,3,7);
 const q=terms();
 assert.ok(M.preOpen42(w,p));
 assert.equal(q.willing,false);assert.match(q.reason,/sportieve vooruitzicht/);
 assert.equal(M.preCheck42(w,t,s,p,{years:3,weekly:100,sign:q.fee,role:7}).reason,q.reason);
 assert.equal(p.week17,14.942);assert.equal(p.contract,1);
 // Keep the offer for next season in both checks. No fictitious waiting time.
 const saved=JSON.parse(JSON.stringify(w));
 assert.deepEqual(B.contract42(saved,saved.teams.c9,null,peak(saved),3,7),q);
 s.roster.splice(s.roster.indexOf(p),1);
 w.free.push(p);p.prior20=D.previous42(w,s,p);p.free20=w.year;
 p.contract=0;delete p.mood17;
 const free=B.contract42(w,t,null,p,3,7);
 assert.equal(free.access42,q.access42);
 assert.equal(free.willing,true);
});

test('Geen opgelegde carrièreladder. Een 91 wil in de vierde divisie praten, een 60 kan veel loon bij een topclub weigeren',()=>{
 const w=fixture(oudeBeginstand(23901)),strong=player(w.teams.c103,'p1hhsogr-4'),down=w.teams.c24;
 assert.equal(Q.overall(strong),91);assert.equal(down.division,3);
 const step=B.contract42(w,down,null,strong,3,7);
 assert.ok(step.willing&&step.access42>.9);
 const t=w.teams.c36,s=w.teams.c90,p=player(s,'p1xbjgng-6');
 assert.equal(Q.overall(p),60);assert.ok(Q.quality(t)>85);
 const path=()=>B.contract42(w,t,null,p,3,2);
 assert.ok(path().willing);
 p.mood17.recent=Array(9).fill(.95);
 const q=path();
 assert.ok(!q.willing&&q.access42<.01);assert.match(q.reason,/speeltijd/);
 assert.equal(M.preCheck42(w,t,s,p,{years:3,weekly:100,sign:100,role:2}).reason,q.reason);
 assert.match(D.proposal(w,t,p,s,3,2).reason,/speeltijd/);
});

test('Open contracten geven onzekerheid over speeltijd. Getekende vertrekkers tellen niet meer als concurrent',()=>{
 const w=fixture(oudeBeginstand(23901)),p=peak(w);
 for(const id of ['c36','c37']){
  const t=w.teams[id];
  const ask=()=>B.contract42(w,t,null,p,3);
  const q=ask(),path=R.minutes42(w,t,p,q.role,'next');
  assert.equal(q.share42,path.share);assert.ok(q.access42<q.share42);
  const rights=t.roster.filter(x=>x.contract===1);
  assert.ok(rights.length);
  w.summer42=rights.map(x=>({year:w.year,day:w.day,from:t.id,to:'c3',id:x.id,years:3,weekly:x.week17,
    role:x.mood17.role,signing:0,fee:0,start:173,summer42:true}));
  const certain=ask();
  assert.equal(certain.share42,q.share42);
  assert.ok(certain.access42>q.access42);
  assert.ok(certain.minimum<q.minimum);
  // The reservation wage falls in both cases. With Liverpool both requests
  // still fall on the same €100 step. With Chelsea the opening price changes.
  assert.deepEqual([q.weekly,certain.weekly],id==='c36'?[12.7,12.7]:[14.3,14.1]);
  assert.equal(certain.games42,q.games42);
  assert.ok(rights.every(x=>t.roster.includes(x)&&x.contract===1));
  delete w.summer42;
 }
 const other=B.employer42(w,'extHON'),a=player(B.employer42(w,'extNZL'),'p1gitutq-14');
 const outside=B.contract42(w,other,null,a,1,5);
 assert.equal(outside.share42,R.minutes42(w,other,a,5,'next').share);
 assert.ok(outside.access42>0&&outside.access42<outside.share42);
});

test('Internationale ervaring en gemiste speeltijd hebben persoonlijk gewicht, een selectie zonder minuten geeft geen ervaring',()=>{
 const w=fixture(),p=peak(w),t=w.teams.c36;
 const priority=()=>D.persona20(p).minutes;
 const first=priority(),before=B.contract42(w,t,null,p,3);
 p.growth12={intl:0};p.life20.countryMin21=0;
 assert.equal(priority(),first);
 p.growth12.intl=270;p.life20.countryMin21=1080;
 assert.ok(priority()>first);
 const after=B.contract42(w,t,null,p,3);
 assert.equal(after.share42,before.share42);
 assert.ok(after.weekly>before.weekly);
 delete p.growth12;p.life20.countryMin21=0;
 p.mood17.recent=[0,0,0,0,0];
 assert.ok(priority()>first);
 p.mood17.recent.fill(.9);assert.equal(priority(),first);
});

test('Achterstallig spelersloon verandert de risicobeoordeling bij dezelfde positieve kas. Afrekenen herstelt het aanbod',()=>{
 const w=fixture(),p=peak(w),t=w.teams.c3;
 const ask=()=>B.contract42(w,t,null,p,3);
 const cash=t.cash,normal=ask();assert.ok(cash>0);
 t.playerDue11=5*t.roster.reduce((s,x)=>s+x.week17,0);
 const delayed=ask();
 assert.ok(delayed.diff>normal.diff&&delayed.weekly>normal.weekly);
 assert.equal(t.cash,cash);
 t.playerDue11=0;
 assert.deepEqual(ask(),normal);
});

test('Een promotiekans of degradatierisico volgt uit al gespeelde duels. Een nog onbekende uitslag verandert geen offerte',()=>{
 const w=fixture(oudeBeginstand(23901)),p=peak(w),t=w.teams.c9;
 const ask=()=>B.contract42(w,t,null,p,3,7);
 const before=ask();
 const games=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id));
 assert.ok(games.some(f=>f.day<=w.day)&&games.some(f=>f.day>w.day));
 for(const f of games)if(f.day>w.day)f.sc=[3,0];
 assert.deepEqual(ask(),before);
 const run=up=>{
  for(const f of games)if(f.day<=w.day)f.sc=((f.h===t.id)===up)?[2,0]:[0,2];
  return ask();
 };
 assert.ok(run(true).diff<before.diff&&run(false).diff>before.diff);
 assert.equal(t.division,1);
});
