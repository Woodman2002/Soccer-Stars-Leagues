import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {scenarios} from './kansborden06.mjs';
const {core_chance:Q,core_physics:P,core_players:U,core_execution:E,
 core_match:M,core_match_stats:S,world_career:C,world_opposition:O,core_ai:A,core_clock:K,core_replay:R}=await engine();
const {teams}=C.createWorld('c0',23903,['c0','c1','c2','c3']);
const cases=scenarios(P,U,E);
const card=name=>cases.find(c=>c.type===name);
test('Een spiegelbeeld van dezelfde zet behoudt alle kansmetingen',()=>{
 for(const {type,board,turn,plan,player,sigma} of cases){
  const forecast=Q.estimateChance(board,turn,plan,player,sigma);
  for(const vertical of [true,false]){
   const reflected=P.cloneBoard(board);
   for(const d of reflected){
    if(vertical){d.y=P.H-d.y;d.vy=-d.vy}
    else{d.x=P.W-d.x;d.vx=-d.vx;if(d.side>=0)d.side=1-d.side}
   }
   const aimed={...plan,angle:vertical?-plan.angle:Math.PI-plan.angle};
   const other=Q.estimateChance(reflected,vertical?turn:1-turn,aimed,player,sigma);
   assert.deepEqual([other.samples,other.goals,other.xg,...other.test23.slice(0,5)],
    [forecast.samples,forecast.goals,forecast.xg,...forecast.test23.slice(0,5)],type);
  }
 }
});
const game=(turn,seed=1)=>M.createMatch(teams.c0,teams.c1,{seed,perHalf:6,first:turn});
function set(m,c){
 m.board=P.cloneBoard(c.board);m.kick=false;m.recordReplays=true;
 Object.assign(M.active(m,c.plan.slot),c.player);
}
function shoot(m,c){
 const before=structuredClone(m);
 const forecast=Q.estimateChance(m.board,m.turn,c.plan,M.active(m,c.plan.slot),c.sigma);
 assert.deepEqual(m,before);
 assert.ok(M.shoot(m,{...c.action,intent:c.plan}),c.type);
 assert.equal(m.tracking.xg10,forecast.xg,c.type);
 const atRelease=structuredClone(m);
 const hits=[];
 while(m.phase==='rolling')M.tick(m,(kind,a,b)=>{if(kind==='disc'&&(a.side===-1||b?.side===-1)){
  const d=a.side===-1?b:a;
  hits.push([100*d.side+m.on[d.side][d.slot%5],Math.round(a.side===-1?a.x:b.x),Math.round(a.side===-1?a.y:b.y)]);
 }});
 while(atRelease.phase==='rolling')M.tick(atRelease);
 assert.deepEqual(S.report21(atRelease),S.report21(m));
 const r=S.unpackReport23(S.packReport23(S.report21(m)));
 const detail=r.extra23.at(-1),a=r.actions.at(-1),s=c.turn;
 assert.equal(a[7],forecast.xg);
 assert.equal(m.lastShot.xg21,forecast.xg);
 assert.equal(R.load21({film21:R.pack21(m)}).shots20.at(-1).xg21,forecast.xg);
 assert.equal(m.expected[s][1],forecast.xg);
 assert.deepEqual(detail[5],hits.flat());
 assert.ok([40,120].includes(forecast.samples));
 assert.deepEqual(detail[8],[...forecast.test23.slice(0,5),forecast.samples]);
 assert.equal(detail[2],Math.round(c.action.power*100));
 assert.equal(a[5],Math.round(c.board[10].x));
 assert.equal(a[6],Math.round(c.board[10].y));
 assert.equal(a[1],s);
 assert.equal(a[2],before.on[s][c.plan.slot%5]);
 assert.equal(Boolean(a[8]&1),Boolean(m.stats[s][2]));
 assert.equal(Boolean(a[8]&2),Boolean(m.stats[s][3]));
 assert.equal(m.stats[s][3]+m.stats[s][4],m.stats[s][2]);
 assert.equal(m.stats[s][2]<=1,true);
 assert.equal(m.stats[s][1],Number(!!hits.length));
 const starter=r.rows.find(x=>x.s===s&&x.i===a[2]);
 assert.equal(starter.v.xg21,forecast.xg);
 const last=hits.findLast(([id])=>Math.floor(id/100)===s);
 const scorer=a[9]===s&&last?last[0]%100:a[2];
 assert.equal(a[13],scorer===a[2]?undefined:scorer);
 for(const {s:side,i,v} of r.rows){
  assert.equal(v.goals||0,Number(a[9]===s&&side===s&&i===scorer));
  assert.equal(v.ownGoals||0,Number(a[9]===1-s&&side===s&&i===a[2]));
 }
 if(c.type==='dunne kaats'){
  assert.deepEqual(hits.map(h=>h[0]),[0,1]);
  assert.deepEqual([a[2],a[12],a[13]],[0,0,1]);
  assert.equal(starter.v.assists21,1);
  assert.equal(starter.v.xa21,forecast.xg);
 }
 assert.equal(r.rows.reduce((n,x)=>n+(x.v.touch23||0),0),hits.length);
 return {r,detail,a,forecast,hits};
}
test('06-01/03/09–15/20–22. Dezelfde gekozen zet voor uitvoering, na hervatten, op film en in de metingen',()=>{
 const rows={};
 for(const c of cases){
  const m=game(c.turn);set(m,c);
  const {a,forecast,detail,hits}=shoot(m,c);
  if(c.type==='smalle treffer')assert.deepEqual([forecast.goals,forecast.samples],[1,120]);
  rows[c.type]=[forecast.xg,a[9],a[8],detail[3],hits.map(h=>h[0])];
 }
 console.log(rows);
 assert.deepEqual(rows.open.slice(0,2),[1000,0]);
 assert.deepEqual(rows.schuin.slice(0,2),[0,-1]);
 assert.equal(rows.voorbereiding[2]&1,0);
 assert.equal(rows.gedekt[1],-1);
 assert.equal(rows['eigen doel'][1],1);
 assert.ok(rows['eigen doel'][2]&256);
 assert.ok(rows.paal[2]&64);
 assert.ok(rows['via de paal'][2]&64);
 assert.ok(rows['twee lange banden'][3]>=2);
 const deflect=rows.afbuiging;
 assert.notEqual(Math.floor(deflect[4].at(-1)/100),deflect[1]);
 assert.equal(deflect[2]&256,0);
 assert.equal(rows['smalle treffer'][0],8);
 assert.ok(rows['smalle treffer'][1]>=0);
});
test('06-19. Na een overgeslagen beurt en wissel krijgt de aangever de xA van de juiste speler',()=>{
 const c=card('terugkaats'),m=game(1);m.kick=false;
 assert.ok(M.shoot(m,{skip21:true}));
 assert.equal(m.turn,0);
 assert.ok(M.substitute(m,0,0,5));
 set(m,c);
 for(const p of m.teams[0].roster)p.name='Naamgenoot';
 const {a,r,forecast,detail}=shoot(m,c);
 assert.deepEqual(detail[5].filter((v,i)=>i%3===0),[5,1,5]);
 assert.equal(a[2],5);assert.equal(a[12],1);
 assert.equal(r.skips[1],1);assert.equal(r.pauses23[0][4],1);
 const score=i=>r.rows.find(x=>x.s===0&&x.i===i)?.v||{};
 assert.equal(score(5).goals,1);
 assert.equal(score(1).assists21,1);
 assert.equal(score(1).created21,1);
 assert.equal(score(1).xa21,forecast.xg);
 assert.equal(score(0).goals||0,0);
 assert.equal(score(5).xa21||0,0);
 assert.equal(score(1).xg21||0,0);
 assert.equal(m.stats[0][10],1);
 const quiet=card('voorbereiding'),copy=game(0);set(copy,quiet);
 const attempted=shoot(copy,quiet);
 assert.ok(attempted.r.rows.every(x=>!x.v.xa21&&!x.v.created21));
});
test('06-22/27. Onder-, bovengrens en tussenliggende krachten clippen conform de foutverdeling',()=>{
 const c=card('grens volle kracht'),original=E.vary;
 const legacy=Q.estimate10(c.board,c.turn,c.plan,c.player);
 assert.equal(legacy.xg,46);
 assert.deepEqual(legacy.test23.slice(13),[2,0]);
 for(const power of [.035,.036,.5,.985,.995,1]){
  const drawn=[];
  try{
   E.vary=(a,p,s,x,y)=>{
    const actual=original(a,p,s,x,y);
    drawn.push({x,y,power:actual.power,angle:actual.angle});
    return actual;
   };
   const value=Q.estimateChance(c.board,c.turn,{...c.plan,power},c.player);
   assert.equal(drawn.length,40);
   assert.equal(value.samples,40);
  }finally{E.vary=original}
  for(const key of ['x','y']){
   assert.equal(new Set(drawn.map(r=>r[key])).size,40);
   assert.ok(Math.abs(drawn.reduce((n,r)=>n+r[key],0))<1e-8);
  }
  for(const sx of [-1,1])for(const sy of [-1,1])assert.equal(drawn.filter(r=>sx*r.x>0&&sy*r.y>0).length,10);
  assert.ok(drawn.every(r=>r.power>=.035&&r.power<=1));
  assert.equal(drawn.filter(r=>r.power===power).length,power===1||power===.035?20:0);
  if(power>.035&&power<1)assert.ok(drawn.some(r=>r.power>power)&&drawn.some(r=>r.power<power));
 }
});
test('06-02/04. Teamtellingen en aftrap per periode zijn uit acties en broncontacten te reconstrueren',()=>{
 const m=game(0,1234);m.recordReplays=true;
 A.simulate(m);
 const r=S.report21(m);
 assert.equal(m.phase,'done');
 assert.ok(m.periods.length>=2);
 for(const period of m.periods){
  for(const s of [0,1]){
   const rows=r.actions.map((a,i)=>({a,d:r.extra23[i]})).filter(({a})=>a[3]<=period.half);
   const plays=rows.filter(({a})=>a[1]===s);
   const n=fn=>plays.filter(({a,d})=>fn(a,d)).length;
   const attempts=n(a=>a[8]&1),target=n(a=>a[8]&2);
   const stats=[plays.length,n((a,d)=>d[5].length),attempts,target,attempts-target,n((a,d)=>a[8]&64&&!(d[4]&256)),n(a=>a[8]&4),
    rows.filter(({a})=>a[1]!==s&&a[11]>=0).length,n(a=>a[8]&4&&a[8]&1)];
   assert.deepEqual(stats,period.stats[s].slice(0,9));
   assert.equal(rows.filter(({a})=>a[9]===s).length,period.score[s]);
   assert.ok(plays.filter(({d})=>d[4]&256).every(({a,d})=>!a[7]&&!d[8].length&&!(a[8]&1)));
  }
 }
 for(const s of [0,1]){
  const turns=r.actions.filter(a=>a[1]===s);
  assert.equal(turns.reduce((n,a)=>n+a[7],0),m.expected[s][1]);
  assert.equal(m.stats[s][10],m.subs[s]);
  const people=r.rows.filter(p=>p.s===s);
  for(const p of people){
   const key=p.s*100+p.i;
   const actual=r.extra23.map(d=>d[7].find(x=>Math.floor(x/1e9)===key)).filter(Boolean);
   const count=actual.length;
   assert.equal((p.zones||[]).reduce((n,x,i)=>n+(i%2?x:0),0),count);
   assert.equal(p.v.power||0,r.extra23.reduce((n,d,i)=>n+(r.actions[i][1]===s&&r.actions[i][2]===p.i?d[2]:0),0));
  }
 }
 const pass=game(0);pass.kick=false;
 M.advanceAim(pass,K.turnLimit(pass));
 assert.equal(pass.pauses23[0][4],0);
 assert.ok(M.shoot(pass,{skip21:true}));
 assert.equal(pass.pauses23[1][4],1);
 assert.ok(pass.clock.elapsed>0);
 assert.deepEqual(pass.stats,S.newStats());
});
test('06-06/07/08. Filters werken vóór de begrenzing en wijzigen de trainersinformatie niet',()=>{
 function match(day,type,h='c0',a='c1'){
  return {day,type,h,a,code:'Nederland',sc:[1,0],stats:[[22,20,5,4,1,0,2],[10,9,3,2,1,0,1]]};
 }
 const w={day:12,year:2,fixtures:[match(12,'cup'),match(1,'cup'),...Array.from({length:10},(_,i)=>match(i+2,'league','c0',i%2?'c2':'c1'))],
  history:[{year:1,reports:[match(88,'cup','c1','c0')]}]};
 const before=O.report(w,'c0');
 const report=q=>O.report(w,'c0',12,q);
 assert.equal(before.rows.length,6);assert.ok(before.rows.every(r=>!('fixture' in r)));
 assert.equal(report({size:3}).rows.length,3);
 assert.deepEqual(report({year:1}).rows.map(r=>r.day),[88]);
 assert.deepEqual(report({opponent:'c1',kind:'cup'}).rows.map(r=>r.day),[1,88]);
 const own=report({year:2,kind:'cup'}).summary;
 assert.equal(own.against/own.faced,.2);assert.equal(own.on/own.turns,4/22);
 assert.deepEqual(O.report(w,'c0'),before);
});
test('06-05/16. Elk oefenprofiel met film gebruikt de voorafinformatie. Een aftrap blijft apart',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 const {core_practice:D}=await engine('ui/game.js','ui/month.js');
 for(const name of ['direct','hoek','schuin','band','combinatie','dekking','ruimtes','aftrap']){
  const m=game(0);
  assert.ok(D.resetPractice(m,D.preset(name)));m.practice=true;
  const action={slot:4,power:.91,angle:.2};
  const initial=structuredClone(m);
  const x=Q.estimateChance(m.board,0,action,M.active(m,4)).xg;
  const expected=name==='aftrap'?undefined:x;
  assert.ok(M.shoot(m,action));assert.equal(m.tracking.xg10,expected);
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.lastShot.xg21,expected);
  assert.equal(m.expected[0][1],expected||0);
  initial.recordReplays=false;
  assert.ok(M.shoot(initial,action));
  assert.equal(initial.tracking.xg10,undefined);
 }
});
test('06-02/04. Vier perioden met eigen acties gevolgd door fysieke strafschoppen',async()=>{
 const {core_penalties:B}=await engine();
 const m=M.createMatch(teams.c0,teams.c1,{seed:23903,first:0,perHalf:6,ko:true});
 m.recordReplays=true;
 for(let h=1;h<=4;h++){
  assert.equal(m.half,h);
  const s=m.turn;
  assert.equal(m.kick,true);
  assert.ok(M.shoot(m,{slot:s*5,angle:0,power:.035}));
  while(m.phase==='rolling')M.tick(m);
  assert.equal(m.kick,false);
  // Start de afsluitende zet op de laatste tick. Laat de echte
  // balbaan uitrollen zodat de hele actie bij deze periode hoort.
  const x=(1-s)*5;
  m.board.forEach((v,i)=>{v.x=(i+1)*72;v.y=40;});
  Object.assign(m.board[x],{x:s?485:355,y:240});
  Object.assign(m.board[10],{x:s?590:250,y:240});
  m.clock.elapsed=K.boundary(m)-1;
  assert.ok(M.shoot(m,{slot:x,angle:s?0:Math.PI,power:1}));
  while(m.phase==='rolling')M.tick(m);
  const p=m.periods.at(-1),first=s===0?1:0;
  assert.equal(p.half,h);
  assert.equal(p.score[first],Math.ceil(h/2));
  assert.equal(p.score[s],Math.floor(h/2));
  for(let side=0;side<2;side++){
   const before=m.periods.at(-2)?.stats[side]||S.newStats()[side];
   assert.equal(p.stats[side][0]-before[0],1);
   assert.equal(p.stats[side][2]-before[2],Number(side!==s));
   assert.equal(p.stats[side][3]-before[3],Number(side!==s));
  }
  if(h<4)M.resumeHalf(m);
 }
 assert.equal(m.phase,'penalties');
 const unchanged=()=>structuredClone([m.score,m.expected,m.stats,m.periods,m.goals,m.actions20]);
 const base=unchanged();
 for(let i=0;i<200&&m.phase==='penalties';i++)B.automateSeries(m);
 assert.equal(m.phase,'done');
 assert.ok(m.series.attempts.length>0);
 assert.deepEqual(unchanged(),base);
 const report=S.report21(m);
 assert.equal(report.duration,120);
 assert.deepEqual(report.actions.map(a=>a[3]),[1,1,2,2,3,3,4,4]);
 assert.equal(report.actions.length,m.shots20.length);
 for(const side of [0,1]){
  const players=report.rows.filter(p=>p.s===side);
  assert.equal(players.reduce((n,p)=>n+p.minutes,0),600);
  assert.equal(players.reduce((n,p)=>n+(p.v.xg21||0),0),m.expected[side][1]);
  assert.equal(players.reduce((n,p)=>n+(p.v.goals||0),0),2);
  assert.equal(m.stats[side][2],2);
 }
});
