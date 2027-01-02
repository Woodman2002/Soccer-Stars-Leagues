import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const lib=await engine();
const {world_career:C,world_competitions:K,world_coach_market:M,world_deals:D,world_jobs:J,world_finance:F,
 world_prestige:V,core_players:Q,core_ai:A,core_strategy:T}=lib;
const base=C.createWorld('c32',23901);
const copy=structuredClone;
function fixture(){
 const w=copy(base);
 const f=K.fixture(w,0,'c32','c103','friendly','Voorbereiding');
 w.fixtures=[f,...w.fixtures.filter(row=>row!==f)];
 const t=w.teams[f.h],opp=w.teams[f.a];
 assert.ok(Q.quality(opp)>Q.quality(t)+6);
 return {w,f,t,opp};
}
test('De trainer bespreekt de huidige vijftallen, ook bij een omgekeerde reputatie',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const ui=await engine('ui/game.js','ui/substitutions.js');
 for(const api of [M,ui.world_coach_market]){
  const {w,t,opp}=fixture();
  const view=()=>[t,opp].map(team=>api.coachForecast22(w,team).preview);
  const original=view();
  [t.prestige,opp.prestige]=[opp.prestige,t.prestige];
  assert.deepEqual(view(),original);
  assert.match(original[0],/Hun sterkste vijftal/);
  assert.match(original[1],/Ons sterkste vijftal/);
  [t.roster,opp.roster]=[opp.roster,t.roster];
  assert.match(view()[0],/Ons sterkste vijftal/);
  assert.match(view()[1],/Hun sterkste vijftal/);
  opp.roster.length=4;
  assert.doesNotMatch(view()[0],/sterkste vijftal/);
  assert.match(view()[1],/4 beschikbare spelers/);
 }
});

function besluiten(w,t){
 const kandidaten=w.free.map(p=>{
  const q=D.proposal(w,t,p,null,3,4);
  return [p.id,q.diff,q.weekly,q.willing,q.reason];
 });
 return {kas:t.cash,selectie:t.roster.map(x=>x.id),sterkte:Q.quality(t),bevoegd:D.controls42(w,t),
  trainer:J.prospectsLevel(w,t),inkomen:F.marketIncome(w,t),fans:F.fans9(t),zaak:D.ownerValue21(w,t),kosten:F.settlement(w,t).operating,poort:F.gatePlan41(w,t),kandidaten};
}
function wedstrijd(w,f){
 const m=C.matchFor(w,f);
 const plannen=[0,1].map(s=>T.gamePlan(m,s,true));
 const start=m.teams.map(t=>t.roster.map(x=>x.id)),open=m.open18;
 const {actions20,score,stats,public41}=A.simulate(m);
 assert.ok(actions20.length>0);
 return {start,plannen,open,actions20,score,stats,public41};
}
test('Naam, rang in het archief, oorspronkelijke divisie en reeksen zijn geen doelcorrectie of selectiecriterium',()=>{
 const {w,t,f}=fixture();
 assert.equal(D.controls42(w,t),true);
 w.year=3;
 w.history=[2,1].map(year=>({year,clubs:{[t.id]:{division:3,place:4}}}));
 const direct=besluiten(w,t);
 const start=wedstrijd(copy(w),copy(f));
 const rank=x=>V.table(x).find(row=>row.id===t.id).rank;
 for(const [key,change] of Object.entries({
  naam:(x,c)=>{c.name='Real Madrid';c.short='RMA'},
  ranglijst:x=>x.prestige36.initial[t.id].fill(100,0,3),
  begindivisie:x=>x.history.at(-1).clubs[t.id].division=0,
  eindplaats:x=>x.history[0].clubs[t.id].place=1,
  ongeslagen:(x,c)=>c.streak20=100,
  titels:(x,c)=>c.titleRun20=30
 })){
  const x=copy(w),c=x.teams[t.id];
  change(x,c);
  if(key==='ranglijst')assert.ok(rank(x)<rank(w));
  assert.deepEqual(besluiten(x,c),direct,key);
  assert.deepEqual(wedstrijd(x,x.fixtures[0]),start,key);
 }
});

test('Clubverleden, naamsbekendheid en economische reputatie werken door via hun eigen kanalen',()=>{
 const {w,t,f}=fixture();
 const direct=besluiten(w,t),start=wedstrijd(copy(w),copy(f));
 const gelijk=['kas','selectie','sterkte','bevoegd'];
 for(const key of ['history','world','prestige','sport']){
  const x=copy(w),c=x.teams[t.id];
  if(key==='prestige')c.prestige=90;
  else c.rep20[key]=90;
  const na=besluiten(x,c);
  for(const name of gelijk)assert.deepEqual(na[name],direct[name],key+' / '+name);
  if(key==='history'){
   assert.ok(na.zaak.details49.goodwill>direct.zaak.details49.goodwill);
   assert.ok(na.poort>direct.poort&&na.kosten>direct.kosten);
   assert.ok(na.zaak.shortfall>direct.zaak.shortfall);
   const nav=z=>Math.round(z.zaak.details49.assets+z.kas-z.zaak.due-z.zaak.shortfall+z.zaak.outlook);
   assert.equal(nav(na),na.zaak.value);
   assert.equal(nav(direct),direct.zaak.value);
   assert.deepEqual(na.kandidaten,direct.kandidaten);
   assert.equal(na.trainer,direct.trainer);
   // A previous save without recorded supporters uses a fallback.
   const old={...c};delete old.fans9;
   assert.ok(F.fans9(old)>F.fans9({...old,rep20:t.rep20}));
  }
  if(key==='sport'||key==='prestige')assert.ok(na.trainer>direct.trainer);
  if(key==='world'||key==='prestige')assert.ok(na.kandidaten.some((row,i)=>row[1]<direct.kandidaten[i][1]));
  if(key==='prestige')assert.ok(na.inkomen>direct.inkomen);
  const anders=na.kandidaten.filter((row,i)=>row[3]!==direct.kandidaten[i][3]);
  if(key==='prestige')assert.ok(anders.length>0);
  const regel=z=>[z.zaak.value,z.inkomen,z.trainer,z.fans,z.kandidaten.filter(row=>row[3]).length,z.zaak.details49.goodwill,z.zaak.shortfall,z.kosten,z.poort];
  console.log(key,JSON.stringify([regel(direct),regel(na),anders.length]));
  assert.deepEqual(wedstrijd(x,x.fixtures[0]),start,key);
 }
});
