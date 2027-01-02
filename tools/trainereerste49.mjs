// 05-29 • Controle van de eerste keuze op hetzelfde bord in 2.41 en 3.0.
// Voer uit vanuit de bijbehorende checkout, met dezelfde bundel als trainerbron49.
import fs from 'node:fs';
import zlib from 'node:zlib';
import v8 from 'node:v8';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const [input,out]=process.argv.slice(2);
const w=v8.deserialize(zlib.gunzipSync(fs.readFileSync(input)));
const site=process.env.SSL_SITE||'dist/site';
const code=fs.readFileSync(resolve(site,'world/game-worker.js'));
assert.equal(createHash('sha256').update(code).digest('hex'),w.stamp);
const {core_execution:E,core_ai:A,core_strategy:S,core_match:M,core_players:P,world_tactics:T,core_clock:C}=await engine();
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
function coach(m){
 const [x,y]=m.teams;
 [x.boss20,y.boss20]=[y.boss20,x.boss20];[x.manager,y.manager]=[y.manager,x.manager];
 x.staff20=S.staff20(x);y.staff20=S.staff20(y);
}
const pof=(m,i)=>[m.board[i].x,m.board[i].y];
const loc=m=>m.board.slice(0,10).map((_,i)=>pof(m,i));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// De opening wordt eerst met de oorspronkelijke trainers bepaald.
// Pas daarna wisselen zij van club voor de keuze van de eerste zet.
// De twee aanvullende borden vergelijken uitsluitend de uitgangsposities.
const results=[];
for(const {f,raw,quick,prepared} of w.rows){
 const base=structuredClone(raw),exch=structuredClone(raw),kick=structuredClone(raw);
 coach(exch);kick.first=kick.turn=1-kick.first;
 for(const m of [base,exch,kick]){T.opening18(w,f,m);if(quick)m.quick13=true}
 assert.equal(hash(base),prepared);
 const late=structuredClone(base);coach(late);
 assert.deepEqual(loc(base),loc(late));
 const side=base.first;
 const get=m=>{
  m.coaches17=[true,true];
  if(m.quick13&&!m.count&&!m.expected)m.expected=[[0,0],[0,0]];
  M.advanceAim(m,Math.max(0,C.preparation(m)-m.clock.aim)); assert.equal(m.turn,m.first);assert.equal(m.phase,'aim');
  M.autoSub(m,side);
  const x={},aim=A.chooseShot(m,null,A.defaultWeights,x);
  assert.ok(!aim.skip21);
  const cmd=E?E.release(m,aim,M.active(m,aim.slot)):aim;
  if(E)assert.deepEqual(cmd,A.computerShot(m));
  const team=m.teams[side],p=M.active(m,cmd.slot),angle=P.releaseAngle(p,cmd.angle);
  const u=x.plan.skills,part=.42*u.management+.18*u.adapt+.4*(x.plan.pressure>0?u.attack:u.defence);
  const players=m.on[side].map(i=>team.roster[i]).reduce((sum,p)=>sum+.8*P.precision12(p)+.2*P.insight(p),0)/5;
  if(E){
   assert.ok(Math.abs(.32*part+.68*x.plan.field-x.level)<1e-8);
   assert.ok(Math.abs(players-x.sight)<1e-8);
  }else assert.ok(Math.abs(.45*part+.55*players-x.level)<1e-8);
  return {cmd,slot:cmd.slot,ang:angle,power:cmd.power,who:p.name,label:cmd.type,t:m.clock.aim,manager:team.manager,grid:x.grid,level:x.level,part,players,budget:x.budget,pressure:x.plan.pressure,trials:x.trials.length};
 };
 const a=get(base),b=get(late);
 assert.equal(a.players,b.players);
 if(E)assert.equal(a.grid,b.grid);
 // Houd de speler, de hoek en de inzet van elke kandidaat vast.
 // Vergelijk direct na lancering, voordat de eerste botsing plaatsvindt.
 for(const cmd of [a.cmd,b.cmd]){
  const m=structuredClone(base),n=structuredClone(late);
  if(E){
   // Gelijk speelbord én dezelfde klok voor de uitvoering. Een trainer
   // kan in werkelijkheid besluiten de beschikbare tijd anders te gebruiken.
   n.clock=structuredClone(m.clock);
   const shot=(u)=>E.release(u,cmd.intent,M.active(u,cmd.slot));
   assert.deepEqual(shot(m),shot(n));
  }
  assert.ok(M.shoot(m,cmd)&&M.shoot(n,cmd)); assert.deepEqual(m.board,n.board);
 }
 const first=x=>x.slot+':'+x.ang+':'+x.power;
 const obj={id:f.id,teams:base.teams.map(t=>t.name),side,adv:a.manager-b.manager,ball:!eq(pof(base,10),pof(exch,10)),kickBall:!eq(pof(base,10),pof(kick,10)),
  changed:!eq(loc(base),loc(exch)),kickChange:!eq(loc(base),loc(kick)),
  name:!eq(base.active21.map(z=>z.name),kick.active21.map(z=>z.name)),
  first:first(a)!==first(b),actor:a.slot!==b.slot,angle:a.ang!==b.ang,power:a.power!==b.power,time:a.t!==b.t,grid:a.grid!==b.grid,budget:a.budget!==b.budget,
  pressure:Math.sign(a.pressure)!==Math.sign(b.pressure),against:(a.manager-b.manager)*(a.level-b.level)<0,a,b};
 results.push(obj);
}
for(const set of [results,results.filter(x=>Math.abs(x.adv)>=10),results.filter(x=>x.adv===0)]){
 const counts={n:set.length};
 if(set.length)for(const [k,v] of Object.entries(set[0]))if(typeof v==='boolean')counts[k]=set.filter(x=>x[k]).length;
 console.log(counts)
}
fs.writeFileSync(out,results.map(x=>JSON.stringify(x)).join('\n')+'\n');
