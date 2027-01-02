// Reconstruct the historical appointments separately from the renewal survey.
// Run on trusted original 2.41 checkpoints and the matching released worker.
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
const [base,dir,yearText]=process.argv.slice(2),year=Number(yearText);
assert.ok(base&&dir&&Number.isInteger(year)&&year>0&&year<=10);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build='787f3e284c4a3b0a1485f40198e8b21c130de0f2674ae5517490f3db3d94760d';
const round='fe68fb8fc7d97fc31bd1d31f15dd21b9670b09c715d425948c3a31f760e63b3a';
const entry='world/game-worker.js',code=read(join(base,'dist/site',entry),'utf8');
assert.equal(hash(code),build);
assert.equal(hash(read(join(base,'dist/site/world/game-round.js'))),round);
const pos=JSON.parse(read(join(base,'src/bundles.json')))[entry].indexOf('world/career.js');
assert.ok(pos>=0);
globalThis.self={};
const {C}=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {module'+pos+' as C};\n').toString('base64'));
const data=read(join(dir,'voor-'+year+'-172.v8.gz'));
const saved=deserialize(unpack(data)),w=saved.w;
assert.deepEqual([saved.node,saved.seed,saved.half,saved.build,saved.roundBuild],
 [process.versions.node,23901,20,build,round]);
assert.ok(w.year===year&&w.finished&&w.day===172&&w.fixtures.every(f=>f.sc));
assert.ok(C.newSeason(w));
const h=w.hall32;
const starts=Array.from({length:year+1},(_,i)=>{
 const f=read(join(dir,'season-'+(i+1)+'-opening.json.gz')),s=JSON.parse(unpack(f));
 assert.deepEqual([s.build,s.year,s.day,s.seed],[build,i+1,0,23901]);
 assert.equal(Object.keys(s.clubs).length,272);
 const open=Object.entries(s.clubs).map(([id,t])=>[id,t.coach,!!t.interim]);
 if(i===year){
  assert.deepEqual(open,Object.values(w.teams).map(t=>[t.id,t.boss20.id,!!t.boss20.caretaker21]));
  assert.equal(hash(JSON.stringify(Object.entries(s.clubs).map(([id,t])=>[id,t.cash,...t.roster.map(p=>[p.id,p.contract,p.weekly])]))),
   hash(JSON.stringify(Object.values(w.teams).map(t=>[t.id,t.cash,...t.roster.map(p=>[p.id,p.contract,p.week17])]))));
 }
 return {year:i+1,source:hash(f),open};
});
const active=Object.values(w.teams).map(t=>t.boss20.id);
const staff=Object.values(w.teams).map(t=>t.assistant40?.id).filter(Boolean);
const coaches=Object.values(w.globe20.nations).map(n=>n.coach.id);
const free=w.globe20.coaches.map(c=>c.id);
const all=[...active,...staff,...coaches,...free];
assert.equal(new Set(all).size,all.length);
const clubs=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.name]));
const cover=Object.values(w.teams).flatMap(t=>(t.coachingHistory||[]).filter(r=>r.reason==='Assistent neemt tijdelijk over').map(r=>[t.id,r.year,r.day,r.name]));
console.log(JSON.stringify({version:build,round,seed:saved.seed,source:hash(data),year,stamp:h.check,
 clubs,starts,cover,names:h.names,spells:h.spells,free,staff,coaches}));
