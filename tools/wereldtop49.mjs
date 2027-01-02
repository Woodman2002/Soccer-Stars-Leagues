// External observation: attributes at the opening, including summer entrants.
// Do not use a previous salary, profile rank or club to impute an individual.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync as read} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {join} from 'node:path';
const [dir,last]=process.argv.slice(2);
assert.ok(dir&&Number.isInteger(+last)&&+last>0,'Gebruik SIM VOLTOOIDE_JAREN');
let build,seed;
for(let year=1;year<=+last+1;year++){
 const prev=year-1;
 const s=deserialize(prev?read(join(dir,'after-'+prev+'.v8')):unpack(read(join(dir,'before-1-0.v8.gz'))));
 build??=s.build;seed??=s.seed;
 const w=s.w;
 assert.equal(w.year,year);assert.equal(w.day,0);assert.equal(w.seed,seed);assert.equal(s.build,build);
 const ck=JSON.parse(unpack(read(join(dir,'season-'+year+'-opening.json.gz'))));
 assert.equal(ck.year,year);assert.equal(ck.seed,seed);assert.equal(ck.build,build);
 const people=new Map(),add=(p,desk,employer)=>{
  assert(!people.has(p.id));
  const attrs=[p.power,p.aim,p.mass,p.stamina];
  assert(attrs.every(x=>Number.isFinite(x)&&x>=1&&x<=99));
  const rating=Math.round(attrs.reduce((a,b)=>a+b)/4);
  people.set(p.id,{id:p.id,name:p.name,year,desk,employer,age:p.age,attrs,rating,
   birth:p.birth?.year,entry:p.school29?.[1],origin:p.school29?.[0],entryRating:p.school29?.[2],
   contract:p.contract,fit:!(p.injuredUntil>0||p.suspended20>0)});
 };
 for(const t of Object.values(w.teams))for(const p of t.roster)add(p,'club',t.id);
 for(const n of Object.values(w.globe20.nations))
  for(const p of n.depth21||[])if(!p.young42)add(p,'extern',n.employer42.id);
 for(const p of w.free)add(p,'vrij',null);
 const seen=new Set(),check=(p,club,kind)=>{
  const x=people.get(p.id);
  assert(x&&!seen.has(p.id));seen.add(p.id);
  assert.equal(x.desk,kind,p.id);
  assert.equal(x.employer,club,p.id);
  assert.equal(x.rating,p.rating,p.id);
  assert.equal(x.age,p.age,p.id);
 };
 for(const [club,t] of Object.entries(ck.clubs))for(const p of t.roster)check(p,club,'club');
 for(const p of ck.external42)if(!p.young42)check(p,p.club,'extern');
 for(const p of ck.freeRegistration42)check(p,null,'vrij');
 assert.equal(people.size,seen.size);
 console.log(JSON.stringify({year,build,seed,players:[...people.values()]}));
}
