// Inspect the first season from the observer, with no simulation or writes.
// Inputs from one run. A saved world before d27, season-1-events.jsonl.gz,
// then season-1-lineups.json.gz or a copy of world.v8 taken at d70 or later.
import {readFileSync,createReadStream} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync,createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [opening,events,games]=process.argv.slice(2);
const {w,build}=deserialize(gunzipSync(readFileSync(opening)));
assert.equal(w.day,27);assert.equal(w.year,1);
for(const t of Object.values(w.teams))for(const p of t.roster)
 assert.ok(!p.rel21?.mate&&!p.rel21?.rival&&!p.rel21?.mentor);
const {core_random:{hash},world_deals:D}=await engine();
function appearances(){
 if(games.endsWith('.json.gz')){
  const data=JSON.parse(gunzipSync(readFileSync(games)));
  assert.equal(data.build,build);
  return data.games;
 }
 const data=deserialize(readFileSync(games));
 assert.equal(data.build,build);assert.equal(data.w.year,w.year);assert.ok(data.w.day>=70);
 return data.w.fixtures.filter(f=>f.sc&&data.lineups.has(f.id)).map(f=>({
  type:f.type,day:f.day,teams:data.lineups.get(f.id).teams
 }));
}
const inPlay=appearances().filter(f=>!['friendly','intl'].includes(f.type));
const departures=[];
const input=createReadStream(events).pipe(createGunzip());
for await(const line of createInterface({input})){
 if(!line.includes('"out":[')||line.includes('"out":[]')||!line.includes('"squad":'))continue;
 const row=JSON.parse(line);
 if(row.year!==1||row.day<=w.day||row.day>=70||!w.teams[row.club])continue;
 for(const [id] of row.out)departures.push({club:row.club,event:row.event,day:row.day,id});
}
for(const departure of departures){
 const {id,day,club}=departure,team=w.teams[club];
 const matches=inPlay.filter(f=>f.day<day&&f.teams.some(x=>x.club===club)).sort((a,b)=>a.day-b.day);
 const sides=matches.map(f=>f.teams.find(x=>x.club===club));
 const minutes=sides.map(t=>t.entries.find(x=>x.id===id)?.minutes??null);
 const person=team.roster.find(p=>p.id===id);
 const summary={...departure,team:team.name,name:person?.name,dates:matches.map(f=>f.day),minutes};
 // For a club's third appearance this is the first possible friendship.
 // Only compare a complete roster identical to the one at d27. Use ages
 // of the players as observed at kickoff. No assigned mentors at the start.
 if(sides.length===3&&minutes[2]>0){
  const final=sides[2].entries;
  const order=team.roster.map(p=>p.id);
  if(sides.every(t=>[...t.entries,...t.unavailable].length===order.length&&
    [...t.entries,...t.unavailable].every(p=>order.includes(p.id)))){
   const active=team.roster.filter(p=>final.some(x=>x.id===p.id&&x.minutes>0)).map(p=>({
    ...p,age:final.find(x=>x.id===p.id).age
   }));
   const trait=p=>(hash(p.id+'/17/beroep')>>>0)/4294967296;
   summary.candidates=active.filter(p=>p.id!==id&&sides.every(t=>t.entries.some(x=>x.id===p.id)))
    .map(p=>[p.id,active.filter(x=>x.id!==p.id&&(p.nat===x.nat||Math.abs(p.age-x.age)<=3)&&
      Math.abs(trait(x)-D.persona20(p).pro)<.36).map(x=>x.id)]);
  }
 }
 console.log(JSON.stringify(summary));
}
