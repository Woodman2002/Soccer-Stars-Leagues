import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual as same} from 'node:util';
const {world_career:C,world_competitions:T}=await engine();
const read=f=>readFileSync(f,'utf8').trim().split('\n').slice(1).map(s=>JSON.parse(s));
const a=read('docs/meting-3.0/duels-3.0.jsonl');
const b=read('docs/meting-3.0/spiegel-los.jsonl');
let old=0,newer=0,total=0;
for(let seed=23901;seed<23981;seed++){
 const w=C.createWorld(null,seed);
 function trial(first){
  const scenario=structuredClone(w);
  return first.map(([l,r])=>{
   const f=T.fixture(scenario,0,'c'+l,'c'+r,'friendly','Niveau');
   const m=C.matchFor(scenario,f);
   return {id:f.id,plans:m.teams.map(t=>t.formation),name:m.teams.map(t=>t.shapeName22),teams:m.teams};
  });
 }
 const newerSet=trial([[23,30],[23,30],[23,30]]);
 if(!newerSet.slice(1).every(x=>same(x.teams,newerSet[0].teams)))newer++;
 if(seed>23916)continue;
 const oldSet=trial([[103,32],[23,30],[23,2],[23,30],[23,30]]);
 for(const [name,l,r] of [['73–67',oldSet[3],newerSet[0]],['70–70',oldSet[4],newerSet[2]]]){
  const diff=a.find(v=>v.name===name&&v.seed===seed).results[0].motion!==b.find(v=>v.name===name&&v.seed===seed).results[0].motion;
  if(seed===23901)console.log(name,l.id,r.id,l.name,r.name,diff);
  total+=Number(diff);old+=Number(diff===!same(l.plans,r.plans));
 }
}
console.log({old,total,newer});
