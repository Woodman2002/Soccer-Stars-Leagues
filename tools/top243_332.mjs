// Kleine herleiding op de oorspronkelijke bronnen van 2.43. Geen spelcode laden.
import {readFileSync as file,writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const [base,target]=process.argv.slice(2),hashes={};
function load(name){
 const bytes=file(join(base,name));
 hashes[name]=createHash('sha256').update(bytes).digest('hex');
 return unpack(bytes);
}
function early(y){
 const start=load('periode-'+y+'-0.jsonl.gz');
 const [year,day,kind,id,,clubs]=JSON.parse(start.subarray(0,start.indexOf(10)));
 assert.deepEqual([year,day,kind,id],[y,0,'opening','c0']);
 return clubs.map(([id,name,,,,,roster])=>({id,name,roster:roster.map(([id,name,,rating,,,owner])=>({id,name,rating,owner}))}));
}
const {build,w}=deserialize(load('hervat.v8.gz'));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.deepEqual([w.year,w.day,w.seed,w.club,w.perHalf],[3,0,23901,'c0',20]);
const rate=p=>Math.round((p.power+p.aim+p.mass+p.stamina)/4);
const final=Object.values(w.teams).map(({id,name,roster})=>({id,name,roster:roster.map(p=>({id:p.id,name:p.name,rating:rate(p),owner:p.loan?.owner}))}));
const exact=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
const ordered=(a,b)=>b.rating-a.rating||exact(a,b);
function clubs(list){
 assert.equal(new Set(list.map(t=>t.id)).size,272);
 for(const t of list){
  assert(t.roster.every(p=>!p.owner&&Number.isInteger(p.rating)));
  const all=t.roster.sort(ordered);
  t.five=all.slice(0,5);
  t.boundary=all.length>5&&all[4].rating===all[5].rating;
  t.rating=all.length>=5?t.five.reduce((n,p)=>n+p.rating,0)/5:-1;
  delete t.roster;
 }
 const result=list.sort(ordered);
 assert(result[9].rating>result[10].rating);
 return result;
}
const stages=[early(1),early(2),final].map(clubs);
const group=stages[0].slice(0,10);
const average=r=>+(r.reduce((n,t)=>n+t.rating,0)/r.length).toFixed(2);
const years=stages.map((s,i)=>{
 const fixed=group.map(t=>s.find(x=>x.id===t.id));
 assert(fixed.every(t=>t.rating>=0));
 const current=s.slice(0,10);
 let kept=0,growth=0,turnover=0;
 for(const [j,t] of fixed.entries()){
  const start=group[j].five;
  for(const p of t.five){
   const old=start.find(x=>x.id===p.id);
   if(old){kept++;growth+=p.rating-old.rating}
   else turnover+=p.rating;
  }
  for(const x of start)if(!t.five.some(p=>p.id===x.id))turnover-=x.rating;
 }
 assert.equal(Math.round((average(fixed)-average(group))*50),growth+turnover);
 return {opening:i+1,same:average(fixed),current:average(current),overlap:fixed.filter(x=>current.includes(x)).length,
  declined:fixed.filter((t,j)=>t.rating<group[j].rating).length,kept,growth,turnover,
  members:[...new Set([...fixed,...current])].map(t=>({...t,rank:s.indexOf(t)+1}))};
});
const pros=[Object.values(w.teams).flatMap(t=>t.roster),w.free,Object.values(w.globe20.nations).flatMap(n=>n.employer42?n.depth21.filter(p=>!p.young42):[])];
assert.equal(new Set(pros.flat().map(p=>p.id)).size,pros.flat().length);
const players=[90,95].map(k=>[k,...pros.map(a=>a.filter(p=>rate(p)>=k).length)]);
const proof={hashes,build,seed:w.seed,opening3:pros.flat().length,players,years};
console.log(proof.opening3,players,years.map(({members,...row})=>row));
save(target,JSON.stringify(proof,null,2)+'\n');
