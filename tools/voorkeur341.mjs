import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {engine}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/bundle.mjs')));
const {world_career:C,world_emergency:E,world_training:T,core_players:Q}=await engine();
const hash=createHash('sha256').update(readFileSync(resolve(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const w=C.createWorld(null,23901),selected=[];
const eq=(a,b)=>a.join()===b.join();
const all=Object.values(w.teams);
const strength=all.map(t=>t.prestige);
for(const t of all){
 const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day)[0];
 if(!f)continue;
 const other=f.h===t.id?f.a:f.h,opp=w.teams[other];
 const original=opp.prestige,valid=t.roster.filter(x=>E.playable(w,t,x));
 if(valid.length<6)continue;
 const QP=Q.quality(opp),old=structuredClone(opp.roster);
 function check(value){
  opp.prestige=value;
  const forecast=T.health21.plan14(w,t,valid,f,false,true);
  const five=forecast.players.slice(0,5).map(x=>x.id);
  const order=valid.slice();T.health21.arrange(w,t,order,f);
  assert.deepEqual(order.slice(0,5).map(x=>x.id),five);
  return {value,five,druk:forecast.pressure};
 }
 const before=check(original),down=check(Math.max(28,original-10)),up=check(Math.min(98,original+10));
 const few=check(Math.min(...strength)),high=check(Math.max(...strength));
 const equal=check(original);
 assert.deepEqual(before,equal);
 assert.equal(Q.quality(opp),QP);assert.deepEqual(opp.roster,old);
 const change=(x,y)=>!eq([...x.five].sort(),[...y.five].sort());
 const changed=change(before,down)||change(before,up);
 const extremes=change(few,high);
 const shift=[down,up].find(x=>change(x,before))||high;
 const row={club:t.id,opponent:opp.id,fixture:f.id,changed,extremes};
 if(changed||extremes){
  const first=changed?before:few;
  const full=(value)=>{
   const copy=structuredClone(w);copy.teams[opp.id].prestige=value;
   const m=C.matchFor(copy,copy.fixtures.find(x=>x.id===f.id));
   const i=Number(f.a===t.id);
   return {full:m.on[i].map(j=>m.teams[i].roster[j].id),public41:m.public41};
  };
  if(!selected.some(r=>r.case&&(!changed||r.changed))){
   const a=full(first.value),b=full(shift.value);
   row.case={home:t.name,other:opp.name,quality:QP,first,shift,a,b};
  }
 }
 selected.push(row);
}
console.log(JSON.stringify({hash,seed:w.seed,clubs:all.length,min:Math.min(...strength),max:Math.max(...strength),tested:selected.length,
 changed:selected.filter(x=>x.changed).length,extremes:selected.filter(x=>x.extremes).length,
 examples:selected.filter(x=>x.case),ids:selected.filter(x=>x.changed||x.extremes).map(x=>[x.club,x.opponent,+x.changed,+x.extremes])},null,2));
