import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';
const {core_formations:F,core_clock:K,core_physics:P,core_players:U,core_match:M,core_penalties:B,data_clubs:{clubs}}=await engine();
const teams=[1,3].map(i=>U.teamFrom(clubs[i],5));
const create=(first=0,ko=false,perHalf=20)=>M.createMatch(...teams,{seed:23901,perHalf,first,ko});
function finish(m){
 while(m.phase==='rolling')M.tick(m);
}
function goal(first,own,kick,via,half=0){
 const m=create(first,half>2);
 m.kick=kick;m.recordReplays=true;
 const sign=first===+own?1:-1;
 m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40});
 function place(slot,x){Object.assign(m.board[slot],{x:sign===1?x:P.W-x,y:P.H/2})}
 place(5*first,480);place(10,600);
 if(via)place(5*(1-first),540);
 if(half){
  m.half=half;
  m.clock.elapsed=K.boundary(m)-1;
 }
 const a={slot:5*first,angle:sign===1?0:Math.PI,power:1};
 assert.ok(M.shoot(m,a));
 M.tick(m);
 assert.equal(m.phase,'rolling');
 const loaded=structuredClone(m);
 assert.ok(!M.shoot(loaded,a));
 finish(m);finish(loaded);
 assert.deepEqual(m,loaded);
 const after=structuredClone(m);M.tick(m);assert.deepEqual(after,m);
 assert.equal(m.count,1);
 assert.equal(m.goals.length,kick?0:1);
 assert.equal(m.score[sign===1?0:1],kick?0:1);
 assert.equal(m.lastShot.valid,!kick);
 assert.equal(m.actions20[0].converted,!kick&&!own);
 assert.equal(m.actions20[0].ownGoal22,!kick&&own);
 if(kick){
  for(const rows of m.playerEvents)for(const e of Object.values(rows))assert.equal((e.goals||0)+(e.ownGoals||0),0);
 }else{
  assert.equal(m.goals[0].own,own);
  assert.equal(m.goals[0].player,teams[first].roster[0].name);
 }
 if(!half){
  assert.equal(m.turn,kick?1-first:sign===1?1:0);
  assert.ok(m.kick);
 }else{
  assert.equal(m.phase,half===1||half===3?'break':half===4&&kick?'penalties':'done');
  assert.equal(m.periods.length,1);
  assert.deepEqual(m.periods[0].score,m.score);
  assert.ok(!M.shoot(m,a));
 }
}
test('02-03,04,08,21–23 · beide kanten, direct en via tegenstander, beide doelen en vier eindgrenzen',()=>{
 for(const side of [0,1])for(const own of [false,true])for(const kick of [false,true])for(const via of [false,true])for(let half=0;half<=4;half++)goal(side,own,kick,via,half);
});
test('02-01/02/05/13 · aftrappen, klokstanden en duur na elke periode',()=>{
 const first=new Set();
 for(let seed=1;seed<101;seed++){
  const m=M.createMatch(...teams,{seed});
  first.add(m.first);assert.equal(m.first,M.createMatch(...teams,{seed}).first);
  assert.equal(m.clock.regular,240*P.HZ);
  assert.equal(new Set(m.board.slice(0,10).map((_,i)=>M.active(m,i).id)).size,10);
  assert.equal(m.board[10].x,P.W/2);
  for(const [i,t] of m.board.entries()){
   if(i<10)assert.ok(t.side?t.x-t.r>=P.W/2:t.x+t.r<=P.W/2);
   for(const v of m.board.slice(0,i))assert.ok(Math.hypot(t.x-v.x,t.y-v.y)>=t.r+v.r);
  }
 }
 assert.equal(first.size,2);
 for(const side of [0,1])for(const [duration,seconds] of [[6,30],[10,60],[16,90],[20,120],[25,150]]){
  const m=create(side,true,duration);
  for(const h of [1,2,3,4]){
   assert.equal(m.half,h);
   assert.equal(m.turn,h%2===1?side:1-side);
   assert.equal(m.kick,true);
   const length=h<3?seconds:seconds/3;
   assert.equal(K.boundary(m)-m.clock.elapsed,length*P.HZ);
   m.clock.elapsed+=length*P.HZ-1;
   M.advanceAim(m,1);
   assert.equal(K.clockText(m),['','45:00','90:00','105:00','120:00'][h]);
   if(h!==4){
    assert.equal(m.phase,'break');
    const before=structuredClone(m);
    M.advanceAim(m,1000);assert.deepEqual(before,m);
    M.resumeHalf(m);
   }
  }
  assert.equal(m.phase,'penalties');assert.deepEqual(m.score,[0,0]);
 }
});
test('02-06,07,20,23 · tijd heeft voorrang bij samenvallende grenzen en een pass kost tijd',()=>{
 for(const kind of ['beurt','beide','periode'])for(const half of [1,2,3,4])for(const dt of [-1,0,1]){
  const m=create(0,half>2);
  m.half=half;m.kick=false;
  const limit=K.turnLimit(m);
  m.clock.aim=limit-(kind==='periode'?20:10);
  m.clock.elapsed=K.boundary(m)-(kind==='beurt'?20:10);
  M.advanceAim(m,10+dt);
  const a={slot:0,angle:0,power:.04};
  if(dt<0){assert.ok(M.shoot(m,a));finish(m);assert.equal(m.count,1)}
  else{
   assert.ok(!M.shoot(m,a));
   assert.equal(m.count,kind==='beurt'?1:0);
   if(kind==='beurt'){assert.equal(m.turn,1);assert.equal(m.phase,'aim')}
   else assert.equal(m.phase,half===1||half===3?'break':half===4?'penalties':'done');
  }
 }
 const m=create();m.kick=false;
 for(let i=1;i<=10;i++){assert.ok(M.skip21(m));assert.equal(m.count,i);assert.equal(m.turn,i%2);assert.equal(m.clock.elapsed,i)}
 assert.equal(m.passLog21.length,10);
 for(const mode of ['practice','decider']){
  const x=create();x[mode]=true;
  assert.equal(M.skip21(x),false);
 }
});
test('02-10/11 · herzien en hervatten over een reguliere rust en verlenging',()=>{
 const m=create(0,true);
 assert.ok(M.substitute(m,0,0,5));
 assert.equal(M.remainingSubs(m,0),1);
 m.clock.elapsed=K.boundary(m)-1;
 M.advanceAim(m,1);
 const clock=structuredClone(m.clock);
 const previous=m.on[0].slice(),newLine=previous.slice();
 newLine[1]=6;
 assert.ok(M.setBreakLineup(m,0,newLine,F.teamForm(m.teams[0])));
 assert.ok(M.setBreakLineup(m,0,previous,F.teamForm(m.teams[0])));
 assert.deepEqual(m.clock,clock);
 assert.equal(m.subs[0],1);
 M.resumeHalf(m);
 assert.deepEqual(m.on[0],previous);assert.equal(m.subs[0],1);
 m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);
 assert.ok(M.setBreakLineup(m,0,newLine,F.teamForm(m.teams[0])));
 M.resumeHalf(m);
 assert.equal(m.subs[0],2);assert.equal(m.half,3);
 assert.deepEqual(m.on[0],newLine);
 assert.equal(M.substitute(m,0,0,0),false);
 assert.equal(M.substitute(m,0,0,7),false);
});
function order(first=0,short=false,tired=false){
 const m=create(first,true);
 m.recordReplays=true;m.score=[2,2];
 assert.ok(M.substitute(m,first,0,5));
 if(short)M.active(m,5*(1-first)+4).out21=true;
 if(tired)Object.assign(M.active(m,5*first),{power:1,fit:1});
 B.beginSeries(m);
 assert.equal(B.confirmOrder(m,0,[0,0,0,0,0]),false);
 for(const side of [first,1-first]){
  const five=[0,1,2,3,4];
  if(short&&side!==first){
   assert.equal(B.confirmOrder(m,side,five),false);
   five.pop();
  }
  assert.ok(B.confirmOrder(m,side,five));
  assert.equal(B.confirmOrder(m,side,five),false);
 }
 return m;
}
function attempt(m,dir=0,angle=0,power=1){
 const s=m.turn,p=m.series;
 assert.equal(p.stage,'keeper');
 const intention=B.aiPenalty(m);
 assert.ok(B.keeperChoice(m,dir));
 assert.equal(B.keeperChoice(m,dir),false);
 assert.ok(B.revealTaker(m));
 assert.deepEqual(B.aiPenalty(m),intention);
 assert.ok(B.penaltyShot(m,{angle:angle+(s?Math.PI:0),power}));
 assert.equal(B.penaltyShot(m,{angle:0,power}),false);
 if(dir)assert.equal(Math.sign(p.velocity21),dir*(s?-1:1));
 const loaded=structuredClone(m),n=p.attempts.length;
 for(const x of [m,loaded]){
  while(x.series.stage==='rolling')B.penaltyTick(x);
  B.penaltyTick(x);
  assert.equal(x.series.attempts.length,n+1);
 }
 assert.deepEqual(loaded,m);
 return p.attempts.at(-1).result;
}
test('02-15/16/17 · onafhankelijke duik, fysiek raak, paal, gered, mis en uitgeput',()=>{
 const seen=new Set();
 for(const first of [0,1]){
  const tired=order(first,false,true);
  assert.ok(tired.series.approach12<94);
  const miss=attempt(tired,1,0,.035);seen.add(miss);assert.equal(miss,'Gemist');
  for(const dir of [-1,0,1])for(let i=-16;i<=16;i++){
   const m=order(first);
   const result=attempt(m,dir,i/50);
   seen.add(result);
  }
 }
 console.log('Pogingen',Array.from(seen));
 for(const k of ['Raak','Paal','Gered','Gemist','Naast'])assert.ok(seen.has(k),k);
});
test('02-18/19/24 · de invaller beslist pas na een hele ronde van alle geldige spelers',()=>{
 for(const first of [0,1])for(const short of [false,true]){
  const m=order(first,short);
  const p=m.series,initial=m.score.slice();
  for(let i=0;i<12;i++){
   if(i)assert.ok(B.nextAttempt(m));
   const s=m.turn,slot=Math.floor(i/2)%(s!==first&&short?4:5);
   assert.equal(p.striker,s*5+slot);
   const still=B.remainingTakers(m,s);
   assert.equal(still.slots[0],p.striker);
   assert.equal(still.slots.length,(s!==first&&short?4:5)-slot);
   assert.equal(still.previous,Math.floor(Math.floor(i/2)/(s!==first&&short?4:5)));
   assert.equal(p.stage,'keeper');
   const who=M.active(m,p.striker);
   assert.equal(who.id,m.teams[s].roster[slot===0&&s===first?5:slot].id);
   if(i===10)assert.equal(who.id,m.teams[first].roster[5].id);
   const result=i===10?attempt(m,1,0):attempt(m,0,0,.035);
   assert.equal(result,i===10?'Raak':'Gemist');
   assert.equal(m.phase,i===11?'done':'penalties');
   assert.deepEqual(m.score,initial);
   assert.equal(m.goals.length,0);
  }
  assert.equal(B.nextAttempt(m),false);
  assert.equal(p.goals[first],1);
  assert.equal(m.winner,first);
  assert.equal(p.attempts.length,12);
  assert.equal(m.penReplays21.length,12);
 }
});
test('02-18 · een onoverbrugbare 3–0 sluit na zes pogingen',()=>{
 for(const first of [0,1]){
  const m=order(first);
  for(let i=0;i<6;i++){
   if(i)assert.ok(B.nextAttempt(m));
   if(i%2)attempt(m,0,0,.035);else attempt(m,1,0);
   assert.equal(m.phase,i<5?'penalties':'done');
  }
  assert.equal(m.winner,first);
  assert.equal(m.series.goals[first],3);
 }
});
test('02-14 · de return wisselt de clubs, ook bij een voorsprong voor de oorspronkelijke uitploeg',async()=>{
 const {world_career:C,world_competitions:T}=await engine();
 const w=C.createWorld('c0',23901);
 for(const [h,a] of [['c0','c1'],['c1','c0']]){
  for(const [first,second,expected] of [
    [[3,1],[1,0],1],[[3,1],[2,0],null],[[3,1],[3,0],0],
    [[1,3],[0,1],0],[[1,3],[0,2],null],[[1,3],[0,3],1]
  ]){
   const f=T.fixture(w,0,h,a,'euro','0',2,false);
   f.sc=first.slice();
   const g=T.fixture(w,1,a,h,'euro','0',2,true,{leg:f.id});
   const m=C.matchFor(w,g);
   assert.deepEqual(m.teams.map(t=>t.id),[a,h]);
   assert.deepEqual(m.agg,first.slice().reverse());
   m.score=second.slice();m.half=2;m.clock.elapsed=K.boundary(m)-1;
   M.advanceAim(m,1);
   assert.equal(m.phase,expected==null?'break':'done');
   assert.equal(m.winner,expected);
   assert.deepEqual(f.sc,first);
   assert.deepEqual(m.score,second);
   if(expected==null){
    for(const half of [3,4]){
     M.resumeHalf(m);assert.equal(m.half,half);
     m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);
    }
    assert.equal(m.phase,'penalties');
   }
  }
 }
});
test('02-12 · tekort bij de start, tijdens de wedstrijd en wanneer niemand meer over is',async()=>{
 const {world_career:C,world_competitions:T}=await engine();
 const w=C.createWorld('c0',23901);
 const f=T.fixture(w,0,'c0','c1','euro','0',2,true);
 for(const s of [0,1]){
  const t=w.teams['c'+s],roster=t.roster;
  t.roster=roster.slice(0,4);
  const x=C.matchFor(w,f);
  assert.equal(x.forfeit14.available[s],4);
  assert.equal(x.winner,1-s);assert.equal(x.count,0);
  t.roster=roster;
  for(const empty of [true,false])for(const out of [1,4,5]){
   const m=create(s,true);
   if(empty)m.teams[s].roster=m.teams[s].roster.slice(0,5);
   else m.subs[s]=M.maxSubs;
   assert.equal(M.substitute(m,s,1,5),false);
   m.kick=false;m.phase='rolling';m.shotSteps=0;
   m.injuries21=Array.from({length:out},(_,id)=>({s,id,days:19,severity:3,kind:'Enkelbandletsel'}));
   M.tick(m);
   assert.equal(m.phase,out<5?'aim':'done');
   assert.equal(m.winner,out<5?null:1-s);
   assert.equal(m.board.filter(p=>p.off21).length,out);
   if(out===5)continue;
   assert.ok(M.skip21(m));
   assert.equal(m.turn,s);
   assert.equal(M.shoot(m,{slot:s*5,power:1,angle:0}),false);
   assert.ok(M.shoot(m,{slot:s*5+4,power:.4,angle:0}));
   finish(m);
  }
 }
});
test('02-19 · uitslag, kwalificatie en serie worden eenmaal bij de juiste club vastgelegd',async()=>{
 const {world_career:C,world_competitions:T}=await engine();
 const w=C.createWorld('c0',23901);
 for(const [type,stage,line] of [['cup',1,'achtste finales'],['cup',2,'kwartfinales'],['cup',3,'halve finales'],['cup',4,'finale'],['cup',5,'wint de nationale beker'],['euro',4,'finale']]){
  const home=stage%2?'c0':'c1',away=stage%2?'c1':'c0';
  const f=T.fixture(w,1,home,away,type,type==='cup'?w.teams[home].country:'0',stage,true);
  const m=C.matchFor(w,f);
  for(const s of [0,1])assert.ok(m.outcomes[s].includes(m.teams[s].name)&&m.outcomes[s].endsWith(line),m.outcomes[s]);
  if(type!=='cup'||stage!==4)continue;
  m.score=[1,1];
  for(let half=1;half<=4;half++){
   m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);
   if(half<4)M.resumeHalf(m);
  }
  assert.equal(m.phase,'penalties');
  for(const side of [0,1])assert.ok(B.confirmOrder(m,side));
  while(m.phase==='penalties'){
   const i=m.series.attempts.length;
   assert.ok(i<60);
   if(i)assert.ok(B.nextAttempt(m));
   if(i%2)attempt(m,0,0,.035);else attempt(m,1,0);
  }
  const tally=[0,0];
  for(const a of m.series.attempts)if(a.result==='Raak')tally[a.side]++;
  assert.equal(m.winner,m.first);
  assert.ok(tally[m.first]>tally[1-m.first]);
  assert.ok(C.commitMatch(w,f,m.score,m.winner,m));
  assert.equal(C.commitMatch(w,f,m.score,m.winner,m),false);
  assert.deepEqual(f.sc,[1,1]);assert.deepEqual(f.kicks,m.series.attempts);
  assert.equal(f.winner,m.teams[m.first].id);assert.deepEqual(f.pens,tally);
  console.log(f.kicks.map(x=>x.result),f.sc,f.pens,f.outcome);
  assert.equal(f.outcome,m.teams[m.first].name+' plaatst zich voor de finale');
 }
});

test('X-03 · de trainer ziet de 1–0 in de return als tekort, 2–0 via de bal leidt tot verlenging en de hele serie',async()=>{
 const {world_career:C,world_competitions:T,core_strategy:S}=await engine();
 const w=C.createWorld('c0',23901),series=[];
 for(const [h,a] of [['c0','c1'],['c1','c0']])for(const first of [0,1]){
  const heen=T.fixture(w,0,h,a,'euro','0',2,false);
  heen.sc=[3,1];
  const terug=T.fixture(w,1,a,h,'euro','0',2,true,{leg:heen.id});
  const m=C.matchFor(w,terug);
  m.first=first;m.turn=0;m.half=2;m.kick=false;m.score=[1,0];
  m.clock.elapsed=K.boundary(m)-1;
  assert.deepEqual(m.agg,[1,3]);
  const needs=s=>{const {margin,short,secure}=K.objective19(m,s);
   const p=S.gamePlan(m,s);
   assert.equal(p.short,short);assert.equal(p.secure,secure);
   return [margin,short,secure]};
  assert.deepEqual(needs(0),[-1,1,false]);
  assert.deepEqual(needs(1),[1,0,true]);
  const past=structuredClone(m);
  M.advanceAim(past,1);
  assert.equal(past.phase,'done');
  assert.equal(past.winner,1);
  m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40});
  Object.assign(m.board[0],{x:480,y:240});Object.assign(m.board[10],{x:600,y:240});
  assert.ok(M.shoot(m,{slot:0,angle:0,power:1}));finish(m);
  assert.deepEqual(m.score,[2,0]);
  for(const s of [0,1])assert.deepEqual(needs(s),[0,0,false]);
  for(const half of [3,4]){
   assert.equal(m.phase,'break');M.resumeHalf(m);assert.equal(m.half,half);
   assert.equal(m.turn,half===3?first:1-first);
   m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);
  }
  assert.equal(m.phase,'penalties');
  while(m.phase==='penalties'){
   assert.ok(m.series.attempts.length<100);
   const prev=m.series.attempts.length;
   B.automateSeries(m);
   assert.equal(m.series.attempts.length,prev+1);
   assert.equal(m.series.attempts[prev].side,prev%2?1-first:first);
  }
  assert.equal(m.phase,'done');assert.equal(m.resolution,'Strafschoppen');
  const g=[0,0],n=[0,0];
  for(const [i,t] of m.series.attempts.entries()){
   n[t.side]++;if(t.result==='Raak')g[t.side]++;
   const lock=i<10?g.some((v,s)=>v>g[1-s]+5-n[1-s]):n[0]===n[1]&&g[0]!==g[1];
   assert.equal(lock,i===m.series.attempts.length-1);
  }
  assert.deepEqual(g,m.series.goals);assert.equal(m.winner,Number(g[1]>g[0]));
  assert.deepEqual(m.score,[2,0]);assert.deepEqual(heen.sc,[3,1]);
  series.push({h,a,first,n,g});
 }
 console.log('Return en serie',series);
});
