import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_coach_record:R,hall32:H,world_coach_market:M,world_jobs:J,world_international:I,world_deals:D,
 data_nations:N,core_random:{random,hash},world_season_record:archive}=await engine();
const {ui_coach_record:U,world_coach_market:market}=await engine('ui/game.js','ui/career.js');
const world=()=>C.createWorld('c0',123);
const league='league/Nederland/0';
const draw=(day,c='c0')=>[day,c,league,1,1,0,65,0,65,'c2',0,0,0,0];
const helpers={stat:(...pairs)=>JSON.stringify(pairs),num:String,who:String,line15:(...x)=>JSON.stringify(x),label:String,prize:p=>p[1]};

const sample=world();
test('16-11 · actuele rang, historische prestaties, gelijke standen en ontbrekende meetpunten',()=>{
 const w=structuredClone(sample),t=w.teams.c0,b=w.teams.c1.boss20,y=w.track32;
 const initial=R.ranking(w),J1=J.suitability(w,t,b);
 R.checkpoint(w);
 y.form.me=[draw(3),[6,t.id,league,4,0,120,56,1,57,'c1',0,0,0,0],
 [12,t.id,'cup/Nederland',1,1,60,78,0,52,'c1',0,1,0,1],
 [18,t.id,league,0,0,null,null,null,null,'c3',1,0,0,0]];
 y.form[b.id]=[[4,t.id,league,3,2,110,59,1,49,'c2',0,0,0,0]];
 y.prizes.push([league,'C',b.id,t.id,0,0],[league,'U',b.id,t.id,0,0],[league,'T','me',t.id,11,0]);
 y.form.past=[[1,'old',league,2,0,null,null,null,null,t.id,0,0,0,1]];
 y.clubs.old=['Nederland',3,'Oude club'];
 w.hall32.names.past='Oud-trainer';
 w.hall32.people.past={o:'Portugal'};
 R.invalidate(w);
 const performance=U.comparisons49(w,[y],{nation:'Nederland'}),mine=performance.find(r=>r.id==='me');
 assert.equal(mine.games,4);assert.equal(mine.w,1);assert.equal(mine.d,2);assert.equal(mine.l,1);
 assert.equal(mine.lg,3);assert.equal(mine.pts,4);assert.equal(mine.ppg,4/3);
 assert.equal(mine.measured,3);assert.equal(mine.over,200/3);assert.equal(mine.balance,4);
 assert.equal(mine.awards,1);assert.equal(performance.find(r=>r.id===b.id).up,1);
 const score=U.ranking(w,{metric:'w',place:'Nederland'});
 assert.equal((score.match(/rankPosition34">#1</g)||[]).length,3);
 assert.ok(!score.includes('↑ ')&&!score.includes('↓ '));
 const only=U.ranking(w,{metric:'ppg',place:'Nederland',club:'old'});
 assert.ok(only.includes('Oud-trainer')&&only.includes('Oude club'));
 assert.ok(U.ranking(w,{metric:'over',club:'old'}).includes('Geen gemeten resultaten'));
 assert.ok(!U.ranking(w,{metric:'w',place:'Engeland'}).includes('Oud-trainer'));
 assert.ok(U.ranking(w,{metric:'w',origin:'Portugal'}).includes('Oud-trainer'));
 const cup=U.comparisons49(w,[y],{nation:'Nederland',k:'cup/Nederland'});
 assert.equal(cup.length,1);assert.equal(cup[0].id,'me');assert.equal(cup[0].d,1);assert.equal(cup[0].lg,0);
 assert.ok(U.ranking(w,{metric:'over',minimum:'3'}).includes('67%'));
 assert.ok(U.ranking(w,{metric:'over',minimum:'4'}).includes('Geen gemeten resultaten'));
 assert.ok(U.ranking(w,{metric:'ppg',minimum:'3'}).includes('1,33'));
 assert.ok(U.ranking(w,{metric:'ppg',minimum:'4'}).includes('Geen gemeten resultaten'));
 const ppg=U.ranking(w,{metric:'ppg',club:t.id});
 assert.ok(ppg.includes('1,33'));
 const scoreAfter=R.ranking(w).find(r=>r.id===b.id).rank,before=J.suitability(w,t,b);
 const save=JSON.stringify(w);
 for(const metric of ['score','w','games','balance','ppg','over','prizes','titles','up','awards','win','run']){
  const html=U.ranking(w,{metric,season:'1'});
  assert.ok(!html.includes('NaN')&&!html.includes('undefined'));assert.equal(JSON.stringify(w),save);
 }
 assert.equal(J.suitability(w,t,b),before);
 assert.equal(R.ranking(w).find(r=>r.id===b.id).rank,scoreAfter);
 console.log('16-11',initial.length,mine,scoreAfter,J1,before);
});
test('16-07/10 · terugkeer, maximale som, duur, uitslagen en saldo zonder film',()=>{
 const w=structuredClone(sample),t=w.teams.c0,y=w.track32;
 const add=(day,sc)=>{
  w.day=day;
  H.match(w,{day,type:'league',code:'Nederland/0',sc},[t,w.teams.c1])
 };
 add(4,[2,0]);add(5,[2,2]);add(6,[1,3]);
 H.transaction(w,w.teams.c1.roster[0],'c1',t.id,125,'Koop');
 w.day=9;J.changeEmployer(w,'c1',null,true);H.sync(w);
 w.day=12;J.changeEmployer(w,'c0',null,true);H.sync(w);
 add(16,[4,0]);
 H.transaction(w,w.teams.c1.roster[1],'c1',t.id,430,'Koop');
 y.prizes.push([league,'C','me','c0',0,0]);
 w.fixtures=[];
 const first=U.statistics(w,'me',{spell:'0'},helpers);
 assert.ok(first.includes('"W / G / V","1 – 1 – 1"')&&first.includes('"Saldo",0'));
 assert.ok(first.includes('Uitslagen · 3')&&first.includes('2–0')&&first.includes('2–2')&&first.includes('1–3'));
 const last=U.statistics(w,'me',{spell:'2'},helpers);
 assert.ok(last.includes('Uitslagen · 1')&&last.includes('4–0')&&!last.includes('1–3'));
 const timeline=U.timeline(w,'me',{},helpers);
 assert.ok(timeline.includes('Saldo +4')&&timeline.includes('Saldo 0'));
 assert.ok(timeline.includes('Teamprijzen 1'));
 assert.ok(timeline.includes('125.000')&&timeline.includes('430.000'));
 assert.ok(U.timeline(w,'me',{spell:'0'},helpers).includes('125.000'));
 assert.ok(!U.timeline(w,'me',{spell:'0'},helpers).includes('430.000'));
 console.log('16-07',U.dossier(w,'me').spells,U.dossier(w,'me').fees);
});
test('S-098 · beperkte pagina, nieuwe keuze reset paginanummer, oudere meetreeks telt alleen bekende waarden',()=>{
 const w=structuredClone(sample),y=w.track32;
 y.form.me=Array.from({length:44},(_,i)=>[i+1,'c0',league,i,1,null,56,0,45,'c2',0,0,0,i%2]);
 for(const [page,start,stop] of [['0',43,24],['1',23,4],['2',3,0]]){
  const html=U.statistics(w,'me',{p:page},helpers).split('class="results49">')[1].split('</div>')[0];
  const lines=Array.from(html.matchAll(/","(\d+)–1","/g),x=>+x[1]);
  assert.deepEqual(lines,Array.from({length:start-stop+1},(_,i)=>start-i));
  assert.ok(!html.includes('Boven verwachting'));
 }
});
