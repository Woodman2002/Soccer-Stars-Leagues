// Speel de vastgelegde zetten terug. Scheid vooraf gekozen bandplannen
// van een achteraf waargenomen bandcontact. Nieuwe AI-keuzes blijven uit.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const path='docs/meting-3.0/veld',out=process.argv[2]||path+'/video';
const file='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const game=hash(readFileSync(site+'/'+file));
const {core_clock:K,core_match:M,core_players:P,core_physics:F,core_strategy:S,core_execution:E,core_chance:V}=await engine(file);
const {data_clubs:B,core_players:Q,world_career:C,world_competitions:T}=await engine();
const records=gunzipSync(readFileSync(path+'/richten/na.jsonl.gz')).toString().trim().split('\n');
const banks=new Map(),situations=new Map(),coverage=new Map(),ids=new Set();
const bankTypes=new Set(['bal via band','schijf via band','dubbele band']);
// Een tweede berekening met dezelfde uitvoeringsfouten, maar een ander
// puntenpatroon dan de 40 of 120 proeven van de meter. Zie tools/xg-audit.mjs.
function halton(i,base){
 let place=1,result=0;
 while(i){place/=base;result+=place*(i%base);i=Math.floor(i/base)}
 return result;
}
const draws=Array.from({length:2048},(_,j)=>{
 const r=Math.sqrt(-2*Math.log(halton(j+1,2))),a=2*Math.PI*halton(j+1,3);
 return [r*Math.cos(a),r*Math.sin(a)];
});
const audit=['soort_duel,duel,start,kant,eerste,beurt,ploeg,plan,eigen_helft,treffers,proeven,raak_1024,raak_2048,goal'];
function compare(m,a,p){
 const {slot,power,angle}=a,cmd={slot,power,angle};
 const sigma=E.spread(p,E.pressure(m)),speed=P.powerLimit(p);
 const forecast=V.estimateChance(m.board,m.turn,cmd,p,sigma);
 assert.equal(forecast.xg,a.xg);
 let hits=0,half=0;
 const seen=new Map();
 for(const [j,[z,t]] of draws.entries()){
  const q=E.vary(cmd,p,sigma,z,t),key=q.angle+','+q.power;
  if(!seen.has(key)){
   const board=F.cloneBoard(m.board);
   F.launch(board,q,speed);
   seen.set(key,Number(F.settle(board,m.turn).goal===m.turn));
  }
  hits+=seen.get(key);
  if(j===1023)half=hits;
 }
 return [forecast.goals,forecast.samples,half,hits];
}
function add(map,key,stats){
 const row=map.get(key)||{};
 for(const [k,v] of Object.entries(stats))row[k]=(row[k]||0)+Number(v);
 map.set(key,row);
}
function csv(map,name,columns){
 const keys=Object.keys(map.values().next().value);
 const lines=[columns+','+keys.join(',')];
 for(const [id,row] of [...map].sort()){
  const data=keys.map(k=>row[k]);
  assert.ok(data.every(Number.isSafeInteger));
  lines.push(id+','+data.join(','));
 }
 writeFileSync(out+'/'+name+'.csv',lines.join('\n')+'\n');
}
let head,w,total=0,kickoffs=0,skips=0;
for(const line of records){
 const r=JSON.parse(line);
 if(r.mode){
  assert.equal(r.game,game);
  head=r;w=r.exhibition?null:C.createWorld(null,r.first);
  continue;
 }
 const [,left,right]=head.cases.find(([name])=>name===r.name);
 const pair=head.exhibition?[left,right].map((id,i)=>Q.teamFrom(B.clubs.find(t=>t.id===id),r.seed+7*i)):
  C.matchFor(w,T.fixture(w,0,left,right,'friendly','Niveau')).teams;
 for(const g of r.results){
  const {side,first}=g;
  const key=[head.exhibition,r.seed,r.name,side,first].join('/');
  assert.ok(!ids.has(key));ids.add(key);
  const m=M.createMatch(pair[side],pair[1-side],{seed:r.seed,perHalf:20,first:side^first});
  M.setupCoaches(m,[]);m.coaches17=[true,true];
  const rosters=[side,1-side].map(s=>m.teams[s].roster.map(p=>[p.id,p.power,p.aim,p.mass,p.stamina,p.fit]));
  assert.equal(hash(JSON.stringify(rosters)),g.teams);
  let i=0;
  while(m.phase!=='done'){
   assert.ok(m.count<500);
   if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
   const {turn:s,count,kick}=m;
   M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
   if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
   M.autoSub(m,s);
   const a=g.detail[i];
   if(!a||a.count!==count){assert.ok(M.shoot(m,{skip21:true}));skips++;continue}
   i++;
   const p=M.active(m,a.slot);
   assert.equal(a.fit,p.fit);assert.equal(a.side,s);assert.equal(a.kick,kick);
   const plan=S.gamePlan(m,s),late=K.progress(m)>.75,delay=m.clock.aim;
   const us=s^side,team=r.name.split('–')[us];
   const state=m.score[s]>m.score[1-s]?'voor':m.score[s]<m.score[1-s]?'achter':'gelijk';
   const deep=s?m.board[10].x>F.W/2:m.board[10].x<F.W/2;
   const chosen=bankTypes.has(a.type),target=a.xg>=225&&a.xg<235;
   const check=!kick&&chosen&&target?compare(m,a,p):null;
   const action=E.release(m,{angle:a.angle,power:a.power,slot:a.slot,type:a.type},p);
   assert.equal(action.power,a.given);
   assert.equal(Math.round((action.angle-a.angle)/P.angleIncrement(p))||0,a.steps);
   const before=m.score.slice(),start=F.cloneBoard(m.board),returned=new Set();
   assert.ok(M.shoot(m,action));
   while(m.phase==='rolling')M.tick(m,(kind,d)=>{if(kind==='return')returned.add(5*d.side+d.slot)});
   const row=m.actions20.at(-1),goal=m.score[s]-before[s],own=m.score[1-s]-before[1-s];
   assert.equal(goal-own,kick?0:a.both);
   assert.equal(row.xg,a.xg);
   if(kick){kickoffs++;continue}
   total++;
   // Geen veranderingen in de bezetting meetellen door doelpunten, pauzes,
   // aftrappen of een door de spelregels teruggeplaatste geselecteerde schijf.
   const depth=d=>s?F.W-d.x:d.x;
   const covers=d=>!d.off21&&depth(d)<=F.W/5&&Math.abs(d.y-F.H/2)<=F.GOAL;
   const occupied=board=>board.slice(5*s,5*s+5).some(covers);
   const selected=start[a.slot],after=m.board[a.slot];
   const keep=!goal&&!own&&m.phase==='aim'&&!m.kick;
   const back=keep&&!returned.has(a.slot)&&depth(selected)-depth(after)>=2*F.R;
   const close=back&&covers(after)&&depth(after)<=2*F.R;
   const withdrew=back&&covers(after)&&!covers(selected);
   const vacancy=keep&&!occupied(start);
   const defending=['terugzakken','dekking','schietlijn sluiten'].includes(a.type);
   const coverStats={zetten:1,bord_behouden:keep,plan_verdedigen:defending,plan_terugzakken:a.type==='terugzakken',
    automatisch_terug:returned.size,terug_voor_doel:withdrew,via_verdedigingsplan:withdrew&&defending,
    terug_tot_een_diameter:close,zonder_contact:close&&row.miss,
    vrij_voor:vacancy,gevuld:vacancy&&occupied(m.board),gedekt_voor:keep&&occupied(start),
    vrijgegeven:keep&&occupied(start)&&!occupied(m.board)};
   for(const part of late?['alle','laatste kwart']:['alle'])add(coverage,[state,part].join(','),coverStats);
   if(check)audit.push([head.exhibition?'los':'carrièreselectie',r.name,r.seed,side,first,count,team,a.type,Number(deep),...check,goal].join(','));
   const tags=['alle',chosen?'bandplan':'ander plan',row.bank?'bal raakte lange band':'geen lange band'];
   if(chosen)tags.push(a.type);
   if(deep){
    tags.push('eigen helft');
    if(chosen)tags.push('bandplan eigen helft');
    if(row.bank)tags.push('bal raakte lange band eigen helft');
   }
   for(const category of tags){
    const stats={zetten:1,bandcontact:row.bank,xG_duizendsten:a.xg,goals:goal,pogingen:row.attack,op_doel:row.on};
    add(banks,[category,'alle'].join(','),stats);
    if(target)add(banks,[category,'0.23'].join(','),stats);
   }
   const stats={zetten:1,afsluiten:plan.mode==='Afsluiten',balans:plan.mode==='Balans houden',druk:plan.mode==='Druk zetten',
    denktijd_ticks:delay,geen_contact:row.miss,dekking_zonder_contact:row.miss&&a.type==='dekking',
    terugzakken_zonder_contact:row.miss&&a.type==='terugzakken',pogingen:row.attack,op_doel:row.on,goals:goal};
   for(const part of late?['alle','laatste kwart']:['alle'])add(situations,[r.name,team,state,part].join(','),stats);
  }
  assert.equal(g.detail.length,i);
  assert.deepEqual(g.score,[m.score[side],m.score[1-side]]);
  assert.deepEqual([m.stats[side][6],m.stats[1-side][6]],g.rows.map(t=>t.bank));
 }
}
assert.deepEqual([F.HZ,ids.size,total,kickoffs,skips],[120,768,24469,6955,3]);
assert.equal(banks.get('alle,0.23').zetten,547);
assert.equal(banks.get('alle,0.23').goals,130);
assert.equal(audit.length,61);
writeFileSync(out+'/bandproeven.csv',audit.join('\n')+'\n');
csv(banks,'band','categorie,xG');
csv(situations,'spelplan','duel,ploeg,stand,periode');
csv(coverage,'doelzone','stand,periode');
