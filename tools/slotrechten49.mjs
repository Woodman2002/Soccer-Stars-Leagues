// Meet de spelers die meetellen bij de werkelijke jaarlijkse hoorzitting.
// Dezelfde oorspronkelijke wereld moet na de meting exact terugkeren.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,site,out,year,trial,latest]=process.argv.slice(2);
assert.ok(archive&&site&&out&&+year>=1,'ARCHIEF SITE UIT JAAR');
process.env.SSL_SITE=latest?trial:site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const bytes=read(archive+'/before-'+year+'-172-close.v8.gz');
const {w,build:old,roundBuild}=deserialize(unpack(bytes));
assert.deepEqual([old,roundBuild,w.seed,w.year,w.day,w.exact,w.perHalf],[build,round,23901,+year,172,true,20]);
// Maak bij een gecontroleerde herhaling alleen de gewijzigde regels uit
// de aangeleverde proefversie actief. De rest van de oude regels blijft staan.
function isolated(s,trial){
 const proto=read(trial+'/world/game-worker.js','utf8');
 function section(a,b){
  const i=proto.indexOf(a),j=proto.indexOf(b,i);
  assert.ok(i>=0&&j>=i);
  return proto.slice(i,j).replace(/module\d+\.agreement14/g,s.match(/module\d+\.agreement14/)[0]);
 }
 function swap(a,b,n=1){
  assert.equal(s.split(a).length,n+1,a);
  s=s.replaceAll(a,b);
 }
 const capacity='function capacity11(w,t,a,annual,sales){';
 swap(capacity,section('function stopping49(','\n const G='));
 const term='if(p.contract<=(annual?1:0)||!D.canRelease11(w,t,p))continue;';
 swap(term,term+'\n  '+section('if(closing&&stopping49(w,t,p))','\n'));
 swap('capacity11(w,t,a,true,sales);','capacity11(w,t,a,true,sales,true);',2);
 swap('function resetClub(w,t){','function resetClub(w,t,closing=false){');
 swap(' const audit={id:t.id,name:t.name,year:w.year,day:w.day,closed,unpaid:',section(' const retired=closing?', ' const audit=')+' const audit={id:t.id,name:t.name,year:w.year,day:w.day,closed,unpaid:');
 swap('wages:round(t.roster.reduce((s,p)=>s+Math.max(0,p.contract-module22.portion11(w))','wages:round(t.roster.reduce((s,p)=>retired?.has(p)?s:s+Math.max(0,p.contract-module22.portion11(w))');
 swap("  p.contract=0;for(const k of ['sellOn','loan','terms20','available20','week17','mood17','exit20'])delete p[k];\n  module22.log20(w,p,'Faillissement',t.id);w.free.push(p);",
  section("  module22.log20(w,p,'Faillissement',t.id);","  w.free.push(p);")+'  w.free.push(p);');
 swap("if(t.licence.action==='bankrupt'&&t.withdrawn22!==w.year)resetClub(w,t);","if(t.licence.action==='bankrupt'&&t.withdrawn22!==w.year)resetClub(w,t,true);");
 return s;
}

let changed;
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const {world_career:C}=await engine(undefined,undefined,s=>{
 if(trial&&!latest)s=isolated(s,trial);
 changed=hash(s);
 const open='function review22(w,t,claims,sales){',entry='contracts++;players+=estimate;discount44+=net(p,value)-estimate;';
 assert.equal(s.split(open).length,2);
 assert.equal(s.split(entry).length,2);
 return s.replace(open,open+'globalThis.hearing49=t;try{return realReview49(w,t,claims,sales)}finally{globalThis.hearing49=null}}\nfunction realReview49(w,t,claims,sales){')
  .replace(entry,entry+'if(annual&&globalThis.hearing49===t)globalThis.check49(t,p,D.stop12(w,t,p,0,true),value,estimate,listed);');
});
const rights=new Map();
globalThis.check49=function(t,p,retired,value,net,listed){
 if(!rights.has(t.id))rights.set(t.id,new Map());
 rights.get(t.id).set(p.id,{club:t.id,id:p.id,name:p.name,age:p.age,years:p.contract,
  development:p.development?.at(-1)?.year,retired,value,net,listed});
};
assert.ok(C.newSeason(w));
const after=read(archive+'/after-'+year+'.v8'),expected=deserialize(after).w;
const same=isDeepStrictEqual(w,expected);
if(!trial&&!same)console.log('Verschil',Object.keys(w).filter(k=>!isDeepStrictEqual(w[k],expected[k])));
if(!trial)assert.ok(same);
const valid=S.validWorld(w),reload=S.validWorld(JSON.parse(JSON.stringify(w)));
assert.ok(valid&&reload,'ongeldige opslag');
const all=[],missing=[];
for(const [id,byId]of rights){
 const t=w.teams[id],l=t?.licence,estate=w.estates22?.find(e=>e.id===id&&e.year===+year);
 const q=l?.review43??estate?.review43;
 if(!q){missing.push(id);continue}
 const used=[...byId.values()];
 for(const x of used){
  x.home=!!t.roster.find(p=>p.id===x.id);
  x.free=w.free.some(p=>p.id===x.id);
  x.archived=w.globe20.retired.some(p=>p[0]===x.id);
 }
 all.push({id,name:t.name,action:estate?'bankrupt':l.action,shortfall:q.shortfall,contracts:q.contracts,amount:q.players,
  eligible:q.eligible44,reduced:q.stalled44,days:q.overdue,used});
}
const results=world=>Object.entries(world.teams).map(([id,t])=>[id,t.licence?.action,t.division,t.league,t.pending22]);
const moves=results(w).filter((row,i)=>!isDeepStrictEqual(row,results(expected)[i]));
const estates=(w.estates22||[]).filter(e=>e.year===+year);
const affected=estates.map(e=>({id:e.id,roster:w.teams[e.id]?.roster.length,
 players:e.released11?.map(id=>({id,archived:w.globe20.retired.some(p=>p[0]===id),free:w.free.some(p=>p.id===id)}))}));
save(out,JSON.stringify({seed:w.seed,year:w.year-1,build,changed,round,start:hash(bytes),next:hash(after),same,valid,reload,all,missing,moves,affected}));
console.log(year,all.length,missing,all.flatMap(t=>t.used).length,all.flatMap(t=>t.used).filter(p=>p.retired).length);
