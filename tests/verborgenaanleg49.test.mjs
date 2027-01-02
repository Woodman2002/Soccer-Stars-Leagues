import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_player_profile:UI,ui_career:Desk}=await engine('ui/game.js','ui/team-picker.js',src=>
 src.replace('return {careerAction,getW,','return {read49(world,t,p){w=world;return schoolRow29(t,p)},careerAction,getW,'));
const {world_career:C,world_deals:D,world_recruitment:R,world_market:M,world_prices:P,core_players:U,talent29:T}=await engine();
const sample=oudeBeginstand(23901);sample.day=1;C.academy14.open(sample);
const [low,high]=await Promise.all([0,1].map(async value=>{
 const engine0=await engine('world/game-worker.js',undefined,s=>{
  const k='function ability12(p,key){';
  assert.equal(s.split(k).length,2);
  return s.replace(k,k+'return '+value+';');
 });
 return engine0.core_players;
}));
function compare(p,team,read){
 const previous=p.potential;
 try{
  const variants=[low,high].map(m=>m.estimate12(p,team));
  const evidence=variants.map(value=>{p.potential=value;return read()});
  assert.deepEqual(evidence[0],evidence[1],team.name+' · '+p.name);
  return variants[0]!==variants[1];
 }finally{p.potential=previous}
}

test('H-A07 · alle bekende opleidingstalenten van 36 clubs bij gelijkblijvende waarnemingen',t=>{
 const w=structuredClone(sample),clubs=Object.values(w.teams);
 let seen=0,distinct=0,home=0;
 for(const buyer of clubs.slice(0,36)){
  const depth=R.view14(w,buyer),need=R.recruitmentNeed(buyer,depth);
  for(const school of clubs)for(const p of T.list(w,school)){
   if(!T.seen(w,buyer,school,p))continue;
   seen++;home+=+(school===buyer);
   const report=()=>{
    const peak=D.potential12(w,buyer,p),scout=R.report9(w,buyer,p);
    assert.equal(scout.potential,peak.estimate);
    const score=T.wanted(w,buyer,school,p,depth,need);
    return {peak,scout,score};
   };
   distinct+=+compare(p,school,report);
  }
 }
 assert.ok(home>0&&seen>home&&distinct>seen/2);
 t.diagnostic(JSON.stringify({seen,distinct,home}));
});

test('H-A07 · spelerkaart van eigen, andere en jonge speler toont gemeten kwaliteiten',()=>{
 const w=structuredClone(sample),buyer=w.teams.c0;
 for(const school of [buyer,w.teams.c1]){
  const young=T.list(w,school)[0];
  const player=school.roster.toSorted((a,b)=>a.age-b.age)[0];
  for(const p of [player,young]){
   const card=()=>p===young?Desk.read49(w,school,p):UI.playerDetails(p,w);
   const peak=D.potential12(w,buyer,p);
   assert.ok(card().includes(peak.low+'–'+peak.high));
   assert.ok(compare(p,school,card));
  }
 }
 const specialist=buyer.roster.find(p=>['Regisseur','Afmaker','Loper','Anker'].includes(p.profile));
 assert.ok(specialist);
 assert.doesNotMatch(UI.playerDetails(specialist,w),/wijst op een aanleg/);
});

test('H-A07 · dezelfde werkgever en kennis geven de mens en de AI hetzelfde oordeel',()=>{
 const w=structuredClone(sample),t=w.teams.c0,school=w.teams.c1;
 const player=school.roster.toSorted((a,b)=>a.age-b.age)[0];
 for(const p of [player,T.list(w,school)[0]]){
  w.reports15=[];w.watchlist=[];
  for(const gain of [0,39,52]){
   (t.eyes29??={})[p.id]=[w.year,0,0,gain];
   const assess=()=>{
    const report=R.report9(w,t,p);
    return {report,value:U.value(report),peak:D.potential12(w,t,p),year:D.outlook44(w,t,p)};
   };
   assert.ok(D.controls42(w,t));
   const human=assess();
   assert.deepEqual(M.guess20(w,p,'potential'),[human.peak.low,human.peak.high,human.peak.estimate]);
   assert.equal(human.report.potential,human.peak.estimate);
   w.unemployed20={year:w.year,day:w.day};
   assert.equal(D.controls42(w,t),false);
   assert.deepEqual(assess(),human);
   assert.ok(compare(p,school,assess));
   delete w.unemployed20;
  }
 }
});

test('H-A07 · waarde, onderhandeling en groeiverwachting lezen geen intern cijfer',()=>{
 const w=structuredClone(sample),t=w.teams.c0,s=w.teams.c1;
 const p=s.roster.toSorted((a,b)=>a.age-b.age)[0];
 const observe=()=>{
  const report=R.report9(w,t,p);
  return {value:U.value(p),quoted:U.value(report),ask:P.askingPrice(w,s,p,0,t),
   offer:D.opening42(w,t,report,report.week17),renew:D.opening42(w,s,p,U.wage(p),{renew:true}),
   neutral:D.potential12(w,null,p)};
 };
 assert.ok(compare(p,s,observe));
 const actual=observe();
 Object.defineProperty(p,'potential',{enumerable:false,get:()=>assert.fail('Interne piek uitgelezen')});
 assert.deepEqual(observe(),actual);
 const before=D.potential12(w,s,p);
 const other=D.potential12(w,t,p);
 p.life20={...p.life20,lost:111,inj:21};
 assert.deepEqual(observe(),actual);
 p.development=[{},null,{before:60,after:67,minutes:1200}];
 assert.ok(D.potential12(w,s,p).estimate>before.estimate);
 assert.deepEqual(D.potential12(w,t,p),other);
});
