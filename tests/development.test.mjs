import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,core_players:P,core_match:K,talent29:T}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const seed=23901,base=C.createWorld(null,seed),teams=Object.values(base.teams);
const attributes=p=>Object.keys(P.attributes).map(k=>p[k]);

test('nieuwe carrières variëren ook in omvang en basis, losse ploegen behouden hun volledige kern',()=>{
 const banks=new Set(),roles=new Set(),ages=new Set(),durations=new Set(),sizes=new Set(),starters=new Set();
 const custom=C.createWorld('c0',seed,teams.map(t=>t.id));
 for(const t of teams){
  const original=P.teamFrom(t,seed);
  const single=custom.teams[t.id];
  assert.equal(single.roster.length,9);
  assert.equal(P.quality(single),P.quality(original));
  assert.deepEqual(single.roster.map(attributes),original.roster.map(attributes));
  assert.ok(t.roster.length>=7);
  sizes.add(t.roster.length);
  starters.add(t.roster.slice(0,5).map(p=>P.overall(p)-t.rating).join('/'));
  banks.add(t.roster.slice(5).map(p=>P.overall(p)-t.rating).join('/'));
  for(const p of t.roster){
   assert.ok(p.contract>=1&&p.contract<=4&&p.week17>0);
   assert.ok(attributes(p).every(k=>k>=1&&k<=99));
   durations.add(p.contract);
  }
  ages.add(t.roster.at(-1).age);
  roles.add(t.roster.at(-1).mood17.role);
 }
 assert.ok(sizes.size>1&&starters.size>2);
 assert.ok(banks.size>2&&roles.size>1&&durations.size>1);
 assert.ok([...ages].some(n=>n<21)&&[...ages].some(n=>n>=30));
 const w=structuredClone(base),p=w.teams.c0.roster.at(-1);
 p.age=34;p.week17=2.723;p.contract=2;
 const old=structuredClone(p);
 D.init17(w);D.init20(w);
 assert.deepEqual(p,old);
});

test('geschatte ervaring bij aanvang beïnvloedt alleen het leren uit nieuwe minuten',async()=>{
 const managed=C.createWorld('c0',seed);
 const experience=w=>[...Object.values(w.teams).flatMap(t=>t.roster),...w.free].map(p=>[p.id,p.exposure42]);
 assert.deepEqual(experience(managed),experience(base));
 assert.ok(experience(base).every(([,n])=>Number.isSafeInteger(n)&&n>=0));
 let reduced=0;
 for(const t of teams)for(const original of t.roster){
  if(original.age<25)continue;
  for(const minutes of [0,900]){
   const current=structuredClone(original),priorVersion=structuredClone(original);
   delete priorVersion.exposure42;
   const assess=p=>{
    D.year20(base,t,p)[4]=minutes;
    p.life20.min=minutes;
    const row=D.develop12(base,t,p);
    assert.equal(row.minutes,minutes);
    assert.equal(p.life20.min,minutes);
    return row.attrs;
   };
   const a=assess(current),b=assess(priorVersion);
   if(!minutes)assert.deepEqual(a,b);
   else for(const [i,n] of a.entries()){
    assert.ok(n<=b[i]);
    if(n<b[i])reduced++;
   }
  }
 }
 assert.ok(reduced>0);
 const p=managed.teams.c0.roster[0];
 p.exposure42=-1;
 assert.equal(S.validWorld(managed),false);
 delete p.exposure42;
 const copy=await S.readBackupFile(await S.backupFile(managed));
 D.init17(copy);D.init20(copy);
 assert.equal(copy.teams.c0.roster[0].exposure42,undefined);
 assert.deepEqual(copy.teams.c0.roster[0].life20,p.life20);
 assert.deepEqual(experience(copy),experience(managed));
});

test('huurspelers, aankopen en de profmarkt wijzigen lokaal opgeleide kwaliteiten niet',()=>{
 const w=structuredClone(base),other=structuredClone(base);
 for(const t of Object.values(other.teams)){
  other.strength[t.country].fill(99);
  for(const p of t.roster)for(const key of Object.keys(P.attributes))p[key]=99;
 }
 // Even the random draws used by a different naming convention cannot
 // affect the attribute mix of the same academy entrant.
 const countries=Object.keys(other.strength);
 for(const t of Object.values(other.teams))t.country=countries[(countries.indexOf(t.country)+1)%countries.length];
 const borrowed=other.teams.c1.roster.pop();
 borrowed.loan={owner:'c1'};
 other.teams.c0.roster.push(borrowed);
 const open=w=>{
  w.day=1;
  C.academy14.open(w);
  assert.ok(Object.values(w.teams).every(t=>T.list(w,t).every(p=>p.exposure42===undefined)));
  return Object.values(w.teams).flatMap(t=>T.list(w,t).map(p=>[p.id,...attributes(p)]));
 };
 assert.deepEqual(open(w),open(other));
});

function levelPlayer(id,level=60){
 return {id,age:21,contract:3,fit:100,aim:level,power:level,mass:level,stamina:level};
}
function averageChange(prior,minutes,{familiar=64,level=60,noTraining=false}={}){
 const t=teams[0];
 let total=0;
 for(let i=0;i<512;i++){
  const p=levelPlayer('meet-'+i,level);
  D.year20(base,t,p)[4]=minutes;
  p.life20.min=prior+minutes;
  p.life20.challenge42=Array(4).fill(familiar);
  const c=D.cycle12(base,p);
  c.measured42=minutes;
  c.test42=Array(4).fill(minutes*(level+4));
  if(noTraining)c.work42=[172,172,0,0];
  const row=D.develop12(base,t,p);
  total+=row.delta.reduce((sum,n)=>sum+n,0)/4;
  assert.equal(row,D.develop12(base,t,p));
 }
 return total/512;
}
test('ervaring gaat mee, herhaling levert minder op, nieuwe tegenstand kan weer leerzaam zijn',()=>{
 const novice=averageChange(0,450)-averageChange(0,0);
 const veteran=averageChange(13500,450)-averageChange(13500,0);
 assert.ok(novice>veteran&&veteran>0);
 assert.ok(averageChange(13500,450,{familiar:46})>averageChange(13500,450));
 assert.ok(averageChange(0,1350,{level:93})>0);
 assert.ok(averageChange(0,1350,{noTraining:true})<=0);
 assert.ok(averageChange(0,0)>0);
});

test('training op de feitelijke werkplek, gemiste dagen, opslag en afrekening na terugkeer',async()=>{
 const w=structuredClone(base),first=w.teams.c0,next=w.teams.c1,p=first.roster[0];
 first.facilities.training=0;next.facilities.training=9;
 const a=w.teams.c2,expected=a.roster.slice(0,5).map(attributes);
 const scope={...w,teams:{first,next},free:[]};
 for(let day=1;day<=172;day++){
  scope.day=day;
  if(day===21){
   p.injuredUntil=31;
   p.life20.lost=10;
  }
  if(day===41){
   first.roster.shift();next.roster.push(p);
   p.loan={owner:first.id};
   const m=K.createMatch({...next,roster:[p,...next.roster.slice(0,8)]},a,{perHalf:6,first:0});
   m.clock.elapsed=m.clock.regular;
   D.record20(scope,next,p,{type:'cup',sc:[0,0]},m,0,0);
  }
  if(day===111){
   next.roster.pop();first.roster.unshift(p);
   delete p.loan;
  }
  D.instructionDay42(scope);
 }
 const c=p.growth12;
 assert.deepEqual(c.work42.slice(0,3),[172,162,162]);
 assert.equal(c.loanMinutes,90);
 assert.equal(c.measured42,90);
 for(const [i,n] of c.test42.entries())assert.ok(Math.abs(n-expected.reduce((sum,v)=>sum+v[i],0)*18)<1e-8);
 assert.ok(S.validWorld(w));
 const copy=await S.readBackupFile(await S.backupFile(w)),saved=copy.teams.c0.roster[0];
 assert.deepEqual(saved.growth12,c);
 c.test42[0]=Number.NaN;
 assert.equal(S.validWorld(w),false);
 c.test42[0]=saved.growth12.test42[0];
 const row=D.develop12(w,first,p);
 assert.deepEqual(D.develop12(copy,copy.teams.c0,saved),row);
 assert.equal(row.minutes,90);
 assert.equal(row.loanMinutes,90);
 assert.equal(row.loan,next.id);
 assert.equal(row.club,first.id);
 assert.equal(p.growth12,undefined);
 assert.ok(p.life20.challenge42.every(x=>x>=1&&x<=99));
 assert.ok(S.validWorld(w));
});

test('scoutprognose, extra schoten en tijdelijke fitheid kunnen de groei niet vastzetten',()=>{
 const w=structuredClone(base),t=w.teams.c0;
 for(const original of t.roster){
  const p=structuredClone(original),q=structuredClone(original);
  p.potential=1;p.fit=47;p.life20.form=-2;
  q.potential=99;q.life20.form=2;
  for(const player of [p,q]){
   const m=K.createMatch(t,w.teams.c1,{perHalf:6,first:0});
   m.clock.elapsed=m.clock.regular;
   if(player===q)m.playerEvents=[[{fires:200,goals:30}],[]];
   D.record20(w,t,player,{type:'league',sc:[0,0]},m,0,0);
  }
  assert.deepEqual(D.develop12(w,t,p).attrs,D.develop12(w,t,q).attrs);
 }
});
