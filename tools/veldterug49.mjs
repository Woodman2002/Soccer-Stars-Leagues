// Herlees gespeelde opdrachten via de wedstrijdmotor. Geen nieuwe partij.
// Alleen bij een ontbrekende opdracht toetsen we of de computer werkelijk
// besloot over te slaan. Een verstreken beurt of helft staat daar los van.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const file='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const game=hash(readFileSync(site+'/'+file));
const {core_clock:K,core_ai:A,core_match:M,core_players:P,core_execution:E}=await engine(file);
const {data_clubs:B,core_players:Q,world_career:C,world_competitions:T}=await engine();

// De gearchiveerde zoekmethode veranderde, de fysieke afgifte en
// registratie van de opgeslagen opdrachten bleven gelijk. Controleer
// beide uitgaven op de laatste van deze twee wedstrijdmotoren.
const before='523f1d75d9892f4472aa09b403b1251718bba4a93c08778fa5dc043e4ad22432';
const after='12300f6493807a2adfc4ce815659f1aaa4bdbb60febad40d6e3adf610ba15b06';
assert.equal(game,after,'Gebruik de wedstrijdmotor van de nieuwe archiefreeks');
const root='docs/meting-3.0/veld/richten/';
const [original=root+'voor-96.jsonl.gz',updated=root+'na.jsonl.gz']=process.argv.slice(2);
const groups=new Map(),initial=new Map();
const add=(sample,mode,fixture,one)=>{
 const key=[sample,mode,fixture].join(',');
 const group=groups.get(key)||{};
 for(const [field,n] of Object.entries(one))group[field]=(group[field]||0)+n;
 groups.set(key,group);
};
function check(mode,seed,name,pair,g){
 const rgame={games:1,turns:0,kick:0,counters:0,noContact:0,coverWithoutContact:0,skips:0,timeouts:0,
  dangerousLoss:0,reply:0,error21:0,goalAfterLoss:0,miss23:0,against:0,ownGoals:0,
  plannedMinimum:0,actualMinimum:0,minimumWithContact:0};
 const {side,first}=g;
 const m=M.createMatch(pair[side],pair[1-side],{seed,perHalf:20,first:side^first});
 M.setupCoaches(m,[]);m.coaches17=[true,true];
 const rosters=[side,1-side].map(s=>m.teams[s].roster.map(p=>[p.id,p.power,p.aim,p.mass,p.stamina,p.fit]));
 assert.equal(hash(JSON.stringify(rosters)),g.teams);
 assert.deepEqual(g.trainer,[side,1-side].map(s=>m.teams[s].manager));
 assert.deepEqual(g.initial,[side,1-side].map(s=>m.on[s].map(i=>P.overall(m.teams[s].roster[i]))));
 const stats=[0,1].map(()=>({shots:0,attack:0,on:0,goal:0,own:0,counter:0,miss:0,waste:0,bank:0,kick:0,xg:0,clear:0,success:0}));
 const errors=[0,0],loss=[0,0];
 let previous=null,i=0;
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const {turn:s,count,half,kick}=m,r=stats[s];
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||count!==m.count){
   if(m.phase==='aim')rgame.timeouts++;
   continue;
  }
  M.autoSub(m,s);
  const a=g.detail[i];
  if(!a||a.count!==count){
   const trace={},cmd=A.computerShot(m,null,A.defaultWeights,trace);
   assert.ok(cmd.skip21);
   assert.ok(M.shoot(m,cmd));r.waste++;
   assert.equal(cmd.type,'Beurt overslaan');
   assert.ok(trace.trials?.length);
   continue;
  }
  i++;
  assert.equal(a.kick,kick);assert.equal(a.side,s);
  const p=M.active(m,a.slot);
  assert.equal(a.fit,p.fit);assert.equal(a.aim,p.aim);
  const move=E.release(m,{angle:a.angle,power:a.power,slot:a.slot,type:a.type},p);
  assert.equal(move.power,a.given);
  assert.equal(Math.round((move.angle-a.angle)/P.angleIncrement(p))||0,a.steps);
  const before=m.score.slice();
  assert.ok(M.shoot(m,move));
  let touch=false;
  while(m.phase==='rolling')M.tick(m,(kind,x,y)=>{
   if(kind==='disc'&&(x.side===-1||y?.side===-1))touch=true;
  });
  const row=m.actions20.at(-1),goal=m.score[s]-before[s],own=m.score[1-s]-before[1-s];
  assert.equal(a.xg,row.xg);
  assert.equal(goal-own,kick?0:a.both);
  assert.equal(!touch,row.miss);
  const consecutive=previous&&previous.count+1===count&&previous.half===half&&previous.s!==s;
  const counter=!!(consecutive&&previous.attack&&row.attack);
  assert.equal(row.counter,counter);
  const reply=!!(consecutive&&previous.exposed&&row.attack);
  assert.equal(!!row.afterLoss,reply);
  if(reply){
   rgame.reply++;rgame.goalAfterLoss+=goal;
   if(goal||a.xg>=100)errors[1-s]++;
  }
  if(row.exposed)loss[s]++;
  if(!touch&&a.type==='dekking')rgame.coverWithoutContact++;
  if(a.power===.035)rgame.plannedMinimum++;
  if(a.given===.035){rgame.actualMinimum++;rgame.minimumWithContact+=+touch}
  r.shots++;r.goal+=goal;r.own+=own;r.kick+=+kick;
  r.attack+=+row.attack;r.on+=+row.on;r.bank+=+row.bank;
  r.miss+=+!touch;r.counter+=+counter;r.xg+=a.xg;
  if(a.xg>=400){r.clear++;r.success+=goal}
  previous={s,count,half,attack:row.attack,exposed:row.exposed};
 }
 assert.equal(g.detail.length,i);
 assert.deepEqual(g.score,[m.score[side],m.score[1-side]]);
 let ownGoals=0;
 for(const [s,r] of stats.entries()){
  for(const [field,n] of Object.entries(r))assert.equal(n,g.rows[s^side][field],name+' '+field);
  const events=k=>Object.values(m.playerEvents[s]).reduce((sum,p)=>sum+(p[k]||0),0);
  assert.equal(errors[s],events('error21'));
  assert.equal(loss[s],events('exposed21'));
  assert.equal(r.counter,events('counters21'));
  assert.equal(r.clear-r.success,events('miss23'));
  ownGoals+=events('ownGoals');
  rgame.turns+=r.shots;rgame.kick+=r.kick;rgame.counters+=r.counter;
  rgame.noContact+=r.miss;rgame.skips+=r.waste;
  rgame.dangerousLoss+=loss[s];rgame.error21+=errors[s];
  rgame.against+=r.own;rgame.miss23+=r.clear-r.success;
 }
 assert.equal(m.goals.filter(x=>x.own).length,ownGoals);
 rgame.ownGoals=ownGoals;
 return rgame;
}

function processArchive(filename,version){
 let head,w,index=0;
 const ids=new Set(),historic=version===before;
 for(const line of gunzipSync(readFileSync(filename)).toString().trim().split('\n')){
  const r=JSON.parse(line);
  if(r.mode){
   if(head)assert.equal(index,head.cases.length);
   assert.equal(r.game,version);assert.equal(r.mode,'veld49');assert.equal(r.largeAt,400);
   assert.equal(r.cases.length,6);assert.equal(typeof r.exhibition,'boolean');
   head=r;index=0;w=r.exhibition?null:C.createWorld(null,r.first);
   continue;
  }
  const [name,left,right]=head.cases[index++],mode=head.exhibition?'los':'loopbaan';
  assert.equal(name,r.name);assert.equal(head.first,r.seed);assert.equal(r.results.length,4);
  assert.ok(Number.isInteger(r.seed)&&r.seed>=23901&&r.seed<=23916);
  // In de loopbaan draagt de volgorde van de opdrachten bij aan de tactiek.
  const pair=head.exhibition?[left,right].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),r.seed+7*i)):
   C.matchFor(w,T.fixture(w,0,left,right,'friendly','Niveau')).teams;
  for(const g of r.results){
   assert.ok([0,1].includes(g.side)&&[0,1].includes(g.first));
   const key=[mode,name,r.seed,g.side,g.first].join('/');
   assert.ok(!ids.has(key));ids.add(key);
   const one=check(mode,r.seed,name,pair,g);
   const short=mode==='los'&&r.seed<=23904;
   if(historic)assert.ok(short);
   if(short){
    const same=[g.initial,g.teams,g.trainer,g.side,g.first];
    if(historic)initial.set(key,same);else assert.deepEqual(initial.get(key),same);
    const tag=historic?'voor-96':'na-96';
    for(const label of ['alle',name])add(tag,mode,label,one);
   }
   if(!historic)for(const kind of ['samen',mode])for(const label of ['alle',name])add('na',kind,label,one);
  }
 }
 assert.equal(index,head.cases.length);
 assert.equal(ids.size,historic?96:768);
 if(!historic)for(const key of initial.keys())assert.ok(ids.has(key));
}
processArchive(original,before);processArchive(updated,after);
console.log('bron,modus,duel,duels,acties,aftrap,counters,geen_balcontact,daarvan_dekking,overgeslagen,tijd_om,exposed21,daarna_poging,error21,daarna_goal,miss23,tegengoal,eigen_doel,minimum_plan,minimum_uitvoering,minimum_met_contact');
for(const [key,q] of groups){
 assert.ok(!key.includes('"')&&key.split(',').length===3);
 console.log([key,...Object.values(q)].join(','));
}
