// Vergelijk de bewaarde beelden, los van uitslagen, lonen en selectiecijfers.
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
function track(key){
 const {w,initial,offer}=deserialize(read(process.argv[2]+'/'+key+'.v8'));
 const id=initial.initial.club;
 const target=offer&&w.teams[id].roster.find(x=>x.id===offer.id);
 const list=w.fixtures.filter(f=>f.type!=='friendly'&&(f.a===id||f.h===id)).map(f=>{
  assert.ok(f.sc&&!f.quick13&&f.day>=initial.initial.day);
  return {day:f.day,home:w.teams[f.h].name,away:w.teams[f.a].name,score:f.sc,
   changes:f.changes,film:f.film21.flat().filter(x=>x?.player)};
 });
 const contract=target&&{player:target.name,years:target.contract,role:target.life20.events.find(x=>x[2]==='Contract')?.[5],
  minutes:target.life20.years.filter(x=>x[0]===w.year&&x[1]===id).reduce((sum,x)=>sum+x[4],0),mood:target.mood17?.state};
 if(contract?.minutes===0)assert.ok(!list.some(f=>f.film.some(x=>x.player===target.name)));
 return {initial,list,contract};
}
const {list,initial}=track('eigen');
function compare({day,home,away,score,changes,film},other){
 if(!other)return {day,home,away};
 const first=film.findIndex((x,j)=>!same(x,other.film[j]));
 const i=first===-1?Math.min(film.length,other.film.length):first;
 const a=film[i],b=other.film[i];
 const keys=Array.from(new Set([...Object.keys(a||{}),...Object.keys(b||{})]));
 const diff=keys.filter(k=>!same(a?.[k],b?.[k]));
 const plans=diff.includes('plans49')?[0,1].map(side=>{
  const [p,q]=[a,b].map(x=>x?.plans49?.[side]);
  if(!p||!q)return null;
  const delta=p.points.map((xy,i)=>xy.map((v,j)=>v-q.points[i][j]));
  return {side,initial:p.name,variant:q.name,largest:Math.max(...delta.flat().map(Math.abs))};
 }):undefined;
 const compact=x=>x&&Object.fromEntries(['player','slot','half','time21','power','angle','turn','goal'].map(k=>[k,x[k]]));
 return {day,home,away,score,other:other.score,changes:same(changes,other.changes),sameFrames:i,count:[film.length,other.film.length],diff,plans,a:compact(a),b:compact(b)};
}
for(const key of ['huur','jeugd','passend','koop']){
 const {initial:other,list:games,contract}=track(key);
 assert.deepEqual(initial,other);
 const index=list.findIndex((f,i)=>!same(f,games[i]));
 const score=list.findIndex((f,i)=>!same(f.score,games[i]?.score));
 console.log(JSON.stringify({key,contract,count:games.length,identical:index<0?list.length:index,
  first:index<0?null:compare(list[index],games[index]),firstScore:score<0?null:compare(list[score],games[score])}));
}
