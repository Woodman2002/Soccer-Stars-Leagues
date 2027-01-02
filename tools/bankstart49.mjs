// Elke uitvoer hoort bij één worker. Speel seizoenen niet door met gemengde versies.
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R,world_deals:D,world_emergency:E,core_players:P}=await engine();
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const seed=Number(process.argv[2]||23901);
const w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
assert(w.unemployed20&&!w.owner21?.active&&!w.coach);
function record(){
 const ids=new Set();
 const clubs=Object.values(w.teams).map(t=>{
  assert(!D.controls42(w,t.id));
  const players=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  for(const p of players){
   assert(!ids.has(p.id),p.id);
   ids.add(p.id);
  }
  const weekly=players.reduce((sum,p)=>sum+P.wage(p)*(p.loan?.share??1),0);
  return [t.id,t.name,t.division,players.length,players.filter(p=>E.playable(w,t,p)).length,
   Math.round(1000*t.cash),Math.round(1000*weekly),Math.round(1000*((t.playerDue11||0)+(t.salaryDue22||0))),
   Number(!!t.pending22),players.map(p=>p.id)];
 });
 assert.equal(clubs.length,272);
 console.log(JSON.stringify({build,seed,day:w.day,moves:w.moves,perHalf:w.perHalf,clubs}));
}
record();
for(const until of [0,6,13,16,17,26]){
 C.advance(w,{until,stop:false});
 assert.equal(w.day,until+1);
 record();
}
