// Vanuit de projectmap. Zonder argumenten volstaan de bewaarde metingen.
// Voeg desgewenst als argumenten de mappen met season-N-lineups.json.gz toe.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import {meting} from './richtproef49.mjs';

const root='docs/meting-3.0/veld/';
const path=process.env.SSL_SITE||'dist/site';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const round='world/game-round.js', hash=sha(read(path+'/'+round));
console.log('Wedstrijd',hash,'carrière',sha(read(path+'/world/game-worker.js')));
const worker=await engine();
const {world_career:C,world_competitions:T,data_clubs:B,core_players:Q}=worker;
const v=await engine(round);
const {core_clock:K,core_ai:A,core_match:M,core_physics:F,core_players:P,core_execution:E}=v;
const groups=new Map();
const add=(label,score)=>{
 const group=groups.get(label)||[];
 group.push(score);
 groups.set(label,group);
};
const table=()=>{
 console.log('reeks | n | w–g–v | goals/duel | 0–0 | 10+ | hoogste som | unieke scores');
 for(const [label,games] of groups){
  const n=games.length,w=games.filter(([a,b])=>a>b).length,d=games.filter(([a,b])=>a===b).length;
  const totals=games.map(([a,b])=>a+b);
  console.log([label,n,[w,d,n-w-d].join('–'),(totals.reduce((a,b)=>a+b)/n).toFixed(3),
   totals.filter(x=>!x).length,totals.filter(x=>x>=10).length,Math.max(...totals),new Set(games.map(s=>s.join('-'))).size].join(' | '));
 }
 groups.clear();
};
const cases=[],seen=new Set(),control=new Map(),opening=new Map();
for(const name of ['video/duels-23901','video/duels-23917','video/321-koppels','video/321-aanvulling','richten/na']){
 let header;
 for(const line of unpack(read(root+name+'.jsonl.gz')).toString().trim().split('\n')){
  const g=JSON.parse(line);
  if(!g.results){
   assert.equal(g.game||g.engines[1],hash);
   header=g;
   continue;
  }
  const quick=!!header.list||!!header.exhibition;
  const teams=header.list||header.cases;
  const pair=teams.find(([n])=>n===g.name);
  if(header.list&&pair.length>3)continue;
  const mode=header.mode==='gekoppeld'?'niveau':quick?'los':'carrièreselectie';
  const label=mode+' '+g.name;
  assert.equal(g.results.length,4);
  for(const r of g.results){
   const key=[g.seed,r.side,r.first].join('/');
   assert.ok(!seen.has(label+key));seen.add(label+key);
   if(mode==='niveau'){
    assert.deepEqual(r.initial.map(row=>[...new Set(row)]),pair[3].map(n=>[n]));
    if(!control.has(key))control.set(key,g.control);
    assert.ok(g.control);assert.equal(control.get(key),g.control);
   }
   if(r.detail){
    // De aftrap moet soms opnieuw. Alleen de eerste werkelijke open zet
    // tellen, ook als de oorspronkelijke aftrapper die mag nemen.
    const q=r.detail.find(x=>!x.kick);
    const team=q.side^r.side;
    assert.ok(r.detail[0].kick&&r.detail.slice(0,r.detail.indexOf(q)).every(x=>x.kick));
    const label=g.name+' '+team;
    const stats=opening.get(label)||{n:0,herstart:0,xg400:0,goal:0,own:0};
    stats.n++;stats.herstart+=+(q.count>1);stats.xg400+=+(q.xg>=400);
    stats.goal+=+(q.both===1);stats.own+=+(q.both===-1);
    opening.set(label,stats);
    assert.deepEqual([r.rows[0].goal+r.rows[1].own,r.rows[1].goal+r.rows[0].own],r.score);
   }
   add(label,r.score);
  }
  if((g.seed===23903&&g.name==='Real–MVV'&&!quick)||(g.seed===23901&&g.name==='Oostende–Boavista'))
   cases.push({g,quick,teams,pair});
 }
}
assert.equal(seen.size,1024+768+960);
assert.equal(control.size,320);
table();
assert.equal([...opening.values()].reduce((s,t)=>s+t.n,0),768);
for(const [team,stats] of opening)console.log('Eerste beurt na aftrap',team,stats);

for(const dir of process.argv.slice(2)){
 for(let y=1;y<=10;y++){
  const archive=JSON.parse(unpack(read(dir+'/season-'+y+'-lineups.json.gz')));
  assert.equal(archive.missing,0);assert.equal(archive.perHalf,20);
  assert.equal(archive.recorded,archive.games.length);
  const ids=new Set();
  for(const g of archive.games){
   if(g.type!=='league')continue;
   assert.ok(!g.quick&&!ids.has(g.id));ids.add(g.id);
   add('thuis',g.score);
   const [a,b]=g.teams.map(t=>t.effective);
   const gap=Math.abs(a-b);
   if(gap>0)add('sterkere basis',a>b?g.score:g.score.slice().reverse());
   if(Math.max(a,b)<60)add('beide onder 60',g.score);
   if(Math.min(a,b)>=80)add('beide vanaf 80',g.score);
  }
 }
}
if(groups.size)table();
assert.equal(cases.length,2);
// Los duel, dezelfde handmatig gekozen openingszet voor Roda. De tegenstander
// kiest de reactie op het echte bord na de aftrap. Gebruik de gebruikersroute
// uit veldproef.mjs met de volledige motor, zonder de AI van Roda.
function roda(){
 const {core_clock:K,core_ai:A,core_match:M,core_physics:F}=worker;
 const team=(id,n)=>Q.teamFrom(B.clubs.find(t=>t.id===id),n);
 let setup;
 for(const [y,power] of [[202,.25],[227,.50]]){
  let firstBall;
  for(const id of ['c30','c2']){
   const m=M.createMatch(team('c23',23901),team(id,23908),{seed:23901,first:0,perHalf:20});
   M.setupCoaches(m,[0]);m.coaches17=[false,true];
   const current=[m.teams[0],m.on[0],m.board.slice(0,5),m.board[10]];
   setup??=structuredClone(current);
   assert.deepEqual(setup,current);
   const strike=action=>{
    assert.ok(M.shoot(m,action));
    while(m.phase==='rolling')M.tick(m);
   };
   M.advanceAim(m,5*F.HZ);
   const who=m.board[4],name=M.active(m,4).name;
   strike({slot:4,angle:Math.atan2(y-who.y,420-who.x),power});
   assert.ok(!m.kick&&m.turn===1);
   const ball=[m.board[10].x,m.board[10].y];
   firstBall??=ball;
   if(power===.25)assert.deepEqual(ball,firstBall);
   M.advanceAim(m,K.preparation(m));M.autoSub(m,1);
   const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
   const player=M.active(m,a.slot).name;
   strike(a);
   console.log(name,y,power,ball,m.teams[1].name,player,trace.trials.length,a.type,m.actions20.at(-1).xg,m.score);
  }
 }
}
roda();
for(const {g,quick,teams,pair} of cases){
 // Behoud dezelfde volgorde van oefenduels als in niveaureeks.mjs.
 let selected;
 if(quick)selected=pair.slice(1).map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),g.seed+7*i));
 else{
  const w=C.createWorld(null,g.seed);
  for(const [name,left,right] of teams){
   selected=C.matchFor(w,T.fixture(w,0,left,right,'friendly','Niveau')).teams;
   if(name===g.name)break;
  }
 }
 for(const r of g.results){
  const {side,first}=r,order=[side,1-side];
  const m=M.createMatch(...order.map(i=>selected[i]),{seed:g.seed,perHalf:20,first:side^first});
  assert.equal(m.clock.regular,240*F.HZ);
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  const initial=order.map(s=>m.on[s].map(i=>P.overall(m.teams[s].roster[i])));
  const motion=createHash('sha256'),detail=[];
  const inspect=side===0&&first===0;
  if(inspect)m.goals=[];
  if(inspect)console.log(g.name,'start',initial,'trainer',m.teams.map(t=>t.manager),'bank',m.teams.map(t=>t.roster.length-5));
  while(m.phase!=='done'){
   if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
   const {turn:s,count}=m;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||s!==m.turn||count!==m.count)continue;
   M.autoSub(m,s);
   const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
   const who=M.active(m,a.slot);
   const probe=meting(v,m,a,trace);
   // Alleen de tweede finalist op het bord vóór de beslissende tegentreffer.
   // Dezelfde uitvoeringstrekking, geen perfect losgelaten schot.
   if(inspect&&!quick&&count===36){
    const alt=structuredClone(m),[firstPlan,second]=trace.finalists;
    const move=({slot,angle,power})=>({slot,angle,power});
    assert.deepEqual(move(firstPlan),a.intent);
    const shot=E.release(alt,move(second),M.active(alt,second.slot));
    assert.ok(M.shoot(alt,shot));
    while(alt.phase==='rolling')M.tick(alt);
    console.log('Tweede keuze',second.type,move(second),'na de beurt',alt.score);
    A.simulate(alt);
    console.log('Eindstand alternatief',alt.score,'zetten',alt.count);
   }
   assert.ok(M.shoot(m,a)&&probe);
   while(m.phase==='rolling')M.tick(m);
   motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
   const q=probe(m);
   detail.push(q);
   if(inspect&&(!count||q.both||q.xg>=400||m.phase==='done'))
    console.log(count+1,who.name,trace.plan.mode,q.type,q.fit.toFixed(1),q.xg,q.exact,q.onlyAngle,q.onlyPower,q.both,q.steps,m.score);
  }
  const score=order.map(s=>m.score[s]);
  if(inspect)console.log('Doelpunten en wissels',m.goals,m.changes);
  console.log(g.name,g.seed,side,first,score,'xG',order.map(s=>m.expected[s][1]),m.count,'zetten','wissels',m.subs);
  assert.deepEqual(score,r.score);
  assert.deepEqual(order.map(s=>m.expected[s][1]),r.rows.map(t=>t.xg));
  if(r.detail){
   assert.deepEqual(initial,r.initial);
   assert.deepEqual(JSON.parse(JSON.stringify(detail)),r.detail);
   assert.equal(motion.digest('hex'),r.motion);
  }
 }
}
