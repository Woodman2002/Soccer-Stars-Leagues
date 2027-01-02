// Meet de echte begincontracten en de selectie bij buitenlandse werkgevers.
// Alleen de waarnemer van de bestaande afweging staat in het testgeheugen.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [site,out,...seeds]=process.argv.slice(2);
assert.ok(site&&out&&seeds.length,'SITE UIT WERELD...');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const {world_career:C,core_players:Q}=await engine(undefined,undefined,s=>{
 const edge="return random(hash(p.id+'/historisch contract'))()<demand*Math.exp(-cost-gap);";
 assert.equal(s.split(edge).length,2);
 return s.replace(edge,"globalThis.prior49(t,p,share,demand,cost,gap,random(hash(p.id+'/historisch contract'))());"+edge);
});
const euro=n=>Math.round(1000*n);
for(const seed of seeds){
 const foreign=[];
 globalThis.prior49=(t,p,share,demand,cost,gap,draw)=>{
  const limit=demand*Math.exp(-cost-gap);
  foreign.push({club:t.id,name:t.name,id:p.id,player:p.name,age:p.age,weekly:euro(p.week17),
   share,demand,cost,gap,draw,limit,accepted:draw<limit});
 };
 const w=C.createWorld(null,+seed);
 const valid=S.validWorld(w),reload=S.validWorld(JSON.parse(JSON.stringify(w)));
 assert.ok(valid&&reload,'opslag');
 const jobs=[];
 const collect=(t,p,level)=>{
  assert.ok(p.week17>0&&euro(p.week17)/1000===p.week17,p.name);
  jobs.push({level,club:t.id,name:t.name,id:p.id,player:p.name,age:p.age,quality:Q.overall(p),
   weekly:euro(p.week17),years:p.contract});
 };
 for(const t of Object.values(w.teams))for(const p of t.roster)collect(t,p,t.division+1);
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])if(p.week17>0)collect(n.employer42,p,6);
 const outside=jobs.filter(p=>p.level===6);
 assert.equal(outside.length,foreign.filter(p=>p.accepted).length);
 const byId=new Map(outside.map(p=>[p.id,p]));
 for(const p of foreign){
  assert.equal(byId.has(p.id),p.accepted);
  if(p.accepted)assert.equal(byId.get(p.id).weekly,p.weekly);
 }
 console.log(seed,jobs.length,outside.length,foreign.length);
 save(out+'/'+seed+'.json',JSON.stringify({seed:w.seed,build,round,valid,reload,jobs,foreign}));
}
