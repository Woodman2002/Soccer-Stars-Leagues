// 05-29. Echte trainers en echte vijftallen uit de gepubliceerde openingsproef.
// Vier eerste werelden, vooraf gepaard op volgorde. Maximaal 4 × 4 × 4 duels.
// node tools/trainerkruis49.mjs > kruis.jsonl  (SSL_SITE kan een uitgepakte ZIP aanwijzen)
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
const {core_clock:K,core_ai:A,core_match:M,core_execution:E}=await engine('world/game-round.js');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const worker=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-round.js'))).digest('hex');
const open=name=>gunzipSync(file('docs/meting-3.0/veld/'+name));
const items=JSON.parse(open('traineropeningen.json.gz')).items.slice(0,4);
const stored=open('vijftalzetten.jsonl.gz').toString().trim().split('\n').slice(1).map(JSON.parse);
const fields=['manager','style','boss20','staff20'];
function changeCoach(team,coach){
 for(const key of fields)team[key]=structuredClone(coach[key]);
 assert.equal(team.style,team.boss20.style);
 assert.deepEqual(team.staff20,team.boss20.craft32);
}
function changeFive(team,source){
 const old=team.roster.slice(0,5),players=structuredClone(source.roster.slice(0,5));
 for(let i=0;i<5;i++){
  const p=old[i].id,q=players[i].id;
  // Elke nieuwe speler erft dezelfde opdracht per plaats, zonder verwijzing naar de vorige bezetting.
  team.line14.priorities[q]=team.line14.priorities[p];
  delete team.line14.priorities[p];
  if(team.line14.captain===p)team.line14.captain=q;
  assert.ok(!team.line14.rest.includes(p));
 }
 team.roster.splice(0,5,...players);
}
function run(h,index,coach,five){
 const {seed,pair}=items[h],side=Math.floor(index/2),other=1-side,order=[side,other],kickoff=index%2;
 const [roda,top]=structuredClone(pair),guest=items[h^1].pair[0];
 if(five)changeFive(roda,guest);
 if(coach)changeCoach(roda,guest);
 const clubs=[roda,top];
 const ids=clubs.flatMap(t=>t.roster.map(p=>p.id));
 assert.equal(new Set(ids).size,ids.length);
 const m=M.createMatch(clubs[side],clubs[other],{seed,first:kickoff,perHalf:20});m.coaches17=[true,true];
 const identity={
  board:digest(m.board.map(({x,y,r})=>[x,y,r])),plan:digest(m.active21.map(v=>v.points)),opponent:digest(m.teams[other]),
  playerIDs:m.teams[side].roster.slice(0,5).map(p=>p.id),roster:digest(m.teams[side].roster),
  coach:digest(fields.map(k=>m.teams[side][k])),bench:digest(m.teams[side].roster.slice(5))
 };
 const motion=createHash('sha256'),turns=[];
 let skips=0,checked=0;
 while(m.phase!=='done'){
  assert.ok(m.count<500);
  if(m.phase==='break'){M.autoSub(m,0);M.autoSub(m,1);M.resumeHalf(m);continue}
  const s=m.turn,count=m.count;
  M.advanceAim(m,Math.max(0,K.preparation(m)-m.clock.aim));
  if(m.phase!=='aim'||s!==m.turn||m.count!==count)continue;
  M.autoSub(m,s);
  const t={},a=A.computerShot(m,null,A.defaultWeights,t);
  if(a.skip21){assert.ok(M.shoot(m,a));skips++;continue}
  const own=s===side,p=M.active(m,a.slot),score=m.score.slice();
  const r={n:count,club:+!own,kick:m.kick,who:p.name,id:p.id,slot:a.slot,ball:[m.board[10].x,m.board[10].y],angle:a.intent.angle,power:a.intent.power,
   type:a.type,release:[a.angle,a.power],time:m.clock.aim,limit:K.turnLimit(m),rush:E.pressure(m),sight:t.sight,level:t.tactics,
   trials:t.trials.length,seen:t.observed[10],clock:m.clock.elapsed};
  if(own){
   // Alleen de coach varieert in de tegenproef. Speler, klok en de gevraagde zet blijven gelijk.
   const copy=structuredClone(m);
   changeCoach(copy.teams[s],coach?pair[0]:guest);
   for(const frozen of [true,false]){
    const limit=v=>K.turnLimit(frozen?v:{...v,limit21:null});
    assert.equal(limit(m),limit(copy));
   }
   assert.equal(E.pressure(copy),r.rush);
   assert.deepEqual(E.release(copy,t.chosen,M.active(copy,a.slot)),a);checked++;
   // Houd de klok gelijk en vergelijk op de eerste eigen bal het zicht en het plan.
   if(checked===1){
    const c={},b=A.computerShot(copy,null,A.defaultWeights,c);
    assert.deepEqual([t.sight,t.grid],[c.sight,c.grid]);
    assert.deepEqual(m.on[s],[0,1,2,3,4]);
    assert.ok(!b.skip21);
    r.switched={sameView:digest(t.observed)===digest(c.observed),type:b.type,who:M.active(copy,b.slot).name,slot:b.slot,
     power:b.intent.power,angle:b.intent.angle,level:c.tactics,trials:c.trials.length};
    // Bij identieke aanloop in het echte duel vergelijken we ook de werkelijke banen.
    if(!count){
     const result=(view,action)=>{
      const x=structuredClone(view);assert.ok(M.shoot(x,action));while(x.phase==='rolling')M.tick(x);
      return [x.board,x.score,x.clock.elapsed];
     };
     for(const z of [a,b])assert.deepEqual(result(m,z),result(copy,z));
    }
   }
  }
  assert.ok(M.shoot(m,a));while(m.phase==='rolling')M.tick(m);
  const move=m.actions20.at(-1);
  Object.assign(r,{attack:+!!move.attack,on:+!!move.on,goal:m.score[s]-score[s],against:m.score[1-s]-score[1-s],end:[m.board[10].x,m.board[10].y]});
  turns.push(r);motion.update(JSON.stringify([a,m.board,m.score,m.clock.elapsed]));
 }
 const out={seed,index,coach:+coach,five:+five,name:roda.boss20.name,guest:items[h^1].seed,identity,skips,checked,score:order.map(s=>m.score[s]),subs:order.map(s=>m.subs[s]),motion:motion.digest('hex'),turns};
 assert.equal(checked,turns.filter(r=>!r.club).length);
 for(const s of [0,1])assert.equal(out.score[s],turns.reduce((n,r)=>n+(r.club===s?r.goal:r.against),0));
 if(h===0&&!coach){
  const archive=stored.find(g=>g.index===index&&g.rosterSeed===(five?items[h^1].seed:seed));
  assert.deepEqual([out.score,out.motion],[archive.score,archive.motion]);
 }
 return out;
}
console.log(JSON.stringify({worker,seeds:items.map(x=>x.seed),side:'index >> 1',first:'index % 2'}));
for(let h=0;h<items.length;h++)for(let index=0;index<4;index++){
 const block=[];
 for(const five of [false,true])for(const coach of [false,true])block.push(run(h,index,coach,five));
 const ids=block.map(r=>r.identity);
 for(const key of ['board','plan','opponent','bench'])assert.equal(new Set(ids.map(v=>v[key])).size,1,key);
 for(const i of [0,2])assert.deepEqual(ids[i].roster,ids[i+1].roster);
 for(const i of [0,1])assert.deepEqual(ids[i].coach,ids[i+2].coach);
 assert.notEqual(ids[0].coach,ids[1].coach);
 assert.ok(ids[0].playerIDs.every(id=>!ids[2].playerIDs.includes(id)));
 block.forEach(g=>console.log(JSON.stringify(g)));
 console.error(items[h].seed,index,block.map(g=>g.score.join('–')).join(' '));
}
