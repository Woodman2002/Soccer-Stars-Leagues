// Meet de twee oude openingen. Alleen voor 2.43 is ook een herhaalde derde
// opening beschikbaar. De twee tussenliggende seizoenen zijn al bewaard.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,old,path]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const sources=['9106a47e31e04e74aa656d60ebb519cab3ae0edcf1017bba284009375f4e3545',
 'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d'];
function registry(w){
 const employers={},people=new Map(),add=(p,job,at)=>{
  assert.ok(!people.has(p.id),p.id);
  people.set(p.id,{p,job,at});
 };
 for(const t of Object.values(w.teams)){
  t.roster.forEach(p=>add(p,'club',t.id));
  t.intake14?.players?.forEach(p=>add(p,'leerling',t.id));
 }
 w.free.forEach(p=>add(p,'vrij'));
 for(const n of Object.values(w.globe20.nations)){
  const id=n.employer42.id;
  const item=employers[id]={pro:0,leerlingen:0,aflopend:0};
  for(const p of n.depth21){
   add(p,p.young42?'externe leerling':'extern',id);
   if(p.young42){item.leerlingen++;continue}
   assert.ok(p.contract>0&&!p.loan);
   item.pro++;
   if(p.contract===1)item.aflopend++;
  }
 }
 for(const [id,name,,,,,,,,life] of w.globe20.retired)add({id,name,life20:JSON.parse(life)},'gestopt');
 const total=k=>Object.values(employers).reduce((sum,e)=>sum+e[k],0);
 return {people,summary:{teams:Object.keys(employers).length,pro:total('pro'),leerlingen:total('leerlingen'),aflopend:total('aflopend')}};
}
async function begin(site,id){
 process.env.SSL_SITE=site;
 assert.equal(digest(file(site+'/world/game-worker.js')),sources[id]);
 const w=(await engine()).world_career.createWorld('c0',23901);
 assert.deepEqual([w.seed,w.year,w.day],[23901,1,0]);
 return registry(w);
}
const ae=await begin(base,0),first=await begin(old,1);
const bytes=file(path),{w,build}=deserialize(unpack(bytes));
assert.deepEqual([build,w.seed,w.year,w.day],[sources[1],23901,3,0]);
const last=registry(w);
const result={zelfde:0,wisseling:0},initial={},later={};
for(const [id,{job,at,p}] of first.people){
 const after=last.people.get(id);
 if(job!=='extern')continue;
 assert.equal(after?.p.name,p.name,id);
 if(after.job==='extern'){
  result[at===after.at?'zelfde':'wisseling']++;
 }else{
  initial[after.job]=(initial[after.job]||0)+1;
  if(after.job==='gestopt')assert.ok([1,2].includes(after.p.life20.end26));
 }
}
for(const [id,{job,p}] of last.people){
 if(job!=='extern')continue;
 const old=first.people.get(id);
 if(old?.job==='extern')continue;
 const label=old?.job??'na opening verschenen';
 later[label]=(later[label]||0)+1;
 if(old)assert.equal(old.p.name,p.name);
}
const total=obj=>Object.values(obj).reduce((a,b)=>a+b,0);
assert.equal(total(result)+total(initial),first.summary.pro);
assert.equal(total(result)+total(later),last.summary.pro);
console.log(JSON.stringify({seed:w.seed,sources,snapshot:digest(bytes),AE:ae.summary,eerste:first.summary,
 derde:last.summary,gebleven:result,naar:initial,uit:later},null,1));
