import {oudeBeginstand} from './beginstand.mjs';
// De uitstelproef gebruikt de start waarin Almería de tiende beschikbare Zweed onder contract heeft.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_player_profile:UI,core_match_stats:M}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_abroad:B,world_international:I,world_international_duty:N,
 world_deals:D,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901),world=()=>structuredClone(sample);
const save=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
for(const [start,late,game,first,end] of [[39,40,41,40,44],[68,69,70,69,73],[96,96,96,97,98]]){
 test('T1 Late Zweedse oproep voor een competitieduel op dag '+game+' · ook bij herladen',async()=>{
  for(const left of [4,5]){
   const w=oudeBeginstand(23901),local=w.teams.c121;
   w.day=start;
   // Isolate this real national fixture and the real Almería schedule.
   // For the last window use the same national opponents on the later date.
   const initial=w.fixtures.find(f=>f.type==='intl'&&[f.h,f.a].includes('nSWE')&&f.day===Math.min(first,69));
   initial.day=first;
   w.fixtures=w.fixtures.filter(f=>f.type!=='intl'||f===initial);
   const match=w.fixtures.find(f=>f.type==='league'&&f.day===game&&[f.h,f.a].includes(local.id));
   const [old,sub]=I.eligibleNationals(w,'nSWE').slice(8,10);
   assert.ok(local.roster.includes(sub));
   for(const p of local.roster.filter(p=>p!==sub).slice(left))p.injuredUntil=end+1;
   N.prepareDuty(w);
   assert.equal(match.day,game);
   assert.ok(w.nationalCamp.squads.nSWE.includes(old.id));
   assert.ok(!N.awayOnDuty(w,sub));
   w.day=late;
   if(game===70)old.suspended20=end+1;
   else old.injuredUntil=end+1;
   const loaded=await save(w);
   for(const state of [w,loaded]){
    const f=state.fixtures.find(x=>x.id===match.id),team=state.teams[local.id];
    const player=team.roster.find(p=>p.id===sub.id);
    N.prepareDuty(state);
    assert.ok(N.awayOnDuty(state,player));
    assert.equal(N.needsPostponement(state,team),left<5);
    assert.equal(new Set(state.nationalCamp.squads.nSWE).size,9);
    assert.equal(f.day>game,left<5);
    if(left<5){
     assert.ok(f.day>=end+2);assert.equal(f.originalDay,game);assert.equal(f.postponedFor,local.id);
     assert.ok(!state.fixtures.some(other=>other!==f&&Math.abs(other.day-f.day)<2&&[f.h,f.a].some(id=>[other.h,other.a].includes(id))));
    }
    const before=structuredClone(f);
    N.prepareDuty(state);
    assert.deepEqual(f,before);
   }
   console.log('Late oproep',local.name,sub.name,game,left,match.day);
  }
 });
}
test('T2 Een speler zonder lopend contract houdt zijn laatste werkgever en zijn eerste club apart',async()=>{
 const w=world(),first=w.teams.c0,p=first.roster.pop(),last=B.employer42(w,'extBEL');
 w.day=172;
 const club=p.life20.first;
 assert.equal(club,first.id);
 p.prior20=D.previous42(w,last,p);
 p.contract=0;p.free20=1;
 w.free.push(p);
 const loaded=await save(w);
 const freed=loaded.free.find(x=>x.id===p.id);
 D.retire20(loaded,freed);
 const archive=loaded.globe20.retired.find(x=>x[0]===p.id);
 assert.equal(JSON.parse(archive[9]).first,club);
 assert.equal(archive[8],last.id);
 assert.equal(JSON.parse(archive[9]).endDay44,172);
});
test('T3 Inzet bij buitenlandse huur staat in het profiel en archief, buiten de officiële minuten',async()=>{
 const w=world(),t=w.teams.c0,p=t.roster[5];
 w.day=26;
 assert.ok(B.lend44(w,t,p,.75,'extBEL'));
 B.settle42(w);
 const borrower=B.employer42(w,'extBEL');
 assert.ok(borrower.roster.includes(p));
 w.day=27;B.day42(w);
 const estimate=p.growth12.outside42;
 assert.ok(estimate>0);
 const label=M.minuteText21(estimate)+'′ geschat in het buitenland';
 const visible=(html,expected=true)=>{
  assert.ok(html.includes('België'));
  assert.equal(html.includes(label),expected);
  assert.ok(!html.includes('0′ bij'));
 };
 visible(UI.season12(w,p));
 w.day=172;I.finishDepth12(w);
 L.returnLoans(w);
 const row=p.development.at(-1);
 assert.equal(row.outside42,estimate);
 assert.equal(row.minutes,0);
 assert.equal(row.loanMinutes,0);
 visible(UI.season12(w,p));
 const loaded=await save(w);
 const person=loaded.teams.c0.roster.find(x=>x.id===p.id);
 D.retire20(loaded,person,loaded.teams.c0);
 const past=JSON.parse(loaded.globe20.retired.find(x=>x[0]===p.id)[9]);
 assert.equal(past.min,0);
 assert.equal(past.outside42,estimate);
 visible(UI.archive12(loaded,past));
 // Existing archives only know the total, never infer a season's share.
 const legacy=structuredClone(past);
 for(const line of legacy.progress12)line.length=7;
 visible(UI.archive12(loaded,legacy),false);
 console.log('Huur bij',borrower.name,p.id,estimate,'officieel',row.minutes);
});

// No world clock, fixtures or contracts are processed here. Work only
// with detached copies of every applicant and the applicant's own school.
test('T4 Drie onafhankelijke lichtingen · zelfde oefentijd en speelruimte per persoon, geen omzetting van kansen in officiële cijfers',async()=>{
 const {core_players:P,talent29:T}=await engine();
 const keys=['power','aim','mass','stamina'];
 const shape=rows=>Object.fromEntries([70,80,85,90,93,95].map(k=>[k,rows.filter(x=>x>=k).length]));
 const median=rows=>rows.toSorted((a,b)=>a-b)[Math.floor(rows.length/2)];
 for(const seed of [23901,23902,78937]){
  const w=C.createWorld(null,seed);w.day=1;C.academy14.open(w);
  const schools=Object.values(w.teams).concat(B.schools42(w));
  const jobs=schools.flatMap(t=>t.roster.filter(p=>!p.young42)).concat(w.free);
  const cohort=schools.flatMap(t=>T.list(w,t).map(p=>({p,t,education:T.staff(t).education})));
  const entry=cohort.map(x=>P.overall(x.p));
  const options=[];
  for(const minutes of [0,900]){
   const peak=[],end=[],examples=[];
   for(const {p:person,t,education} of cohort){
    const p=structuredClone(person),start=P.overall(p);
    let top=start;
    for(let step=0;step<10;step++,p.age++){
     const scope={...w,day:172,year:1+step};
     const cycle=D.cycle12(scope,p);
     // A local estimate counted only outside the official match ledger.
     cycle.work42=[172,172,172,172*education];
     cycle.outside42=minutes;
     cycle.outsideTest42=keys.map(key=>Math.min(99,p[key]+4)*minutes);
     const row=D.develop12(scope,t,p);
     assert.equal(row.minutes,0);
     assert.equal(row.intl,0);
     assert.equal(row.outside42||0,minutes);
     assert.equal(D.develop12(scope,t,p),row);
     top=Math.max(top,row.after);
    }
    assert.equal(p.life20.outside42||0,10*minutes);assert.equal(p.life20.min,0);
    peak.push(top);end.push(P.overall(p));
    if(start<80&&top>=90)examples.push([p.id,p.name,start,top,P.overall(p)]);
   }
   options.push({minutes,peak:shape(peak),end:shape(end),examples});
  }
  assert.equal(w.year,1);assert.equal(w.day,1);
  assert.ok(cohort.every(x=>!x.p.development?.length));
  const active=jobs.map(P.overall);
  console.log('T4',JSON.stringify({seed,n:entry.length,outside:cohort.filter(x=>x.t.outside42).length,
    youth:median(entry),active:median(active),entry:shape(entry),market:shape(active),options}));
 }
});
