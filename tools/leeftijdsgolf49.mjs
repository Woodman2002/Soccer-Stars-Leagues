// Extract the opening roster directly from a saved simulation.
// Only diagnostic output is written. No match or season is advanced.
import {readFileSync as file,mkdirSync,writeFileSync as save} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [source,out,last,first=1]=process.argv.slice(2);
assert.ok(+first>=1&&+first<=+last+1&&Number.isSafeInteger(+first));
assert.ok(source&&out&&+last>=1&&Number.isSafeInteger(+last),'BRON DOEL VOLTOOIDE_SEIZOENEN');
const sha=x=>createHash('sha256').update(x).digest('hex');
mkdirSync(out,{recursive:true});
let build,seed;
function extract(year){
 const raw=file(join(source,year>1?'after-'+(year-1)+'.v8':'before-1-0.v8.gz'));
 const s=deserialize(year>1?raw:gunzipSync(raw));
 const w=s.w;
 build??=s.build;seed??=s.seed;
 assert.equal(s.seed,seed);assert.equal(s.build,build);
 assert.equal(w.year,year);assert.equal(w.day,0);assert.equal(w.seed,seed);
 const fresh=gunzipSync(file(join(source,'season-'+year+'-opening.json.gz')));
 const ck=JSON.parse(fresh);
 assert.deepEqual([ck.year,ck.day,ck.seed,ck.build],[year,0,seed,build]);
 const opening=2025+year,mmdd=w.aug16?805:705;
 const rows=new Map();
 function add(p,status,club){
  const attrs=[p.power,p.aim,p.mass,p.stamina];
  const rating=Math.round(attrs.reduce((a,b)=>a+b,0)/4);
  assert(!rows.has(p.id));
  const birth=p.birth;
  assert.ok(birth&&p.nat&&p.name&&p.id,p.id);
  assert.equal(p.age,opening-birth.year-Number(birth.key>mmdd),p.id);
  rows.set(p.id,{id:p.id,name:p.name,nat:p.nat,status,club,age:p.age,birth,attrs,rating,
   school:p.school29?.slice(0,3),debut:p.school29?.[3]});
 }
 for(const t of Object.values(w.teams)){
  for(const p of t.roster)add(p,'club',t.id);
  for(const p of t.intake14?.players||[])add(p,'opleiding',t.id);
 }
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])
  add(p,p.young42?'buitenopleiding':'buitenclub',n.employer42.id);
 for(const p of w.free)add(p,'vrij',null);
 const seen=new Set(),check=(p,status,club)=>{
  const x=rows.get(p.id);
  assert.ok(x&&!seen.has(p.id),p.id);seen.add(p.id);
  assert.deepEqual([x.status,x.club,x.age,x.rating],[status,club,p.age,p.rating],p.id);
  if(p.name)assert.equal(x.name,p.name);
  if(p.nat)assert.equal(x.nat,p.nat);
 };
 for(const [club,t] of Object.entries(ck.clubs))for(const p of t.roster)check(p,'club',club);
 for(const p of ck.academy42)check(p,'opleiding',p.club);
 for(const p of ck.external42)check(p,p.young42?'buitenopleiding':'buitenclub',p.club);
 for(const p of ck.freeRegistration42)check(p,'vrij',null);
 assert.equal(seen.size,rows.size);
 const retired=[];
 for(const a of w.globe20.retired||[]){
  const [id,name,nat,age]=a;
  assert.ok(!seen.has(id),id);seen.add(id);
  const x=JSON.parse(a[9]);
  if(x.end26===year-1)retired.push({id,name,nat,age,year:x.end26,day:x.endDay44,birth:x.birth,
   school:x.school29?.slice(0,3),reason:x.outside?x.job29?'ander werk':'opleiding':'pensioen'});
 }
 const data={year,seed,build,mmdd,snapshot:sha(raw),opening:sha(fresh),rows:[...rows.values()],retired,
  exits:w.globe20.retired?.length||0,countries:Object.fromEntries(Object.entries(ck.clubs).map(([id,t])=>[id,t.country]))};
 save(join(out,year+'.json.gz'),gzipSync(JSON.stringify(data)));
 console.log(year,rows.size,retired.length,data.exits);
}
for(let year=+first;year<=+last+1;year++)extract(year);
