// Eén volledig traject per variant bij een vooraf gekozen wedstrijd.
// Voer uit vanuit de checkout met de bijbehorende testbundel.
import fs from 'node:fs';
import zlib from 'node:zlib';
import v8 from 'node:v8';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {engine}=await import(pathToFileURL(resolve('tests/bundle.mjs')));
const [input,rows,id='f0']=process.argv.slice(2);
const source=fs.readFileSync(input),world=v8.deserialize(zlib.gunzipSync(source));
const ref=fs.readFileSync(rows,'utf8').trim().split('\n').map(l=>JSON.parse(l)).find(x=>x.id===id);
const {raw,f,quick}=world.rows.find(r=>r.f.id===id);
const {core_ai:A,core_strategy:S,core_match:M,core_players:P,world_tactics:T,core_clock:K}=await engine();
const hash=v=>createHash('sha256').update(v).digest('hex');
assert.equal(ref.input,hash(source));
assert.equal(hash(fs.readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))),world.stamp);
function swap(m){
 const [x,y]=m.teams;
 for(const k of ['boss20','manager'])[x[k],y[k]]=[y[k],x[k]];
 for(const t of m.teams)t.staff20=S.staff20(t);
}
for(const [mode,start,game] of [['base',0,0],['opening',1,0],['later',0,1],['switched',1,1]]){
 const m=structuredClone(raw);
 if(start)swap(m);
 T.opening18(world,f,m);
 if(start!==game)swap(m);
 if(quick)m.quick13=true;
 K.ensureClock(m);m.coaches17=[true,true];
 if(m.quick13&&!m.expected)m.expected=[[0,0],[0,0]];
 while(m.phase!=='done'){
  if(m.phase==='break'){
   for(let s=0;s<2;s++)M.autoSub(m,s);
   M.resumeHalf(m);continue;
  }
  assert.equal(m.phase,'aim');
  const side=m.turn;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||side!==m.turn)continue;
  const swap=!!M.autoSub(m,side);
  const trace={},a=(A.computerShot||A.chooseShot)(m,null,A.defaultWeights,trace);
  const p=a.skip21?null:M.active(m,a.slot);
  const row={mode,n:m.count+1,side,half:m.half,time:K.clockText(m),swap,player:p?.name,move:a.type,
   angle:p?P.releaseAngle(p,a.angle)*180/Math.PI:null,power:a.power,budget:trace.budget,kick:m.kick,
   ball:[m.board[10].x,m.board[10].y],layout:hash(JSON.stringify(m.board.map(b=>[b.x,b.y]))),before:m.score.slice()};
  assert.ok(M.shoot(m,a));
  while(m.phase==='rolling')M.tick(m);
  console.log(JSON.stringify({...row,after:m.score}));
 }
 assert.deepEqual(m.score,ref[mode]);
}
